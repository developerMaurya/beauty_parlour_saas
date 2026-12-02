import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { PrismaService } from '../../database/prisma.service';
import * as bcrypt from 'bcrypt';

@Roles('SUPERADMIN')
@Controller('superadmin')
export class SuperAdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('dashboard')
  async dashboard() {
    const [tenantsCount, activeTenants, plansCount, ticketsOpen, txAgg] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.tenant.count({ where: { status: { in: ['active', 'trial'] } } }),
      this.prisma.plan.count({ where: { status: 'active' } }),
      this.prisma.supportTicket.count({ where: { status: 'open' } }),
      this.prisma.platformTransaction.aggregate({
        where: { status: 'succeeded' },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    return {
      success: true,
      data: {
        tenantsCount,
        activeTenants,
        plansCount,
        openTickets: ticketsOpen,
        totalRevenue: txAgg._sum.amount || 0,
        transactionsCount: txAgg._count,
      },
    };
  }

  // ── Tenants Management ───────────────────────────────────────────────────
  @Get('tenants')
  async listTenants(
    @Query('page') page = '1',
    @Query('limit') limit = '25',
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const p = Math.max(1, parseInt(page, 10) || 1);
    const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const where: Record<string, any> = {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.tenant.findMany({
        where,
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
        skip: (p - 1) * l,
        take: l,
      }),
      this.prisma.tenant.count({ where }),
    ]);
    return { success: true, data: items.map((t) => ({ ...t, _id: t.id })), meta: { page: p, limit: l, total } };
  }

  @Get('tenants/:id')
  async getTenant(@Param('id') id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
      include: { plan: true, subscriptions: true, domains: true },
    });
    return { success: true, data: tenant ? { ...tenant, _id: tenant.id } : null };
  }

  @Post('tenants')
  async createTenant(@Body() body: Record<string, any>) {
    const slug = (body.slug || body.name || `tenant-${Date.now()}`)
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-');
    const tenant = await this.prisma.tenant.create({
      data: {
        name: body.name,
        slug,
        subdomain: slug,
        ownerName: body.ownerName || body.name,
        email: (body.email || `admin@${slug}.com`).toLowerCase(),
        phone: body.phone || '',
        businessType: body.businessType || 'salon',
        status: body.status || 'active',
        planId: body.planId || null,
        branding: body.branding || {},
        permissions: body.permissions || {},
      },
    });
    return { success: true, data: { ...tenant, _id: tenant.id } };
  }

  @Put('tenants/:id')
  @Patch('tenants/:id')
  async updateTenant(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _id, _id: _mid, createdAt: _c, updatedAt: _u, ...safe } = body;
    const tenant = await this.prisma.tenant.update({ where: { id }, data: safe });
    return { success: true, data: { ...tenant, _id: tenant.id } };
  }

  @Delete('tenants/:id')
  async deleteTenant(@Param('id') id: string) {
    await this.prisma.tenant.delete({ where: { id } });
    return { success: true, message: 'Tenant deleted' };
  }

  @Post('tenants/:tenantId/reset-admin-password')
  async resetTenantAdminPassword(@Param('tenantId') tenantId: string, @Body() body: { password?: string }) {
    const passwordHash = await bcrypt.hash(body.password || 'Password@123', 10);
    await this.prisma.tenantUser.updateMany({
      where: { tenantId, role: { in: ['ADMIN', 'TENANT_ADMIN'] } },
      data: { passwordHash },
    });
    return { success: true, message: 'Tenant admin password reset successfully' };
  }

  // ── Plans, Subscriptions, Features, Addons, Domains ──────────────────────
  @Get('plans')
  async listPlans() {
    const data = await this.prisma.plan.findMany({ orderBy: { priceMonthly: 'asc' } });
    return { success: true, data: data.map((p) => ({ ...p, _id: p.id })) };
  }

  @Post('plans')
  async createPlan(@Body() body: Record<string, any>) {
    const plan = await this.prisma.plan.create({
      data: {
        name: body.name,
        slug: (body.slug || body.name).toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        description: body.description || '',
        priceMonthly: Number(body.priceMonthly || 0),
        priceYearly: Number(body.priceYearly || 0),
        trialDays: Number(body.trialDays || 14),
        features: body.features || [],
        limits: body.limits || {},
        isPopular: Boolean(body.isPopular),
      },
    });
    return { success: true, data: plan };
  }

  @Put('plans/:id')
  async updatePlan(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.plan.update({ where: { id }, data: body }) };
  }

  @Delete('plans/:id')
  async deletePlan(@Param('id') id: string) {
    await this.prisma.plan.delete({ where: { id } });
    return { success: true };
  }

  @Get('subscriptions')
  async listSubscriptions() {
    const data = await this.prisma.subscription.findMany({
      include: { tenant: { select: { id: true, name: true, slug: true } }, plan: true },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data };
  }

  @Get('features')
  async listFeatures() {
    return { success: true, data: await this.prisma.feature.findMany({ include: { category: true } }) };
  }

  @Get('addons')
  async listAddons() {
    return { success: true, data: await this.prisma.addon.findMany() };
  }

  @Get('domains')
  async listDomains() {
    return { success: true, data: await this.prisma.domain.findMany({ include: { tenant: true } }) };
  }

  @Post('domains/:domainId/refresh-ssl')
  async refreshSsl(@Param('domainId') domainId: string) {
    const updated = await this.prisma.domain.update({
      where: { id: domainId },
      data: { sslStatus: 'active', isVerified: true, verifiedAt: new Date() },
    });
    return { success: true, data: updated };
  }

  @Get(['billing/transactions', 'transactions'])
  async listTransactions() {
    return {
      success: true,
      data: await this.prisma.platformTransaction.findMany({
        include: { tenant: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Get(['billing/invoices', 'invoices'])
  async listInvoices() {
    return {
      success: true,
      data: await this.prisma.platformInvoice.findMany({
        include: { tenant: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Get('coupons')
  async listCoupons() {
    return { success: true, data: await this.prisma.platformCoupon.findMany() };
  }

  @Get('support')
  async listSupport() {
    return {
      success: true,
      data: await this.prisma.supportTicket.findMany({
        include: { tenant: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Get('audit-logs')
  async listAuditLogs() {
    return {
      success: true,
      data: await this.prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    };
  }

  @Get('verticals')
  async listVerticals() {
    return { success: true, data: await this.prisma.businessVertical.findMany() };
  }

  @Get('themes')
  async listThemes() {
    return { success: true, data: await this.prisma.whiteLabelTheme.findMany() };
  }

  @Get('settings')
  async getSettings() {
    return { success: true, data: await this.prisma.platformSetting.findMany() };
  }
}

