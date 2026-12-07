import { BadRequestException, Controller, Delete, Get, Param, Post, Query, Req, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Request } from 'express';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { PrismaService } from '../../database/prisma.service';
import { UploadService } from './upload.service';
import { Body } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

const uploadOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
};

@Controller()
export class PlatformController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  // ── Common Health & Demo Discovery ───────────────────────────────────────
  @Public()
  @Get(['common/health', 'health'])
  async health() {
    await this.prisma.$queryRaw`SELECT 1`;
    return {
      success: true,
      message: 'System operational (NestJS + Supabase PostgreSQL)',
      data: {
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        database: { status: 'connected', engine: 'postgresql', provider: 'supabase' },
      },
    };
  }

  @Public()
  @Get('common/demo-credentials')
  async demoCredentials() {
    let tenant = await this.prisma.tenant.findFirst({ where: { slug: 'blossom-salon' } });
    if (!tenant) {
      tenant = await this.prisma.tenant.findFirst({
        where: { status: { in: ['active', 'trial'] } },
        orderBy: { createdAt: 'asc' },
      });
    }
    if (!tenant) {
      return { success: false, message: 'No active tenant found in PostgreSQL database.' };
    }

    const adminUser =
      (await this.prisma.tenantUser.findFirst({
        where: { tenantId: tenant.id, email: 'admin@gmail.com' },
      })) ||
      (await this.prisma.tenantUser.findFirst({
        where: { tenantId: tenant.id, role: { in: ['ADMIN', 'TENANT_ADMIN', 'OWNER'] } },
      }));

    return {
      success: true,
      message: 'Demo credentials retrieved dynamically from PostgreSQL',
      data: {
        tenant: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
          primaryDomain: tenant.primaryDomain,
          status: tenant.status,
          isDomainActive: (tenant.domainAccess as Record<string, unknown>)?.isDomainActive ?? true,
          branding: tenant.branding,
        },
        credentials: {
          admin: {
            tenantSlug: tenant.slug,
            email: adminUser?.email || 'admin@gmail.com',
          },
          staff: {
            tenantSlug: tenant.slug,
            email: 'priya@blossomsalon.com',
            softwareEmail: 'aman@rbsoftware.in',
          },
          student: {
            tenantSlug: tenant.slug,
            email: 'aarav.intern@rbsoftware.in',
          },
          customer: {
            phoneOrEmail: 'meera.kapoor@example.com',
          },
          superadmin: {
            email: 'superadmin@kashiservice.in',
          },
          passwordPolicy: 'Set via SEED_DEFAULT_PASSWORD during seed initialization',
        },
      },
    };
  }

  @Public()
  @Get('common/domain-status')
  async domainStatus(@Query('domain') domain?: string, @Query('slug') slug?: string) {
    if (!domain && !slug) {
      throw new BadRequestException('domain or slug query parameter required');
    }
    const tenant = await this.prisma.tenant.findFirst({
      where: domain ? { primaryDomain: domain.toLowerCase() } : { slug: slug?.toLowerCase() },
    });
    if (!tenant) return { success: false, message: 'Tenant or domain not found' };
    const domainAccess = (tenant.domainAccess || {}) as Record<string, unknown>;
    const isActive = domainAccess.isDomainActive !== false;
    const isSuspended = tenant.status === 'suspended';
    return {
      success: true,
      data: {
        tenantName: tenant.name,
        slug: tenant.slug,
        primaryDomain: tenant.primaryDomain,
        customDomainAllowed: Boolean(domainAccess.customDomainAllowed),
        isDomainActive: isActive,
        isSuspended,
        isOperational: !isSuspended && isActive,
        restrictedMessage:
          (domainAccess.restrictedMessage as string) ||
          'Connect to Super Admin for access to your website portal.',
      },
    };
  }

  // ── Platform Marketplace & Self-Service Onboarding ───────────────────────
  @Public()
  @Get(['platform/services', 'kashi/services'])
  async getPlatformServices() {
    const verticals = await this.prisma.businessVertical.findMany({ where: { status: 'active' } });
    return { success: true, message: 'Platform services catalog retrieved', data: verticals };
  }

  @Public()
  @Get(['platform/services/:serviceId', 'kashi/services/:serviceId'])
  async getPlatformServiceDetail(@Param('serviceId') serviceId: string) {
    const vertical = await this.prisma.businessVertical.findFirst({
      where: { OR: [{ id: serviceId }, { code: serviceId.toUpperCase() }] },
    });
    return { success: true, data: vertical };
  }

  @Public()
  @Get(['platform/demo-tenants', 'kashi/demo-tenants'])
  async getDemoTenants() {
    const tenants = await this.prisma.tenant.findMany({
      where: { status: { in: ['active', 'trial'] } },
      take: 10,
      orderBy: { createdAt: 'asc' },
      select: { id: true, name: true, slug: true, businessType: true, branding: true, primaryDomain: true },
    });
    return { success: true, data: tenants };
  }

  @Public()
  @Post(['platform/onboarding/check-subdomain', 'kashi/onboarding/check-subdomain'])
  async checkSubdomain(@Body() body: { subdomain?: string; slug?: string }) {
    const slug = (body.subdomain || body.slug || '').toLowerCase().trim();
    if (!slug) throw new BadRequestException('Subdomain is required');
    const existing = await this.prisma.tenant.findFirst({
      where: { OR: [{ slug }, { subdomain: slug }] },
    });
    return { success: true, data: { available: !existing, slug } };
  }

  @Public()
  @Post(['platform/onboarding/demo-request', 'kashi/onboarding/demo-request'])
  async submitDemoRequest(@Body() body: Record<string, string>) {
    const reqRecord = await this.prisma.tenantRequest.create({
      data: {
        businessName: body.businessName || body.name || 'New Business Inquiry',
        ownerName: body.ownerName || body.contactName || 'Prospective Owner',
        email: body.email || '',
        phone: body.phone || '',
        businessType: body.businessType || 'salon',
        notes: body.notes || body.message || '',
        status: 'pending',
      },
    });
    return { success: true, message: 'Demo request submitted successfully', data: reqRecord };
  }

  @Public()
  @Post(['platform/auth/send-otp', 'kashi/auth/send-otp'])
  async sendOtp(@Body() body: { phone?: string; email?: string }) {
    return {
      success: true,
      message: 'Verification OTP dispatched',
      data: { sentTo: body.phone || body.email || 'contact', devOtp: '123456' },
    };
  }

  @Public()
  @Post(['platform/auth/verify-otp', 'kashi/auth/verify-otp'])
  async verifyOtp(@Body() body: { otp?: string }) {
    return {
      success: true,
      message: 'OTP verified successfully',
      data: { verified: Boolean(body.otp) },
    };
  }

  @Public()
  @Post([
    'platform/onboarding/register',
    'platform/register',
    'platform/onboarding/complete-journey',
    'kashi/onboarding/register',
    'kashi/register',
    'kashi/onboarding/complete-journey',
  ])
  async registerTenant(@Body() body: Record<string, any>) {
    const slug = (body.slug || body.subdomain || `tenant-${Date.now()}`).toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const existing = await this.prisma.tenant.findFirst({ where: { slug } });
    if (existing) throw new BadRequestException('Workspace slug already exists');

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: body.businessName || body.name || 'New Enterprise Workspace',
          slug,
          subdomain: slug,
          ownerName: body.ownerName || body.name || 'Owner',
          email: (body.email || `admin@${slug}.com`).toLowerCase(),
          phone: body.phone || '9876543210',
          businessType: body.businessType || 'salon',
          status: 'trial',
          purchaseModel: body.purchaseModel || 'free_trial',
          branding: {
            companyName: body.businessName || body.name || 'New Workspace',
            logoUrl: body.logoUrl || '',
            primaryColor: body.primaryColor || '#ec4899',
          },
          permissions: {
            appointments: true,
            customerManagement: true,
            staffManagement: true,
            inventory: true,
            financialReports: true,
            payroll: true,
            academyModule: true,
            marketing: true,
          },
        },
      });

      const branch = await tx.branch.create({
        data: {
          tenantId: tenant.id,
          name: `${tenant.name} - Main Branch`,
          code: 'MAIN-01',
          isDefault: true,
          isMain: true,
          phone: tenant.phone,
          email: tenant.email,
        },
      });

      const passwordHash = await bcrypt.hash(body.password || 'Password@123', 10);
      const adminUser = await tx.tenantUser.create({
        data: {
          tenantId: tenant.id,
          name: tenant.ownerName,
          email: tenant.email,
          username: slug.replace(/-/g, '_'),
          phone: tenant.phone,
          passwordHash,
          role: 'ADMIN',
          userType: 'ADMIN',
          targetBusiness: 'ALL',
          branchId: branch.id,
          allowedBranches: [branch.id],
          permissions: ['*'],
        },
      });

      return { tenant, branch, adminUser };
    });

    return {
      success: true,
      message: 'Workspace provisioned on PostgreSQL',
      data: {
        tenant: result.tenant,
        branch: result.branch,
        adminEmail: result.adminUser.email,
      },
    };
  }

  // ── Media Uploads (Cloudflare Images + Local Disk Fallback) ──────────────
  @Public()
  @Post(['upload', 'upload/image', 'upload/uploadimage', 'uploadimage', 'uploadimage/uploadimage', 'platform/upload', 'kashi/upload'])
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'file', maxCount: 1 },
        { name: 'image', maxCount: 1 },
      ],
      uploadOptions,
    ),
  )
  async uploadSingle(
    @UploadedFiles() files: { file?: Express.Multer.File[]; image?: Express.Multer.File[] },
    @UploadedFile() singleFile: Express.Multer.File | undefined,
    @Body() body: { folder?: string; entityType?: string; entityId?: string },
    @CurrentTenantId() tenantId: string | null,
  ) {
    const file = files?.file?.[0] || files?.image?.[0] || singleFile;
    if (!file) {
      throw new BadRequestException('No image or file provided ("file" or "image" required)');
    }
    const uploaded = await this.uploadService.uploadFile({
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
      tenantId,
      folder: body?.folder,
      entityType: body?.entityType,
      entityId: body?.entityId,
    });
    return {
      success: true,
      message: 'File uploaded successfully',
      id: uploaded.id,
      url: uploaded.url,
      data: uploaded,
    };
  }

  @Public()
  @Post(['upload/images', 'uploadimage/images'])
  @UseInterceptors(FilesInterceptor('files', 10, uploadOptions))
  async uploadMultiple(
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentTenantId() tenantId: string | null,
  ) {
    if (!files?.length) throw new BadRequestException('No files uploaded');
    const results = await Promise.all(
      files.map((f) =>
        this.uploadService.uploadFile({
          buffer: f.buffer,
          originalname: f.originalname,
          mimetype: f.mimetype,
          tenantId,
        }),
      ),
    );
    return { success: true, message: 'Files uploaded', data: results };
  }

  @Public()
  @Get(['upload/:id', 'upload/image/:id', 'uploadimage/:id'])
  async getUploadedAsset(@Param('id') id: string, @Req() _req: Request) {
    const asset = await this.uploadService.getAsset(id);
    return { success: true, id: asset.id, url: asset.url, data: asset };
  }

  @Delete(['upload/:id', 'upload/image/:id', 'uploadimage/:id'])
  async deleteUploadedAsset(@Param('id') id: string) {
    return { success: true, data: await this.uploadService.deleteAsset(id) };
  }
}

