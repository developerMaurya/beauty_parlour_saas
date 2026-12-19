import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { PrismaService } from '../../database/prisma.service';
import { PublicGuestService } from './public-guest.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Controller()
export class PublicGuestController {
  constructor(
    private readonly service: PublicGuestService,
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  @Public()
  @Get(['public/business', 'guest/business'])
  async getBusiness(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.service.getBusiness(tenantId) };
  }

  @Public()
  @Get(['public/branches', 'guest/branches'])
  async getBranches(@CurrentTenantId() tenantId: string) {
    const branches = await this.prisma.branch.findMany({ where: { tenantId, status: 'active' } });
    return { success: true, data: branches.map((b) => ({ ...b, _id: b.id })) };
  }

  @Public()
  @Get(['public/branches/:id'])
  async getBranchById(@Param('id') id: string) {
    const branch = await this.prisma.branch.findUnique({ where: { id } });
    return { success: true, data: branch ? { ...branch, _id: branch.id } : null };
  }

  @Public()
  @Get(['public/services', 'public/booking/services', 'guest/services'])
  async getServices(@CurrentTenantId() tenantId: string, @Query('categoryId') categoryId?: string) {
    return { success: true, data: await this.service.getServices(tenantId, categoryId) };
  }

  @Public()
  @Get(['public/services/:id', 'guest/services/:id'])
  async getServiceById(@Param('id') id: string) {
    const s = await this.prisma.service.findUnique({
      where: { id },
      include: { category: true, options: true, addons: true },
    });
    return { success: true, data: s ? { ...s, _id: s.id } : null };
  }

  @Public()
  @Get('public/service-categories')
  async getCategories(@CurrentTenantId() tenantId: string) {
    const cats = await this.prisma.serviceCategory.findMany({
      where: { tenantId, status: 'active' },
      orderBy: { sortOrder: 'asc' },
    });
    return { success: true, data: cats.map((c) => ({ ...c, _id: c.id })) };
  }

  @Public()
  @Get('public/service-categories/:id')
  async getCategoryById(@Param('id') id: string) {
    const cat = await this.prisma.serviceCategory.findUnique({ where: { id } });
    return { success: true, data: cat };
  }

