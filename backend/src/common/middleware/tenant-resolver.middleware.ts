import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { NextFunction, Request, Response } from 'express';
import { PrismaService } from '../../database/prisma.service';

export interface TenantAwareRequest extends Request {
  tenantId?: string;
  tenantSlug?: string;
  tenant?: Record<string, unknown>;
  user?: Record<string, unknown>;
}

const TENANT_CACHE = new Map<string, { tenant: Record<string, unknown>; ts: number }>();
const CACHE_TTL_MS = 120_000;

@Injectable()
export class TenantResolverMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantResolverMiddleware.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async use(req: TenantAwareRequest, _res: Response, next: NextFunction) {
    try {
      let identifier =
        (req.headers['x-tenant-id'] as string) ||
        (req.headers['x-tenant-slug'] as string) ||
        (req.headers['x-tenant-domain'] as string) ||
        (req.query.tenantId as string) ||
        (req.query.tenantSlug as string) ||
        (req.query.tenant as string);

      // Extract tenantId from Bearer JWT if present
      if (!identifier && req.headers.authorization?.startsWith('Bearer ')) {
        const token = req.headers.authorization.slice(7).trim();
        try {
          const decoded = this.jwtService.verify(token, {
            secret: this.config.get<string>('jwt.accessSecret'),
          }) as Record<string, unknown>;
          if (decoded?.tenantId) identifier = String(decoded.tenantId);
          else if (decoded?.tenantSlug) identifier = String(decoded.tenantSlug);
        } catch {
          // Auth guard handles invalid/expired tokens
        }
      }

      // Check subdomain or custom domain
      if (!identifier) {
        const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
          .split(',')[0]
          .trim()
          .split(':')[0]
          .toLowerCase();
        if (rawHost && rawHost.endsWith('.localhost')) {
          const sub = rawHost.replace('.localhost', '');
          if (sub && !['api', 'admin', 'www', 'superadmin', 'app'].includes(sub)) {
            identifier = sub;
          }
        } else if (rawHost && rawHost.endsWith('.kashiservice.com')) {
          const sub = rawHost.replace('.kashiservice.com', '');
          if (sub && !['api', 'admin', 'www', 'superadmin', 'app', 'cname'].includes(sub)) {
            identifier = sub;
          }
        }
      }

      // Fallback to primary active demo tenant in dev or single-hub requests
      if (!identifier) {
        const defaultCache = TENANT_CACHE.get('__default_active__');
        if (defaultCache && Date.now() - defaultCache.ts < CACHE_TTL_MS) {
          req.tenant = defaultCache.tenant;
          req.tenantId = String(defaultCache.tenant.id);
          req.tenantSlug = String(defaultCache.tenant.slug);
          return next();
        }
        const fallback = await this.prisma.tenant.findFirst({
          where: { status: { in: ['active', 'trial'] } },
          orderBy: { createdAt: 'asc' },
          select: { id: true, slug: true, name: true, status: true, permissions: true, branding: true, domainAccess: true },
        });
        if (fallback) {
          const record = fallback as unknown as Record<string, unknown>;
          TENANT_CACHE.set('__default_active__', { tenant: record, ts: Date.now() });
          req.tenantId = fallback.id;
          req.tenantSlug = fallback.slug;
          req.tenant = record;
        }
        return next();
      }

      const key = identifier.toLowerCase().trim();
      const cached = TENANT_CACHE.get(key);
      if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
        req.tenant = cached.tenant;
        req.tenantId = String(cached.tenant.id);
        req.tenantSlug = String(cached.tenant.slug);
        return next();
      }

      const tenant = await this.prisma.tenant.findFirst({
        where: {
          OR: [
            { id: identifier },
            { slug: key },
            { subdomain: key },
            { primaryDomain: key.replace(/^www\./, '') },
          ],
        },
        select: {
          id: true,
          slug: true,
          name: true,
          status: true,
          permissions: true,
          branding: true,
          domainAccess: true,
        },
      });

      if (tenant) {
        const record = tenant as unknown as Record<string, unknown>;
        TENANT_CACHE.set(key, { tenant: record, ts: Date.now() });
        TENANT_CACHE.set(tenant.id, { tenant: record, ts: Date.now() });
        req.tenant = record;
        req.tenantId = tenant.id;
        req.tenantSlug = tenant.slug;
      }
    } catch (err) {
      this.logger.warn(`Tenant resolution fallback: ${(err as Error).message}`);
    }
    next();
  }
}

