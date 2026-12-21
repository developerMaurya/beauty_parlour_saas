import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { AppCacheService } from '../../common/cache/cache.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class PublicGuestService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: AppCacheService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async getBusiness(tenantId: string) {
    const cacheKey = `public:business:${tenantId}`;
    const cached = await this.cache.get<Record<string, unknown>>(cacheKey);
    if (cached) return cached;

    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Business not found');

    const settings = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });
    const website = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const branches = await this.prisma.branch.findMany({ where: { tenantId, status: 'active' } });

    const result = {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      businessType: tenant.businessType,
      branding: tenant.branding,
      settings,
      website,
      branches: branches.map((b) => ({ ...b, _id: b.id })),
    };
    await this.cache.set(cacheKey, result, 120);
    return result;
  }

  async getWebsiteBundle(tenantId: string) {
    const cacheKey = `public:website:${tenantId}`;
    const cached = await this.cache.get<Record<string, unknown>>(cacheKey);
    if (cached) return cached;

    // Single relational Prisma query avoids both N+1 sequential latency AND connection pool exhaustion
    const t = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        websiteConfig: true,
        tenantSettings: true,
        branches: { where: { status: 'active' } },
        services: {
          where: { status: 'active' },
          include: { category: true, options: { orderBy: { createdAt: 'asc' } } },
          orderBy: { createdAt: 'desc' },
        },
        packages: {
          where: { status: 'active' },
          include: {
            services: {
              include: { service: { include: { category: true, options: true } } },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        offers: { where: { status: 'active' } },
        coupons: { where: { status: 'active' } },
        staff: {
          where: { status: 'active' },
          select: {
            id: true,
            name: true,
            photo: true,
            designation: true,
            department: true,
            skills: true,
            specializations: true,
            rating: true,
            businessVertical: true,
          },
        },
        courses: { where: { status: 'active' } },
      },
    });
    if (!t) throw new NotFoundException('Business not found');

    const webExtra = (t.websiteConfig?.extra || {}) as Record<string, any>;
    const otherCompanies = (Array.isArray(webExtra.otherCompanies) ? webExtra.otherCompanies : []).filter(
      (c: any) => c?.isActive !== false,
    );

    const bundle = {
      ...((t.websiteConfig as unknown as Record<string, unknown>) || {}),
      tenant: {
        id: t.id,
        name: t.name,
        slug: t.slug,
        businessType: t.businessType,
        branding: t.branding,
      },
      website: t.websiteConfig,
      settings: t.tenantSettings,
      otherCompanies,
      branches: t.branches.map((b) => ({ ...b, _id: b.id })),
      services: t.services.map((s) => ({
        ...s,
        _id: s.id,
        price: Number(s.price || 0),
        discountPrice: Number(s.discountPrice || 0),
        taxRate: Number(s.taxRate || 0),
        options: (s.options || []).map((o) => ({ ...o, price: Number(o.price || 0) })),
      })),
      packages: t.packages.map((p) => {
        const parsedOptions = (Array.isArray(p.options) ? p.options : [])
          .map((raw) => {
            if (typeof raw !== 'string') return raw;
            try {
              return JSON.parse(raw);
            } catch {
              return { name: raw, price: 0 };
            }
          })
          .filter((o: any) => o && (o.name || o.title));
        const includedServices = (p.services || [])
          .map((ps) => ps.service)
          .filter(Boolean)
          .map((srv: any) => ({
            ...srv,
            _id: srv.id,
            price: Number(srv.price || 0),
            discountPrice: Number(srv.discountPrice || 0),
            options: (srv.options || []).map((o: any) => ({ ...o, price: Number(o.price || 0) })),
          }));
        return {
          ...p,
          _id: p.id,
          price: Number(p.price || 0),
          originalPrice: Number(p.originalPrice || 0),
          discountPrice: Number((p as any).discountPrice || 0),
          features: Array.isArray(p.customText) ? p.customText : [],
          priceOptions: parsedOptions,
          serviceIds: (p.services || []).map((ps) => ps.serviceId).filter(Boolean),
          includedServices,
        };
      }),
      offers: (() => {
        const now = Date.now();
        const serviceMap = new Map(t.services.map((s) => [s.id, s]));
        return t.offers
          .filter((o) => !o.validUntil || new Date(o.validUntil).getTime() > now)
          .map((o) => this.serializePublicOffer(o, serviceMap));
      })(),
      coupons: t.coupons.map((c) => ({ ...c, _id: c.id })),
      staff: t.staff.map((st) => ({ ...st, _id: st.id })),
      courses: t.courses.map((c) => ({
        ...c,
        fee: Number(c.fee || 0),
        discount: Number(c.discount || 0),
        taxRate: Number(c.taxRate || 0),
      })),
    };
    await this.cache.set(cacheKey, bundle, 10);
    return bundle;
  }

  async getServices(tenantId: string, categoryId?: string) {
    const services = await this.prisma.service.findMany({
      where: { tenantId, status: 'active', ...(categoryId ? { categoryId } : {}) },
      include: { category: true, subcategory: true, options: true, addons: true },
      orderBy: { createdAt: 'desc' },
    });
    return services.map((s) => ({
      ...s,
      _id: s.id,
      price: Number(s.price || 0),
      discountPrice: Number(s.discountPrice || 0),
      taxRate: Number(s.taxRate || 0),
      options: (s.options || []).map((o) => ({ ...o, price: Number(o.price || 0) })),
    }));
  }

  async getPackages(tenantId: string) {
    const pkgs = await this.prisma.package.findMany({
      where: { tenantId, status: 'active' },
      include: { services: { include: { service: { include: { category: true, options: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    return pkgs.map((p) => ({
      ...p,
      _id: p.id,
      price: Number(p.price || 0),
      originalPrice: Number(p.originalPrice || 0),
      discountPrice: Number((p as any).discountPrice || 0),
      features: Array.isArray(p.customText) ? p.customText : [],
      priceOptions: (Array.isArray(p.options) ? p.options : []).map((raw) => {
        if (typeof raw !== 'string') return raw;
        try {
          return JSON.parse(raw);
        } catch {
          return { name: raw, price: 0 };
        }
      }),
      serviceIds: (p.services || []).map((ps) => ps.serviceId).filter(Boolean),
      includedServices: (p.services || [])
        .map((ps) => ps.service)
        .filter(Boolean)
        .map((srv: any) => ({
          ...srv,
          _id: srv.id,
          price: Number(srv.price || 0),
          discountPrice: Number(srv.discountPrice || 0),
        })),
    }));
  }

  private serializePublicOffer(o: any, serviceMap: Map<string, any>) {
    const serviceIds: string[] = Array.isArray(o.serviceIds) ? o.serviceIds.map(String).filter(Boolean) : [];
    const includedServices = serviceIds
      .map((sid) => serviceMap.get(sid))
      .filter(Boolean)
      .map((srv: any) => {
        const regularPrice = Number(srv.price || 0);
        const discPrice = Number(srv.discountPrice || 0);
        const effectivePrice =
          discPrice > 0 && (regularPrice <= 0 || discPrice < regularPrice) ? discPrice : regularPrice;
        return {
          id: srv.id,
          name: srv.name,
          imageUrl: srv.imageUrl || '',
          durationMinutes: Number(srv.durationMinutes || 45),
          categoryName: srv.category?.name || '',
          price: regularPrice,
          discountPrice: discPrice,
          effectivePrice,
        };
      });

    const computedTotal = includedServices.reduce((sum, s) => sum + s.effectivePrice, 0);
    const totalOriginalPrice = computedTotal > 0 ? computedTotal : Number(o.minimumAmount || 0);
    const discountType = String(o.discountType || 'optional');
    const discountValue = Number(o.discountValue || 0);

    let discountAmount = 0;
    let finalOfferPrice = totalOriginalPrice;
    if (discountType === 'fixed_price' && discountValue > 0) {
      finalOfferPrice = discountValue;
      discountAmount = totalOriginalPrice > 0 ? Math.max(0, totalOriginalPrice - finalOfferPrice) : 0;
    } else if (discountType === 'percentage' && discountValue > 0) {
      discountAmount = totalOriginalPrice > 0 ? Math.round((totalOriginalPrice * Math.min(100, discountValue)) / 100) : 0;
      finalOfferPrice = Math.max(0, totalOriginalPrice - discountAmount);
    } else if (discountType === 'flat' && discountValue > 0) {
      discountAmount = discountValue;
      finalOfferPrice = totalOriginalPrice > 0 ? Math.max(0, totalOriginalPrice - discountAmount) : 0;
    }

    const discountPercent =
      totalOriginalPrice > 0 && discountAmount > 0
        ? Math.min(99, Math.round((discountAmount / totalOriginalPrice) * 100))
        : discountType === 'percentage'
          ? Math.min(99, Math.round(discountValue))
          : 0;

    return {
      ...o,
      _id: o.id,
      discountValue,
      minimumAmount: totalOriginalPrice,
      maximumDiscount: Number(o.maximumDiscount || 0),
      includedServices,
      servicesCount: includedServices.length,
      totalOriginalPrice,
      discountAmount,
      finalOfferPrice,
      discountPercent,
    };
  }

  async getOffers(tenantId: string) {
    const now = Date.now();
    const [offers, coupons, services] = await Promise.all([
      this.prisma.offer.findMany({ where: { tenantId, status: 'active' } }),
      this.prisma.coupon.findMany({ where: { tenantId, status: 'active' } }),
      this.prisma.service.findMany({
        where: { tenantId, status: 'active' },
        include: { category: { select: { name: true } } },
      }),
    ]);
    const serviceMap = new Map(services.map((s) => [s.id, s]));
    return {
      offers: offers
        .filter((o) => !o.validUntil || new Date(o.validUntil).getTime() > now)
        .map((o) => this.serializePublicOffer(o, serviceMap)),
      coupons: coupons.map((c) => ({ ...c, _id: c.id })),
    };
  }

  async getStaff(tenantId: string) {
    const staff = await this.prisma.staff.findMany({
      where: { tenantId, status: 'active' },
      select: {
        id: true,
        name: true,
        photo: true,
        designation: true,
        department: true,
        skills: true,
        specializations: true,
        rating: true,
        businessVertical: true,
      },
    });
    return staff.map((s) => ({ ...s, _id: s.id }));
  }

  async getLiveQueue(tenantId: string, date?: string) {
    const today = date || new Date().toISOString().split('T')[0];
    const items = await this.prisma.appointment.findMany({
      where: {
        tenantId,
        date: today,
        status: { notIn: ['cancelled', 'no_show'] },
      },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        staff: { select: { id: true, name: true, designation: true } },
        branch: { select: { id: true, name: true } },
      },
      orderBy: [{ tokenNumber: 'asc' }, { scheduledStartTime: 'asc' }],
    });

    const formatted = items.map((a, idx) => ({
      ...a,
      _id: a.id,
      tokenNumber: a.tokenNumber ?? idx + 1,
      tokenDisplay: a.tokenDisplay || `T-${String(idx + 1).padStart(2, '0')}`,
      services: a.servicesJson,
    }));

    return {
      date: today,
      waitingCount: formatted.filter((a) => a.queueStatus === 'WAITING').length,
      inServiceCount: formatted.filter((a) => a.queueStatus === 'IN_SERVICE' || a.status === 'working').length,
      completedCount: formatted.filter((a) => a.queueStatus === 'COMPLETED' || a.status === 'completed').length,
      queue: formatted,
    };
  }

  async trackAppointment(tenantId: string, query: string) {
    const q = String(query || '').trim();
    if (!q) return { matches: [], currentServing: null, waitingCount: 0 };

    const today = new Date().toISOString().split('T')[0];
    const [matches, todayQueue] = await Promise.all([
      this.prisma.appointment.findMany({
        where: {
          tenantId,
          OR: [
            { tokenDisplay: { contains: q, mode: 'insensitive' } },
            { appointmentNumber: { contains: q, mode: 'insensitive' } },
            { customer: { phone: { contains: q } } },
            { customer: { name: { contains: q, mode: 'insensitive' } } },
          ],
        },
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          staff: { select: { id: true, name: true, designation: true } },
          branch: { select: { id: true, name: true } },
        },
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        take: 15,
      }),
      this.prisma.appointment.findMany({
        where: { tenantId, date: today, status: { notIn: ['cancelled', 'no_show'] } },
        orderBy: [{ tokenNumber: 'asc' }, { scheduledStartTime: 'asc' }],
      }),
    ]);

    const currentServing =
      todayQueue.find((a) => a.queueStatus === 'IN_SERVICE' || a.status === 'working') ||
      todayQueue.find((a) => a.queueStatus === 'CALLED') ||
      null;
    const waitingCount = todayQueue.filter((a) => a.queueStatus === 'WAITING').length;

    return {
      matches: matches.map((m) => ({
        ...m,
        _id: m.id,
        waitingAhead:
          m.date === today && m.queueStatus === 'WAITING'
            ? todayQueue.filter((x) => x.queueStatus === 'WAITING' && (x.tokenNumber || 999) < (m.tokenNumber || 999)).length
            : 0,
      })),
      currentServing: currentServing ? currentServing.tokenDisplay || `T-${currentServing.tokenNumber}` : null,
      waitingCount,
    };
  }

  async createBooking(tenantId: string, body: Record<string, any>) {
    const branch = body.branchId
      ? await this.prisma.branch.findUnique({ where: { id: body.branchId } })
      : await this.prisma.branch.findFirst({ where: { tenantId, isDefault: true } }) ||
        await this.prisma.branch.findFirst({ where: { tenantId } });

    if (!branch) throw new NotFoundException('No active branch available');

    const phone = String(body.customerPhone || body.phone || '9999999999').trim();
    const name = String(body.customerName || body.name || 'Guest Client').trim();
    const email = String(body.customerEmail || body.email || '').trim().toLowerCase();

    return this.prisma.$transaction(async (tx) => {
      let customer = await tx.customer.findFirst({
        where: { tenantId, phone },
      });

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            tenantId,
            customerId: crypto.randomUUID(),
            customerNumber: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
            name,
            phone,
            email,
            preferredBranch: branch.id,
            status: 'ACTIVE',
          },
        });
      }

      const date = body.date || new Date().toISOString().split('T')[0];
      const existingCount = await tx.appointment.count({ where: { tenantId, date } });
      const tokenNumber = existingCount + 1;

      const appt = await tx.appointment.create({
        data: {
          tenantId,
          appointmentNumber: `APT-${Date.now().toString().slice(-6)}`,
          customerId: customer.id,
          branchId: branch.id,
          staffId: body.staffId || null,
          serviceMode: body.serviceMode || 'IN_STORE',
          servicesJson: body.services || (body.serviceName ? [{ name: body.serviceName, price: Number(body.price || 0) }] : []),
          packagesJson: body.packages || [],
          date,
          scheduledStartTime: body.scheduledStartTime || body.time || '11:00',
          scheduledEndTime: body.scheduledEndTime || '12:00',
          durationMinutes: Number(body.durationMinutes || 60),
          tokenNumber,
          tokenDisplay: `T-${String(tokenNumber).padStart(2, '0')}`,
          chairOrStation: body.chairOrStation || 'Station 1',
          queueStatus: 'WAITING',
          status: 'confirmed',
          totalAmount: Number(body.totalAmount || body.price || 0),
          customerAddress: body.address || {},
          notes: body.notes || '',
        },
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          staff: { select: { id: true, name: true } },
        },
      });

      this.realtime.emitQueueUpdate(tenantId, { action: 'CREATED', appointment: appt });
      return { ...appt, _id: appt.id };
    });
  }
}