  @Public()
  @Get(['public/packages', 'public/booking/packages', 'guest/packages'])
  async getPackages(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.service.getPackages(tenantId) };
  }

  @Public()
  @Get(['public/packages/:id', 'guest/packages/:id'])
  async getPackageById(@Param('id') id: string) {
    const p = await this.prisma.package.findUnique({
      where: { id },
      include: { services: true },
    });
    return { success: true, data: p ? { ...p, _id: p.id } : null };
  }

  @Public()
  @Get(['public/offers', 'guest/offers'])
  async getOffers(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.service.getOffers(tenantId) };
  }

  @Public()
  @Get(['public/offers/:id', 'guest/offers/:id'])
  async getOfferById(@Param('id') id: string) {
    return { success: true, data: await this.prisma.offer.findUnique({ where: { id } }) };
  }

  @Public()
  @Get(['public/staff', 'guest/staff'])
  async getStaff(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.service.getStaff(tenantId) };
  }

  @Public()
  @Get(['public/staff/:id', 'guest/staff/:id'])
  async getStaffById(@Param('id') id: string) {
    return { success: true, data: await this.prisma.staff.findUnique({ where: { id } }) };
  }

  @Public()
  @Get(['public/working-hours', 'guest/working-hours'])
  async getWorkingHours(@CurrentTenantId() tenantId: string) {
    const settings = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });
    return {
      success: true,
      data: {
        openingTime: settings?.openingTime || '09:00',
        closingTime: settings?.closingTime || '20:00',
        weeklyWorkingDays: settings?.weeklyWorkingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      },
    };
  }

  @Public()
  @Get('public/holidays')
  async getHolidays(@CurrentTenantId() tenantId: string) {
    const holidays = await this.prisma.holiday.findMany({ where: { tenantId } });
    return { success: true, data: holidays };
  }

  @Public()
  @Get('public/website')
  async getWebsite(@CurrentTenantId() tenantId: string) {
    return {
      success: true,
      data: await this.service.getWebsiteBundle(tenantId),
    };
  }

  @Public()
  @Post('public/coupons/validate')
  async validateCoupon(
    @CurrentTenantId() tenantId: string,
    @Body() body: { code?: string; amount?: number },
  ) {
    const code = String(body?.code || '').trim().toUpperCase();
    const amount = Number(body?.amount || 0);
    const coupon = await this.prisma.coupon.findFirst({
      where: { tenantId, code, status: 'active' },
    });
    if (!coupon) {
      return { success: true, data: { valid: false, message: 'Invalid or expired coupon' } };
    }
    const min = Number(coupon.minimumAmount || 0);
    if (amount < min) {
      return { success: true, data: { valid: false, message: `Minimum order ₹${min} required` } };
    }
    let discountAmount =
      coupon.discountType === 'percentage'
        ? Math.round((amount * Number(coupon.discountValue)) / 100)
        : Number(coupon.discountValue);
    const maxD = Number(coupon.maximumDiscount || 0);
    if (maxD > 0 && discountAmount > maxD) discountAmount = maxD;
    return { success: true, data: { valid: true, discountAmount, code: coupon.code } };
  }

  @Public()
  @Get('public/gallery')
  async getGallery(@CurrentTenantId() tenantId: string) {
    const website = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    return { success: true, data: (website?.gallery as unknown[]) || [] };
  }

  @Public()
  @Get('public/other-companies')
  async getOtherCompanies(@CurrentTenantId() tenantId: string) {
    const website = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (website?.extra || {}) as Record<string, any>;
    const list = (Array.isArray(extra.otherCompanies) ? extra.otherCompanies : []).filter(
      (c: any) => c?.isActive !== false,
    );
    return { success: true, data: list };
  }

  @Public()
  @Get('public/other-companies/:slug')
  async getOtherCompanyBySlug(@CurrentTenantId() tenantId: string, @Param('slug') slug: string) {
    const website = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (website?.extra || {}) as Record<string, any>;
    const list: any[] = Array.isArray(extra.otherCompanies) ? extra.otherCompanies : [];
    const found = list.find((c) => (c.slug === slug || c.id === slug) && c?.isActive !== false) || null;
    return { success: true, data: found };
  }

  @Public()
  private async dispatchInquiryWhatsApp(
    tenantId: string,
    info: { inquiryNumber: string; customerName: string; customerPhone: string; serviceName: string; address?: string; notes?: string },
  ) {
    const website = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (website?.extra || {}) as Record<string, any>;
    const rawWa = String(extra.whatsappPhone || extra.contactPhone || '7651972973').trim();
    const digitsOnly = rawWa.replace(/\D/g, '');
    const waDigits = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly || '917651972973';

    const messageText = [
      `New Inquiry (${info.inquiryNumber})`,
      `Business: ${website?.businessName || 'Kashi Service Ecosystem'}`,
      `Service: ${info.serviceName}`,
      `Customer: ${info.customerName} (${info.customerPhone || 'N/A'})`,
      info.address ? `Address: ${info.address}` : '',
      info.notes ? `Details: ${info.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(messageText)}`;
    const waApiUrl = String(extra.whatsappApiUrl || '').trim();
    const waToken = String(extra.whatsappToken || '').trim();
    let whatsappQueued = false;

    // Non-blocking background dispatch to Admin's configured WhatsApp Cloud API / webhook (if configured in DB)
    if (waApiUrl && waToken) {
      whatsappQueued = true;
      setImmediate(async () => {
        try {
          await fetch(waApiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${waToken}`,
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: waDigits,
              type: 'text',
              text: { body: messageText },
            }),
          });
        } catch (err) {
          console.warn('[WhatsApp Background Dispatch] Failed:', err instanceof Error ? err.message : err);
        }
      });
    }

    return { whatsappNumber: waDigits, whatsappUrl, whatsappQueued };
  }

  @Public()
  @Post('public/other-companies/:slug/register')
  async registerForOtherCompany(
    @CurrentTenantId() tenantId: string,
    @Param('slug') slug: string,
    @Body() body: Record<string, string>,
  ) {
    const website = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (website?.extra || {}) as Record<string, any>;
    const list: any[] = Array.isArray(extra.otherCompanies) ? extra.otherCompanies : [];
    const comp = list.find((c) => c.slug === slug || c.id === slug);

    const inquiry = await this.prisma.inquiry.create({
      data: {
        tenantId,
        inquiryNumber: `REG-${Date.now().toString().slice(-6)}`,
        customerName: body.name || body.customerName || 'Applicant',
        customerPhone: body.phone || body.customerPhone || '',
        customerEmail: body.email || body.customerEmail || '',
        customerAddress: body.address || body.customerAddress || '',
        serviceType: comp?.category || body.serviceType || 'other-company',
        serviceName: `${comp?.companyName || slug} — ${body.registrationType || body.serviceName || 'Website Registration'}`,
        notes: [
          body.referenceNo ? `Ref/Meter No: ${body.referenceNo}` : '',
          body.address ? `Address: ${body.address}` : '',
          body.notes || body.message || '',
        ]
          .filter(Boolean)
          .join(' | '),
        source: `COMPANY_WEBSITE:${slug}`,
        status: 'NEW',
      },
    });
    const waMeta = await this.dispatchInquiryWhatsApp(tenantId, {
      inquiryNumber: inquiry.inquiryNumber,
      customerName: inquiry.customerName,
      customerPhone: inquiry.customerPhone,
      serviceName: inquiry.serviceName,
      address: body.address || body.customerAddress || '',
      notes: inquiry.notes,
    });
    return {
      success: true,
      message: 'Registration submitted successfully',
      data: { ...inquiry, ...waMeta },
      ...waMeta,
    };
  }

  @Public()
  @Get('public/testimonials')
  async getTestimonials(@CurrentTenantId() tenantId: string) {
    const website = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    return { success: true, data: (website?.testimonials as unknown[]) || [] };
  }

  @Public()
  @Get('public/faqs')
  async getFaqs(@CurrentTenantId() tenantId: string) {
    const website = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    return { success: true, data: (website?.faqs as unknown[]) || [] };
  }

  @Public()
  @Get(['public/availability', 'public/booking/availability', 'guest/availability'])
  async getAvailability(@Query('date') date?: string) {
    const slots = [
      '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00',
    ];
    return {
      success: true,
      data: {
        date: date || new Date().toISOString().split('T')[0],
        slots: slots.map((t) => ({ time: t, available: true })),
      },
    };
  }

  @Public()
  @Get(['public/academy', 'public/courses'])
  async getAcademyCourses(@CurrentTenantId() tenantId: string) {
    const [plans, courses] = await Promise.all([
      this.prisma.studentPlan.findMany({ where: { tenantId, status: 'active' } }),
      this.prisma.course.findMany({ where: { tenantId, status: 'active' } }),
    ]);
    return { success: true, data: { plans, courses } };
  }

  @Public()
  @Post(['public/contact', 'public/inquiry'])
  async submitContact(@CurrentTenantId() tenantId: string, @Body() body: Record<string, string>) {
    const address = String(body.address || body.customerAddress || '').trim();
    const rawNotes = String(body.message || body.notes || '').trim();
    const inquiry = await this.prisma.inquiry.create({
      data: {
        tenantId,
        inquiryNumber: `INQ-${Date.now().toString().slice(-6)}`,
        customerName: body.name || body.customerName || 'Guest',
        customerPhone: body.phone || body.customerPhone || '',
        customerEmail: body.email || body.customerEmail || '',
        customerAddress: address,
        serviceType: body.serviceType || 'parlour',
        serviceName: body.serviceInterest || body.serviceName || 'General Inquiry',
        notes: [address ? `Address: ${address}` : '', rawNotes].filter(Boolean).join(' | '),
        source: 'WEBSITE',
        status: 'NEW',
      },
    });
    const waMeta = await this.dispatchInquiryWhatsApp(tenantId, {
      inquiryNumber: inquiry.inquiryNumber,
      customerName: inquiry.customerName,
      customerPhone: inquiry.customerPhone,
      serviceName: inquiry.serviceName,
      address,
      notes: rawNotes,
    });
    return {
      success: true,
      message: 'Inquiry submitted successfully',
      data: { ...inquiry, ...waMeta },
      ...waMeta,
    };
  }

  @Public()
  @Post(['public/bookings', 'public/book', 'guest/book', 'guest/bookings'])
  async createBooking(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const appt = await this.service.createBooking(tenantId, body);
    return { success: true, message: 'Booking confirmed', data: appt };
  }

  // ── Live Parlour Queue & Track Booking ───────────────────────────────────
  @Public()
  @Get(['public/live-queue', 'parlour-queue', 'parlour-queue/live'])
  async getLiveQueue(@CurrentTenantId() tenantId: string, @Query('date') date?: string) {
    return { success: true, data: await this.service.getLiveQueue(tenantId, date) };
  }

  @Public()
  @Get(['public/track', 'public/appointments/track'])
  async trackAppointment(@CurrentTenantId() tenantId: string, @Query('q') q?: string) {
    return { success: true, data: await this.service.trackAppointment(tenantId, q || '') };
  }

  @Patch(['parlour-queue/:id/status', 'parlour-queue/:id'])
  async updateQueueStatus(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: { queueStatus?: string; status?: string; chairOrStation?: string; staffId?: string },
  ) {
    const updated = await this.prisma.appointment.update({
      where: { id },
      data: {
        ...(body.queueStatus ? { queueStatus: body.queueStatus } : {}),
        ...(body.status ? { status: body.status } : {}),
        ...(body.chairOrStation ? { chairOrStation: body.chairOrStation } : {}),
        ...(body.staffId ? { staffId: body.staffId } : {}),
        ...(body.queueStatus === 'IN_SERVICE' ? { actualStartTime: new Date() } : {}),
        ...(body.queueStatus === 'COMPLETED' ? { actualEndTime: new Date() } : {}),
      },
    });
    this.realtime.emitQueueUpdate(tenantId, { action: 'UPDATED', appointment: updated });
    return { success: true, data: updated };
  }

  @Public()
  @Get(['beauty-parlour/overview', 'platform/beauty-parlour/overview', 'kashi/beauty-parlour/overview'])
  async getBeautyParlourOverview(@CurrentTenantId() tenantId: string) {
    const [servicesCount, staffCount, branchesCount] = await Promise.all([
      this.prisma.service.count({ where: { tenantId, status: 'active' } }),
      this.prisma.staff.count({ where: { tenantId, status: 'active' } }),
      this.prisma.branch.count({ where: { tenantId, status: 'active' } }),
    ]);
    return {
      success: true,
      data: {
        name: 'Beauty Parlour & Salon Enterprise Cloud SaaS',
        version: '3.0.0-nest-pg',
        servicesCount,
        staffCount,
        branchesCount,
      },
    };
  }
}

