import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly uploadsDir = path.join(process.cwd(), 'uploads');

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async uploadFile(params: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    tenantId?: string | null;
    folder?: string;
    entityType?: string;
    entityId?: string;
  }) {
    let token = this.config.get<string>('cloudflare.apiToken') || '';
    let apiUrl = this.config.get<string>('cloudflare.apiUrl') || '';
    let cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME || '';
    let cloudinaryApiKey = process.env.CLOUDINARY_API_KEY || '';
    let cloudinaryApiSecret = process.env.CLOUDINARY_API_SECRET || '';
    let customAppUrl = this.config.get<string>('appUrl') || 'http://localhost:5000';

    if (params.tenantId) {
      const ts = await this.prisma.tenantSettings.findUnique({
        where: { tenantId: params.tenantId },
        select: { cloudStorageConfig: true, databaseConfig: true },
      });
      const cloudCfg = (ts?.cloudStorageConfig || {}) as Record<string, any>;
      const envCfg = (ts?.databaseConfig || {}) as Record<string, any>;
      if (cloudCfg.cloudflareApiToken) token = String(cloudCfg.cloudflareApiToken);
      if (cloudCfg.cloudflareApiUrl) apiUrl = String(cloudCfg.cloudflareApiUrl);
      if (cloudCfg.cloudinaryCloudName) cloudinaryCloudName = String(cloudCfg.cloudinaryCloudName);
      if (cloudCfg.cloudinaryApiKey) cloudinaryApiKey = String(cloudCfg.cloudinaryApiKey);
      if (cloudCfg.cloudinaryApiSecret) cloudinaryApiSecret = String(cloudCfg.cloudinaryApiSecret);
      if (envCfg.appUrl) customAppUrl = String(envCfg.appUrl);
    }

    let externalId = `cf_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    let url = '';
    let provider = 'local';

    // 1. Try Cloudinary Signed Upload first when credentials are configured
    if (cloudinaryCloudName && cloudinaryApiKey && cloudinaryApiSecret) {
      try {
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const folder = (params.folder || 'kashi-media').replace(/[^a-zA-Z0-9/_-]/g, '-');
        const sigPayload = `folder=${folder}&timestamp=${timestamp}${cloudinaryApiSecret}`;
        const signature = crypto.createHash('sha1').update(sigPayload).digest('hex');

        const formData = new FormData();
        const blob = new Blob([new Uint8Array(params.buffer)], {
          type: params.mimetype || 'application/octet-stream',
        });
        formData.append('file', blob, params.originalname || 'upload.png');
        formData.append('api_key', cloudinaryApiKey);
        formData.append('timestamp', timestamp);
        formData.append('folder', folder);
        formData.append('signature', signature);

        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/auto/upload`, {
          method: 'POST',
          body: formData,
        });
        const json = (await res.json()) as {
          public_id?: string;
          secure_url?: string;
          url?: string;
          error?: { message?: string };
        };
        if (res.ok && (json.secure_url || json.url)) {
          externalId = json.public_id || externalId;
          url = json.secure_url || json.url || '';
          provider = 'cloudinary';
        } else {
          this.logger.warn(`Cloudinary upload returned ${res.status}: ${json?.error?.message || 'Unknown'}`);
        }
      } catch (err) {
        this.logger.warn(`Cloudinary upload fallback: ${(err as Error).message}`);
      }
    }

    // 2. Fallback to Cloudflare Images if configured and not yet uploaded
    if (!url && token && apiUrl) {
      try {
        const formData = new FormData();
        const blob = new Blob([new Uint8Array(params.buffer)], {
          type: params.mimetype || 'application/octet-stream',
        });
        formData.append('file', blob, params.originalname || 'upload.png');
        formData.append('requireSignedURLs', 'false');

        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const json = (await res.json()) as {
          success?: boolean;
          result?: { id: string; variants?: string[]; filename?: string };
        };
        if (res.ok && json.success && json.result) {
          externalId = json.result.id;
          url =
            json.result.variants?.[0] ||
            `https://imagedelivery.net/${json.result.id}/public`;
          provider = 'cloudflare';
        }
      } catch (err) {
        this.logger.warn(`Cloudflare upload fallback to local disk: ${(err as Error).message}`);
      }
    }

    if (!url) {
      const ext =
        path.extname(params.originalname || '') ||
        (params.mimetype === 'image/jpeg'
          ? '.jpg'
          : params.mimetype === 'image/webp'
            ? '.webp'
            : params.mimetype === 'application/pdf'
              ? '.pdf'
              : '.png');
      const safeName = `${externalId}${ext}`;
      fs.writeFileSync(path.join(this.uploadsDir, safeName), params.buffer);
      const appUrl = customAppUrl || 'http://localhost:5000';
      url = `${appUrl}/uploads/${safeName}`;
    }

    const asset = await this.prisma.uploadedAsset.create({
      data: {
        tenantId: params.tenantId || null,
        externalId,
        filename: params.originalname || externalId,
        mimeType: params.mimetype || 'application/octet-stream',
        url,
        provider,
        folder: params.folder || 'general',
        entityType: params.entityType || null,
        entityId: params.entityId || null,
      },
    });

    return {
      success: true,
      id: asset.externalId,
      url: asset.url,
      filename: asset.filename,
      provider: asset.provider,
    };
  }

  async getAsset(id: string) {
    const asset = await this.prisma.uploadedAsset.findFirst({
      where: { OR: [{ externalId: id }, { id }] },
    });
    if (asset) return asset;
    return {
      id,
      url: `${this.config.get<string>('appUrl') || 'http://localhost:5000'}/uploads/${id}`,
    };
  }

  async deleteAsset(id: string) {
    const asset = await this.prisma.uploadedAsset.findFirst({
      where: { OR: [{ externalId: id }, { id }] },
    });
    if (asset) {
      await this.prisma.uploadedAsset.delete({ where: { id: asset.id } });
    }
    return { deleted: true, id };
  }
}

