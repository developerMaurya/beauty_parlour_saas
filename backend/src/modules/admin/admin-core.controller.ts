import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../database/prisma.service';
import { AppCacheService } from '../../common/cache/cache.service';
import { AdminService } from './admin.service';
import { buildSearchOr, executePagedQuery, parseListQuery } from '../../common/utils/query-builder';

@Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER', 'RECEPTIONIST', 'STAFF')
@Controller('admin')
export class AdminCoreController {
  constructor(
    private readonly adminService: AdminService,
    private readonly prisma: PrismaService,
    private readonly cache: AppCacheService,
  ) {}

  // ── Dashboards & Live Queue ──────────────────────────────────────────────
  @Get(['dashboard', 'dashboard/overview', 'dashboard/business-overview'])
  async getDashboard(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.getDashboardOverview(tenantId) };
  }

  @Get('dashboard/master-analytics')
  async getMasterAnalytics(
    @CurrentTenantId() tenantId: string,
    @Query('vertical') vertical?: string,
    @Query('period') period?: string,
    @Query('date') date?: string,
  ) {
    return {
      success: true,
      data: await this.adminService.getMasterAnalytics(tenantId, { vertical, period, date }),
    };
  }

  @Post('birthdays/wish')
  async sendBirthdayWish(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return await this.adminService.wishBirthday(tenantId, body);
  }

  @Get(['dashboard/operations-queue', 'dashboard/live-queue'])
  async getOperationsQueue(@CurrentTenantId() tenantId: string) {
    const today = new Date().toISOString().split('T')[0];
    const items = await this.prisma.appointment.findMany({
      where: { tenantId, date: today, status: { notIn: ['cancelled', 'no_show'] } },
      include: { customer: true, staff: true, branch: true },
      orderBy: [{ tokenNumber: 'asc' }, { scheduledStartTime: 'asc' }],
    });
    return { success: true, data: items.map((a) => ({ ...a, _id: a.id })) };
  }

  // ── Organization: Branches, Departments, Designations, Skills, Roles, Users
  @Get('branches')
  @Post('branches/filter')
  async getBranches(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.branch.findMany({ where: { tenantId }, orderBy: { createdAt: 'asc' } });
    return { success: true, data: data.map((b) => ({ ...b, _id: b.id })) };
  }

  @Post('branches')
  async createBranch(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const b = await this.prisma.branch.create({
      data: {
        tenantId,
        name: body.name,
        code: body.code || `BR-${Date.now().toString().slice(-4)}`,
        phone: body.phone || '',
        email: body.email || '',
        address: body.address || {},
        isDefault: Boolean(body.isDefault),
        openingTime: body.openingTime || '09:00',
        closingTime: body.closingTime || '20:00',
      },
    });
    return { success: true, data: { ...b, _id: b.id } };
  }

  @Patch('branches/:id')
  async updateBranch(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.branch.update({ where: { id }, data: body }) };
  }

  @Delete('branches/:id')
  async deleteBranch(@Param('id') id: string) {
    await this.prisma.branch.delete({ where: { id } });
    return { success: true };
  }

  @Get('departments')
  @Post('departments/filter')
  async getDepartments(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.department.findMany({ where: { tenantId } });
    return { success: true, data: data.map((d) => ({ ...d, _id: d.id })) };
  }

  @Post('departments')
  async createDepartment(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.department.create({ data: { tenantId, name: body.name, description: body.description || '' } }) };
  }

  @Delete('departments/:id')
  async deleteDepartment(@Param('id') id: string) {
    await this.prisma.department.delete({ where: { id } });
    return { success: true };
  }

  @Get('designations')
  @Post('designations/filter')
  async getDesignations(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.designation.findMany({ where: { tenantId } });
    return { success: true, data: data.map((d) => ({ ...d, _id: d.id })) };
  }

  @Post('designations')
  async createDesignation(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.designation.create({ data: { tenantId, name: body.name, description: body.description || '' } }) };
  }

  @Delete('designations/:id')
  async deleteDesignation(@Param('id') id: string) {
    await this.prisma.designation.delete({ where: { id } });
    return { success: true };
  }

  @Get('skills')
  @Post('skills/filter')
  async getSkills(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.skill.findMany({ where: { tenantId } }) };
  }

  @Post('skills')
  async createSkill(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.skill.create({ data: { tenantId, name: body.name, category: body.category || 'General' } }) };
  }

  @Delete('skills/:id')
  async deleteSkill(@Param('id') id: string) {
    await this.prisma.skill.delete({ where: { id } });
    return { success: true };
  }

  @Get(['permissions', 'permissions/grouped'])
  async getPermissions() {
    const perms = await this.prisma.permission.findMany();
    return { success: true, data: perms };
  }

  @Get('roles')
  @Post('roles/filter')
  async getRoles(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.role.findMany({ where: { tenantId } });
    return { success: true, data: data.map((r) => ({ ...r, _id: r.id })) };
  }

  @Post('roles')
  async createRole(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.role.create({
        data: {
          tenantId,
          name: body.name,
          code: (body.code || body.name).toUpperCase().replace(/\s+/g, '_'),
          targetBusiness: (body.targetBusiness || 'ALL').toUpperCase(),
          description: body.description || '',
          permissions: body.permissions || [],
        },
      }),
    };
  }

  @Patch('roles/:id')
  @Put('roles/:id/permissions')
  async updateRole(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.role.update({ where: { id }, data: body }) };
  }

  @Delete('roles/:id')
  async deleteRole(@Param('id') id: string) {
    await this.prisma.role.delete({ where: { id } });
    return { success: true };
  }

  @Get('user-types')
  @Post('user-types/filter')
  async getUserTypes(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.userType.findMany({ where: { tenantId } }) };
  }

  @Get('business-targets')
  @Post('business-targets/filter')
  async getBusinessTargets(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.businessTarget.findMany({ where: { tenantId } }) };
  }

  @Get('users')
  @Post('users/filter')
  async getUsers(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['createdAt', 'name', 'role'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.role ? { role: String(query.role).toUpperCase() } : {}),
      ...(query.status ? { status: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'email', 'phone', 'username']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.tenantUser, where, parsed, {
      id: true,
      name: true,
      email: true,
      phone: true,
      username: true,
      role: true,
      userType: true,
      targetBusiness: true,
      status: true,
      lastLoginAt: true,
      createdAt: true,
    });
    return { success: true, ...res, data: res.items };
  }

  @Post('users')
  async createUser(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createTenantUser(tenantId, body) };
  }

  @Patch('users/:id')
  async updateUser(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.updateTenantUser(id, body) };
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    await this.prisma.tenantUser.delete({ where: { id } });
    return { success: true };
  }

  // ── Master Settings (SMS, Credentials, Logo, Color & Auto-Enquiry) ───────
  @Get('master-settings')
  async getMasterSettings(@CurrentTenantId() tenantId: string) {
    const [tenant, settings, website] = await Promise.all([
      this.prisma.tenant.findUnique({ where: { id: tenantId } }),
      this.prisma.tenantSettings.findUnique({ where: { tenantId } }),
      this.prisma.websiteConfig.findUnique({ where: { tenantId } }),
    ]);
    const branding = (tenant?.branding || {}) as Record<string, any>;
    const sms = (settings?.smsWhatsappConfig || {}) as Record<string, any>;
    const notify = (settings?.notifications || {}) as Record<string, any>;
    const webExtra = (website?.extra || {}) as Record<string, any>;

    return {
      success: true,
      data: {
        brandName: website?.businessName || settings?.businessName || tenant?.name || 'Kashi Service',
        tagline: website?.tagline || 'Four Dedicated Portals — Public, Customer, Student & Admin',
        logoUrl: website?.logoUrl || branding.logoUrl || '/kashi-logo.png',
        primaryColor: website?.primaryColor || branding.primaryColor || '#09090B',
        accentColor: webExtra.accentColor || '#F4B400',
        backgroundColor: webExtra.backgroundColor || '#F8F5F0',
        contactPhone: website?.contactPhone || tenant?.phone || '+91 98765 43210',
        whatsappPhone: website?.whatsappPhone || '+91 98765 43210',
        contactEmail: website?.contactEmail || tenant?.email || 'info@kashi-service.com',
        openingTime: settings?.openingTime || '09:00',
        closingTime: settings?.closingTime || '20:30',
        taxRate: Number(settings?.taxRate ?? 18),
        smsProvider: sms.smsProvider || 'MSG91',
        smsApiKey: sms.smsApiKey || '',
        smsSenderId: sms.smsSenderId || 'KASHIS',
        whatsappApiUrl: sms.whatsappApiUrl || '',
        whatsappToken: sms.whatsappToken || '',
        autoSmsEnabled: sms.autoSmsEnabled !== false,
        autoWhatsappEnabled: sms.autoWhatsappEnabled !== false,
        autoEnquiryEnabled: notify.autoEnquiryEnabled !== false,
        autoAssignCoordinator: notify.autoAssignCoordinator || 'Admin Desk',
        autoReplyTemplate:
          notify.autoReplyTemplate ||
          'Namaste! Thank you for contacting Kashi Service. Our coordinator will reach out within 15 minutes.',
        instantLeadAlertEmail: notify.instantLeadAlertEmail || tenant?.email || '',
      },
    };
  }

  @Patch('master-settings')
  async updateMasterSettings(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const existingTenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    const existingWebsite = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const existingBranding = (existingTenant?.branding || {}) as Record<string, any>;
    const existingExtra = (existingWebsite?.extra || {}) as Record<string, any>;

    const smsWhatsappConfig = {
      smsProvider: body.smsProvider || 'MSG91',
      smsApiKey: body.smsApiKey || '',
      smsSenderId: body.smsSenderId || 'KASHIS',
      whatsappApiUrl: body.whatsappApiUrl || '',
      whatsappToken: body.whatsappToken || '',
      autoSmsEnabled: Boolean(body.autoSmsEnabled),
      autoWhatsappEnabled: Boolean(body.autoWhatsappEnabled),
    };

    const notifications = {
      autoEnquiryEnabled: Boolean(body.autoEnquiryEnabled),
      autoAssignCoordinator: body.autoAssignCoordinator || 'Admin Desk',
      autoReplyTemplate: body.autoReplyTemplate || '',
      instantLeadAlertEmail: body.instantLeadAlertEmail || '',
    };

    await this.prisma.$transaction([
      this.prisma.tenant.update({
        where: { id: tenantId },
        data: {
          ...(body.brandName ? { name: body.brandName } : {}),
          ...(body.contactPhone ? { phone: body.contactPhone } : {}),
          ...(body.contactEmail ? { email: body.contactEmail } : {}),
          branding: {
            ...existingBranding,
            companyName: body.brandName || existingBranding.companyName,
            logoUrl: body.logoUrl || existingBranding.logoUrl,
            primaryColor: body.primaryColor || existingBranding.primaryColor,
          },
        },
      }),
      this.prisma.tenantSettings.upsert({
        where: { tenantId },
        update: {
          businessName: body.brandName || existingTenant?.name || 'Kashi Service',
          openingTime: body.openingTime || '09:00',
          closingTime: body.closingTime || '20:30',
          taxRate: Number(body.taxRate ?? 18),
          smsWhatsappConfig,
          notifications,
        },
        create: {
          tenantId,
          businessName: body.brandName || existingTenant?.name || 'Kashi Service',
          openingTime: body.openingTime || '09:00',
          closingTime: body.closingTime || '20:30',
          taxRate: Number(body.taxRate ?? 18),
          smsWhatsappConfig,
          notifications,
        },
      }),
      this.prisma.websiteConfig.upsert({
        where: { tenantId },
        update: {
          businessName: body.brandName || existingWebsite?.businessName || 'Kashi Service',
          tagline: body.tagline || existingWebsite?.tagline || '',
          logoUrl: body.logoUrl || existingWebsite?.logoUrl || '/kashi-logo.png',
          primaryColor: body.primaryColor || '#09090B',
          contactPhone: body.contactPhone || '',
          whatsappPhone: body.whatsappPhone || '',
          contactEmail: body.contactEmail || '',
          extra: {
            ...existingExtra,
            accentColor: body.accentColor || '#F4B400',
            backgroundColor: body.backgroundColor || '#F8F5F0',
          },
        },
        create: {
          tenantId,
          businessName: body.brandName || 'Kashi Service',
          tagline: body.tagline || '',
          logoUrl: body.logoUrl || '/kashi-logo.png',
          primaryColor: body.primaryColor || '#09090B',
          contactPhone: body.contactPhone || '',
          whatsappPhone: body.whatsappPhone || '',
          contactEmail: body.contactEmail || '',
          extra: {
            accentColor: body.accentColor || '#F4B400',
            backgroundColor: body.backgroundColor || '#F8F5F0',
          },
        },
      }),
    ]);

    return this.getMasterSettings(tenantId);
  }

  @Get('other-companies')
  async getOtherCompanies(@CurrentTenantId() tenantId: string) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const list: any[] = Array.isArray(extra.otherCompanies) ? extra.otherCompanies : [];
    return { success: true, data: list };
  }

  @Post('other-companies')
  async createOtherCompany(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const current: any[] = Array.isArray(extra.otherCompanies) ? extra.otherCompanies : [];
    const baseName = String(body.companyName || 'partner-company').trim();
    const rawSlugInput = String(body.slug || body.endpointPath || baseName).replace(/^\/?company\//i, '').trim();
    const baseSlug = rawSlugInput.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'company';
    const slug = current.some((c) => c.slug === baseSlug) ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const record = {
      id: `comp-${Date.now()}`,
      slug,
      endpointPath: `/company/${slug}`,
      apiEndpoint: `/api/v1/public/other-companies/${slug}`,
      companyName: baseName,
      category: body.category || 'General Service',
      description: body.description || '',
      address: body.address || '',
      pincode: body.pincode || '',
      state: body.state || '',
      permanentLocation: body.permanentLocation || '',
      roadAndVillage: body.roadAndVillage || '',
      landmark: body.landmark || '',
      redirectUrl: body.redirectUrl || '',
      whatsappNumber: body.whatsappNumber || '',
      contactPhone: body.contactPhone || body.whatsappNumber || '',
      contactEmail: body.contactEmail || '',
      officeHours: body.officeHours || '09:00 AM - 08:00 PM',
      mapEmbedUrl: body.mapEmbedUrl || '',
      websiteTitle: body.websiteTitle || baseName,
      heroTagline: body.heroTagline || body.category || 'Official Service Portal',
      heroHeading: body.heroHeading || baseName,
      heroSubheading: body.heroSubheading || body.description || '',
      heroImage: body.heroImage || (Array.isArray(body.photos) ? body.photos[0] || '' : ''),
      aboutTitle: body.aboutTitle || `About ${baseName}`,
      aboutDescription: body.aboutDescription || body.description || '',
      aboutImage: body.aboutImage || (Array.isArray(body.photos) ? body.photos[1] || body.photos[0] || '' : ''),
      aboutHighlights: Array.isArray(body.aboutHighlights) ? body.aboutHighlights : [],
      registrationEnabled: body.registrationEnabled !== false,
      registrationTabLabel: body.registrationTabLabel || 'Registration',
      registrationTitle: body.registrationTitle || `${baseName} Registration & Service Application`,
      registrationDescription: body.registrationDescription || 'Submit your details below for quick verification and service activation.',
      photos: Array.isArray(body.photos) ? body.photos : [],
      servicesOffered: Array.isArray(body.servicesOffered) ? body.servicesOffered : [],
      showInDefaultServices: body.showInDefaultServices !== false,
      isActive: body.isActive !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const nextList = [record, ...current];
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, otherCompanies: nextList } },
      create: { tenantId, businessName: 'Kashi Service', extra: { otherCompanies: nextList } },
    });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true, data: record };
  }

  @Patch('other-companies/:id')
  async updateOtherCompany(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const current: any[] = Array.isArray(extra.otherCompanies) ? extra.otherCompanies : [];
    let updatedRecord: any = null;
    const nextList = current.map((c) => {
      if (c.id !== id) return c;
      const nextSlug =
        body.slug !== undefined
          ? String(body.slug).replace(/^\/?company\//i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || c.slug
          : c.slug;
      updatedRecord = {
        ...c,
        slug: nextSlug,
        endpointPath: `/company/${nextSlug}`,
        apiEndpoint: `/api/v1/public/other-companies/${nextSlug}`,
        ...(body.companyName !== undefined ? { companyName: body.companyName } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.address !== undefined ? { address: body.address } : {}),
        ...(body.pincode !== undefined ? { pincode: body.pincode } : {}),
        ...(body.state !== undefined ? { state: body.state } : {}),
        ...(body.permanentLocation !== undefined ? { permanentLocation: body.permanentLocation } : {}),
        ...(body.roadAndVillage !== undefined ? { roadAndVillage: body.roadAndVillage } : {}),
        ...(body.landmark !== undefined ? { landmark: body.landmark } : {}),
        ...(body.redirectUrl !== undefined ? { redirectUrl: body.redirectUrl } : {}),
        ...(body.whatsappNumber !== undefined ? { whatsappNumber: body.whatsappNumber } : {}),
        ...(body.contactPhone !== undefined ? { contactPhone: body.contactPhone } : {}),
        ...(body.contactEmail !== undefined ? { contactEmail: body.contactEmail } : {}),
        ...(body.officeHours !== undefined ? { officeHours: body.officeHours } : {}),
        ...(body.mapEmbedUrl !== undefined ? { mapEmbedUrl: body.mapEmbedUrl } : {}),
        ...(body.websiteTitle !== undefined ? { websiteTitle: body.websiteTitle } : {}),
        ...(body.heroTagline !== undefined ? { heroTagline: body.heroTagline } : {}),
        ...(body.heroHeading !== undefined ? { heroHeading: body.heroHeading } : {}),
        ...(body.heroSubheading !== undefined ? { heroSubheading: body.heroSubheading } : {}),
        ...(body.heroImage !== undefined ? { heroImage: body.heroImage } : {}),
        ...(body.aboutTitle !== undefined ? { aboutTitle: body.aboutTitle } : {}),
        ...(body.aboutDescription !== undefined ? { aboutDescription: body.aboutDescription } : {}),
        ...(body.aboutImage !== undefined ? { aboutImage: body.aboutImage } : {}),
        ...(body.aboutHighlights !== undefined ? { aboutHighlights: Array.isArray(body.aboutHighlights) ? body.aboutHighlights : [] } : {}),
        ...(body.registrationEnabled !== undefined ? { registrationEnabled: Boolean(body.registrationEnabled) } : {}),
        ...(body.registrationTabLabel !== undefined ? { registrationTabLabel: body.registrationTabLabel } : {}),
        ...(body.registrationTitle !== undefined ? { registrationTitle: body.registrationTitle } : {}),
        ...(body.registrationDescription !== undefined ? { registrationDescription: body.registrationDescription } : {}),
        ...(body.photos !== undefined ? { photos: Array.isArray(body.photos) ? body.photos : [] } : {}),
        ...(body.servicesOffered !== undefined ? { servicesOffered: Array.isArray(body.servicesOffered) ? body.servicesOffered : [] } : {}),
        ...(body.showInDefaultServices !== undefined ? { showInDefaultServices: Boolean(body.showInDefaultServices) } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        updatedAt: new Date().toISOString(),
      };
      return updatedRecord;
    });
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, otherCompanies: nextList } },
      create: { tenantId, businessName: 'Kashi Service', extra: { otherCompanies: nextList } },
    });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true, data: updatedRecord };
  }

  @Delete('other-companies/:id')
  async deleteOtherCompany(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const current: any[] = Array.isArray(extra.otherCompanies) ? extra.otherCompanies : [];
    const nextList = current.filter((c) => c.id !== id);
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, otherCompanies: nextList } },
      create: { tenantId, businessName: 'Kashi Service', extra: { otherCompanies: nextList } },
    });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true };
  }

  // ── Staff HR, Attendance, Leaves, Holidays & Payroll ─────────────────────
  @Get('staff')
  @Post('staff/filter')
  async getStaffList(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['createdAt', 'name', 'salaryAmount'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.vertical ? { businessVertical: String(query.vertical).toUpperCase() } : {}),
      ...(query.status ? { status: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'phone', 'email', 'employeeId', 'designation']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.staff, where, parsed, undefined, {
      branch: { select: { id: true, name: true } },
    });
    return { success: true, ...res, data: res.items };
  }

  @Post('staff')
  async createStaff(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createStaffMember(tenantId, body) };
  }

  @Get('staff/:id')
  async getStaffById(@Param('id') id: string) {
    const s = await this.prisma.staff.findUnique({ where: { id }, include: { branch: true, documents: true, certificates: true } });
    return { success: true, data: s ? { ...s, _id: s.id } : null };
  }

  @Patch('staff/:id')
  async updateStaff(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, _id: _mi, ...safe } = body;
    if (safe.dateOfBirth !== undefined) {
      safe.dateOfBirth = safe.dateOfBirth ? new Date(safe.dateOfBirth) : null;
    }
    return { success: true, data: await this.prisma.staff.update({ where: { id }, data: safe }) };
  }

  @Delete('staff/:id')
  async deleteStaff(@Param('id') id: string) {
    await this.prisma.staff.delete({ where: { id } });
    return { success: true };
  }

  @Get('attendance')
  async getAttendance(
    @CurrentTenantId() tenantId: string,
    @Query('date') date?: string,
    @Query('vertical') vertical?: string,
  ) {
    const list = await this.prisma.attendance.findMany({
      where: {
        tenantId,
        ...(date ? { date } : {}),
        ...(vertical ? { staff: { businessVertical: vertical.toUpperCase() } } : {}),
      },
      include: {
        staff: { select: { id: true, name: true, designation: true, employeeId: true, businessVertical: true } },
      },
      orderBy: { date: 'desc' },
      take: 150,
    });
    return { success: true, data: list.map((a) => ({ ...a, _id: a.id })) };
  }

  @Post('attendance/check-in')
  @Post('dashboard/attendance/punch')
  async punchAttendance(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const staffId = body.staffId || user?.staffId;
    const targetDate = body.date || new Date().toISOString().split('T')[0];
    const staff = staffId
      ? await this.prisma.staff.findUnique({ where: { id: staffId } })
      : await this.prisma.staff.findFirst({ where: { tenantId } });
    if (!staff) return { success: false, message: 'Staff record not found' };

    const action = body.action || 'check_in';
    const existing = await this.prisma.attendance.findUnique({
      where: { tenantId_staffId_date: { tenantId, staffId: staff.id, date: targetDate } },
    });

    const now = new Date();
    let workingHours = existing?.workingHours || 0;
    if (action === 'check_out' && existing?.checkIn) {
      workingHours = Math.max(0.1, Number(((now.getTime() - new Date(existing.checkIn).getTime()) / 3600000).toFixed(2)));
    }

    const record = await this.prisma.attendance.upsert({
      where: { tenantId_staffId_date: { tenantId, staffId: staff.id, date: targetDate } },
      update: {
        ...(action === 'check_in' ? { checkIn: existing?.checkIn || now, status: 'present' } : {}),
        ...(action === 'check_out' ? { checkOut: now, workingHours, status: 'present' } : {}),
        ...(action === 'mark_absent' ? { status: 'absent' } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
      },
      create: {
        tenantId,
        staffId: staff.id,
        branchId: staff.branchId,
        date: targetDate,
        checkIn: action === 'mark_absent' ? null : now,
        status: action === 'mark_absent' ? 'absent' : 'present',
        notes: body.notes || '',
      },
    });
    return { success: true, data: record };
  }

  @Post('leaves')
  async createLeave(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const staff = body.staffId ? await this.prisma.staff.findUnique({ where: { id: body.staffId } }) : null;
    if (!staff) return { success: false, message: 'Staff member required' };
    return {
      success: true,
      data: await this.prisma.leave.create({
        data: {
          tenantId,
          staffId: staff.id,
          branchId: staff.branchId,
          leaveType: body.leaveType || 'casual',
          fromDate: new Date(body.fromDate || body.startDate || new Date()),
          toDate: new Date(body.toDate || body.endDate || body.fromDate || body.startDate || new Date()),
          reason: body.reason || 'Requested via Admin',
          status: body.status || 'pending',
        },
      }),
    };
  }

  @Get('leaves')
  async getLeaves(@CurrentTenantId() tenantId: string, @Query('vertical') vertical?: string) {
    const list = await this.prisma.leave.findMany({
      where: {
        tenantId,
        ...(vertical ? { staff: { businessVertical: vertical.toUpperCase() } } : {}),
      },
      include: {
        staff: { select: { id: true, name: true, designation: true, businessVertical: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: list.map((l) => ({ ...l, _id: l.id })) };
  }

  @Post('leaves/:id/approve')
  async approveLeave(@Param('id') id: string, @CurrentUser() user: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.leave.update({
        where: { id },
        data: { status: 'approved', reviewedBy: String(user?.sub || ''), reviewedAt: new Date() },
      }),
    };
  }

  @Post('leaves/:id/reject')
  async rejectLeave(@Param('id') id: string, @Body() body: { reviewNotes?: string }) {
    return {
      success: true,
      data: await this.prisma.leave.update({
        where: { id },
        data: { status: 'rejected', reviewNotes: body.reviewNotes || '', reviewedAt: new Date() },
      }),
    };
  }

  @Get('holidays')
  async getHolidays(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.holiday.findMany({ where: { tenantId }, orderBy: { date: 'asc' } }) };
  }

  @Post('holidays')
  async createHoliday(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.holiday.create({
        data: {
          tenantId,
          branchId: body.branchId || null,
          name: body.name,
          date: body.date || new Date().toISOString().split('T')[0],
          description: body.description || '',
        },
      }),
    };
  }

  @Delete('holidays/:id')
  async deleteHoliday(@Param('id') id: string) {
    await this.prisma.holiday.delete({ where: { id } });
    return { success: true };
  }

  @Get('salaries')
  async getSalaries(@CurrentTenantId() tenantId: string, @Query('vertical') vertical?: string) {
    const list = await this.prisma.payslip.findMany({
      where: {
        tenantId,
        ...(vertical ? { staff: { businessVertical: vertical.toUpperCase() } } : {}),
      },
      include: {
        staff: { select: { id: true, name: true, designation: true, businessVertical: true } },
      },
      orderBy: { paidDate: 'desc' },
    });
    return { success: true, data: list.map((p) => ({ ...p, _id: p.id })) };
  }

  @Post('salaries')
  async createSalary(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const staff = await this.prisma.staff.findUnique({ where: { id: body.staffId } });
    const base = Number(body.baseSalary ?? staff?.salary ?? 0);
    const commission = Number(body.commissionAmount || 0);
    const bonus = Number(body.bonus || 0);
    const deductions = Number(body.deductions || 0);
    const advanceDeducted = Number(body.advanceDeducted || 0);
    const netAmount = Math.max(0, Number(body.netAmount ?? base + commission + bonus - deductions - advanceDeducted));
    const amountPaid = Number(body.amountPaid ?? netAmount);
    const balanceRemaining = Math.max(0, netAmount - amountPaid);

    const payslip = await this.prisma.payslip.create({
      data: {
        tenantId,
        staffId: body.staffId,
        branchId: staff?.branchId || null,
        staffName: staff?.name || body.staffName || '',
        employeeId: staff?.employeeId || '',
        role: staff?.designation || '',
        month: body.month || new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
        year: Number(body.year || new Date().getFullYear()),
        baseSalary: base,
        commissionAmount: commission,
        bonus,
        deductions,
        advanceDeducted,
        netAmount,
        totalDue: netAmount,
        amountPaid,
        balanceRemaining,
        paymentStatus: balanceRemaining <= 0 ? 'PAID' : amountPaid > 0 ? 'PARTIAL' : 'PENDING',
        paymentMethod: body.paymentMethod || 'Bank Transfer',
        transactionRef: body.transactionRef || '',
        notes: body.notes || '',
      },
    });
    return { success: true, data: { ...payslip, _id: payslip.id } };
  }

  @Patch('salaries/:id')
  async updateSalary(@Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.payslip.findUnique({ where: { id } });
    if (!existing) return { success: false, message: 'Payslip not found' };
    const netAmount = Number(body.netAmount ?? existing.netAmount);
    const amountPaid = Number(body.amountPaid ?? existing.amountPaid);
    const balanceRemaining = Math.max(0, netAmount - amountPaid);
    const updated = await this.prisma.payslip.update({
      where: { id },
      data: {
        amountPaid,
        balanceRemaining,
        paymentStatus: body.paymentStatus || (balanceRemaining <= 0 ? 'PAID' : 'PARTIAL'),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
      },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Delete('salaries/:id')
  async deleteSalary(@Param('id') id: string) {
    await this.prisma.payslip.delete({ where: { id } });
    return { success: true };
  }

  @Get(['calendar/birthdays', 'calendar/important-dates'])
  async getBirthdays(@CurrentTenantId() tenantId: string) {
    const staff = await this.prisma.staff.findMany({
      where: { tenantId, status: 'active' },
      select: { id: true, name: true, dateOfBirth: true, joiningDate: true, designation: true, photo: true },
    });
    return { success: true, data: staff };
  }
}

