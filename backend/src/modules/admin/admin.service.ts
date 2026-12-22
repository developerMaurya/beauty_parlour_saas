import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AppCacheService } from '../../common/cache/cache.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: AppCacheService,
  ) {}

  private async invalidatePublicCache(tenantId: string) {
    await Promise.all([
      this.cache.del(`public:website:${tenantId}`),
      this.cache.del(`public:business:${tenantId}`),
    ]);
  }

  private async resolveDefaultBranchId(tenantId: string): Promise<string> {
    let branch = await this.prisma.branch.findFirst({ where: { tenantId }, orderBy: { createdAt: 'asc' } });
    if (!branch) {
      branch = await this.prisma.branch.create({
        data: {
          tenantId,
          name: 'Kashi Main Branch',
          code: 'MAIN-01',
          address: 'Nai Bazzar, Sarnath, Varanasi',
          phone: '7651972973',
          status: 'active',
        },
      });
    }
    return branch.id;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. MASTER & PARLOUR DASHBOARDS
  // ═══════════════════════════════════════════════════════════════════════════
  async getMasterOverview(tenantId: string) {
    const parlour = await this.getParlourDashboard(tenantId);
    return {
      stats: parlour.stats,
      recentBills: parlour.recentBills,
      recentInquiries: parlour.recentInquiries,
      lowStockProducts: parlour.lowStockProducts,
      expiringOffers: parlour.expiringOffers,
    };
  }

  async getParlourDashboard(tenantId: string) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      categoriesCount,
      services,
      packages,
      offers,
      products,
      customersCount,
      billAgg,
      todayBillAgg,
      recentBills,
      inquiriesCount,
      openInquiriesCount,
      recentInquiries,
      accAgg,
      purchasesCount,
      pendingPurchasesCount,
      inMaintenanceCount,
    ] = await Promise.all([
      this.prisma.serviceCategory.count({ where: { tenantId } }),
      this.prisma.service.findMany({ where: { tenantId }, select: { id: true, status: true } }),
      this.prisma.package.findMany({ where: { tenantId }, select: { id: true, status: true } }),
      this.prisma.offer.findMany({
        where: { tenantId },
        select: { id: true, name: true, serviceName: true, discountType: true, discountValue: true, validFrom: true, validUntil: true, status: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.findMany({
        where: { tenantId },
        select: { id: true, name: true, stockQuantity: true, minStockAlert: true, sellingPrice: true },
        orderBy: { stockQuantity: 'asc' },
      }),
      this.prisma.customer.count({ where: { tenantId } }),
      this.prisma.bill.aggregate({
        where: { tenantId },
        _sum: { grandTotal: true, paidAmount: true, balanceAmount: true },
        _count: true,
      }),
      this.prisma.bill.aggregate({
        where: { tenantId, createdAt: { gte: todayStart } },
        _sum: { paidAmount: true },
        _count: true,
      }),
      this.prisma.bill.findMany({
        where: { tenantId },
        take: 8,
        select: {
          id: true,
          billNumber: true,
          billType: true,
          customerName: true,
          customerPhone: true,
          grandTotal: true,
          paidAmount: true,
          balanceAmount: true,
          paymentStatus: true,
          paymentMethod: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.inquiry.count({ where: { tenantId } }),
      this.prisma.inquiry.count({ where: { tenantId, status: { notIn: ['CONVERTED', 'CLOSED'] } } }),
      this.prisma.inquiry.findMany({
        where: { tenantId },
        take: 8,
        select: { id: true, inquiryNumber: true, customerName: true, customerPhone: true, serviceName: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.parlourAccessory.aggregate({
        where: { tenantId },
        _sum: { totalCost: true },
        _count: true,
      }),
      this.prisma.parlourPurchase.count({ where: { tenantId } }),
      this.prisma.parlourPurchase.count({ where: { tenantId, status: { in: ['PENDING', 'APPROVED'] } } }),
      this.prisma.parlourPurchase.count({
        where: { tenantId, OR: [{ requestType: 'MAINTENANCE' }, { status: 'IN_MAINTENANCE' }] },
      }),
    ]);

    const normalizedOffers = offers.map((o) => this.serializeOffer(o));
    const activeOffers = normalizedOffers.filter((o) => o.effectiveStatus === 'active');
    const expiredOffers = normalizedOffers.filter((o) => o.effectiveStatus === 'expired');

    const lowStockProducts = products
      .filter((p) => Number(p.stockQuantity || 0) <= Number(p.minStockAlert || 5))
      .slice(0, 8)
      .map((p) => ({
        ...p,
        sellingPrice: Number(p.sellingPrice || 0),
      }));

    return {
      stats: {
        categoriesCount,
        servicesCount: services.length,
        activeServicesCount: services.filter((s) => s.status === 'active').length,
        packagesCount: packages.length,
        activePackagesCount: packages.filter((p) => p.status === 'active').length,
        offersCount: offers.length,
        activeOffersCount: activeOffers.length,
        expiredOffersCount: expiredOffers.length,
        productsCount: products.length,
        lowStockCount: lowStockProducts.length,
        customersCount,
        billsCount: billAgg._count || 0,
        todayBillsCount: todayBillAgg._count || 0,
        todayRevenue: Number(todayBillAgg._sum.paidAmount || 0),
        totalBilled: Number(billAgg._sum.grandTotal || 0),
        totalCollected: Number(billAgg._sum.paidAmount || 0),
        totalBalanceDue: Number(billAgg._sum.balanceAmount || 0),
        inquiriesCount,
        openInquiriesCount,
        accessoriesCount: accAgg._count || 0,
        accessoriesTotalSpend: Number(accAgg._sum.totalCost || 0),
        purchasesCount,
        pendingPurchasesCount,
        inMaintenanceCount,
      },
      lowStockProducts,
      expiringOffers: activeOffers.slice(0, 5),
      recentBills: recentBills.map((b) => this.serializeBill(b)),
      recentInquiries,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. PARLOUR SERVICES CRUD (Image, Features, Optional Price, Price Options)
  // ═══════════════════════════════════════════════════════════════════════════
  async listServiceCategories(tenantId: string) {
    const rows = await this.prisma.serviceCategory.findMany({
      where: { tenantId },
      include: { _count: { select: { services: true } } },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return rows.map((c) => ({
      ...c,
      _id: c.id,
      servicesCount: c._count?.services || 0,
    }));
  }

  async createServiceCategory(tenantId: string, body: Record<string, any>) {
    const name = String(body.name || '').trim();
    if (!name) throw new BadRequestException('Category name is required');
    const baseSlug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `cat-${Date.now()}`;
    const existingSlug = await this.prisma.serviceCategory.findFirst({
      where: { tenantId, slug: baseSlug },
      select: { id: true },
    });
    const slug = existingSlug ? `${baseSlug}-${Math.random().toString(36).slice(2, 6)}` : baseSlug;

    const created = await this.prisma.serviceCategory.create({
      data: {
        tenantId,
        name,
        slug,
        icon: String(body.icon || 'Sparkles').trim() || 'Sparkles',
        description: String(body.description || ''),
        sortOrder: Math.max(0, Number(body.sortOrder || 0)),
        status: String(body.status || 'active').toLowerCase(),
      },
      include: { _count: { select: { services: true } } },
    });
    await this.invalidatePublicCache(tenantId);
    return { ...created, _id: created.id, servicesCount: created._count?.services || 0 };
  }

  async updateServiceCategory(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.serviceCategory.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Category not found');

    const updated = await this.prisma.serviceCategory.update({
      where: { id: existing.id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.icon !== undefined ? { icon: String(body.icon || 'Sparkles').trim() } : {}),
        ...(body.description !== undefined ? { description: String(body.description || '') } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Math.max(0, Number(body.sortOrder || 0)) } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toLowerCase() } : {}),
      },
      include: { _count: { select: { services: true } } },
    });
    await this.invalidatePublicCache(tenantId);
    return { ...updated, _id: updated.id, servicesCount: updated._count?.services || 0 };
  }

  async deleteServiceCategory(tenantId: string, id: string) {
    const existing = await this.prisma.serviceCategory.findFirst({
      where: { id, tenantId },
      include: { _count: { select: { services: true } } },
    });
    if (!existing) throw new NotFoundException('Category not found');
    if ((existing._count?.services || 0) > 0) {
      throw new BadRequestException(
        `Reassign or delete the ${existing._count.services} service(s) in "${existing.name}" first.`,
      );
    }
    await this.prisma.serviceCategory.delete({ where: { id: existing.id } });
    await this.invalidatePublicCache(tenantId);
    return { deleted: true };
  }

  private async resolveCategoryId(tenantId: string, categoryId?: string, categoryName?: string): Promise<string> {
    if (categoryId) {
      const existing = await this.prisma.serviceCategory.findFirst({ where: { id: categoryId, tenantId } });
      if (existing) return existing.id;
    }
    const cleanName = String(categoryName || 'Beauty Services').trim();
    let byName = await this.prisma.serviceCategory.findFirst({
      where: { tenantId, name: { equals: cleanName, mode: 'insensitive' } },
    });
    if (!byName) {
      const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat-${Date.now()}`;
      byName = await this.prisma.serviceCategory.create({
        data: { tenantId, name: cleanName, slug, status: 'active' },
      });
    }
    return byName.id;
  }

  async listServices(tenantId: string) {
    const rows = await this.prisma.service.findMany({
      where: { tenantId },
      include: { category: true, options: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((s) => ({
      ...s,
      _id: s.id,
      price: Number(s.price || 0),
      discountPrice: Number(s.discountPrice || 0),
      taxRate: Number(s.taxRate || 0),
      subserviceIds: Array.isArray(s.subserviceIds) ? s.subserviceIds : [],
      options: (s.options || []).map((opt) => ({
        ...opt,
        price: Number(opt.price || 0),
      })),
    }));
  }

  async createService(tenantId: string, body: Record<string, any>) {
    const name = String(body.name || '').trim();
    if (!name) throw new BadRequestException('Service name is required');
    const categoryId = await this.resolveCategoryId(tenantId, body.categoryId, body.categoryName);
    const price = Number(body.price || 0);
    const discountPrice = Number(body.discountPrice || 0);
    const options: any[] = Array.isArray(body.options) ? body.options : [];
    const features: string[] = Array.isArray(body.features)
      ? body.features.map((f: any) => String(f).trim()).filter(Boolean)
      : [];
    const subserviceIds: string[] = Array.isArray(body.subserviceIds)
      ? body.subserviceIds.map((id: any) => String(id).trim()).filter(Boolean)
      : [];

    const created = await this.prisma.$transaction(async (tx) => {
      const srv = await tx.service.create({
        data: {
          tenantId,
          categoryId,
          name,
          description: String(body.description || ''),
          durationMinutes: Math.max(5, Number(body.durationMinutes || 45)),
          price: Number.isFinite(price) && price > 0 ? price : 0,
          discountPrice: Number.isFinite(discountPrice) && discountPrice > 0 ? discountPrice : 0,
          features,
          subserviceIds,
          productsUsed: String(body.productsUsed || ''),
          imageUrl: String(body.imageUrl || ''),
          homeServiceAllowed: Boolean(body.homeServiceAllowed),
          status: String(body.status || 'active').toLowerCase(),
        },
      });

      const validOptions = options.filter((o) => o && String(o.name || '').trim());
      if (validOptions.length > 0) {
        await tx.serviceOption.createMany({
          data: validOptions.map((o) => ({
            tenantId,
            serviceId: srv.id,
            name: String(o.name).trim(),
            price: Math.max(0, Number(o.price || 0)),
            durationMinutes: Math.max(0, Number(o.durationMinutes || 0)),
            description: String(o.description || ''),
          })),
        });
      }

      return tx.service.findUnique({
        where: { id: srv.id },
        include: { category: true, options: true },
      });
    });

    await this.invalidatePublicCache(tenantId);
    return {
      ...created,
      price: Number(created?.price || 0),
      discountPrice: Number(created?.discountPrice || 0),
      options: (created?.options || []).map((o) => ({ ...o, price: Number(o.price || 0) })),
    };
  }

  async updateService(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.service.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Service not found');

    const categoryId =
      body.categoryId || body.categoryName
        ? await this.resolveCategoryId(tenantId, body.categoryId, body.categoryName)
        : undefined;

    const options: any[] | null = Array.isArray(body.options) ? body.options : null;

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.service.update({
        where: { id: existing.id },
        data: {
          ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
          ...(categoryId ? { categoryId } : {}),
          ...(body.description !== undefined ? { description: String(body.description || '') } : {}),
          ...(body.durationMinutes !== undefined ? { durationMinutes: Math.max(5, Number(body.durationMinutes || 45)) } : {}),
          ...(body.price !== undefined ? { price: Math.max(0, Number(body.price || 0)) } : {}),
          ...(body.discountPrice !== undefined ? { discountPrice: Math.max(0, Number(body.discountPrice || 0)) } : {}),
          ...(Array.isArray(body.features)
            ? { features: body.features.map((f: any) => String(f).trim()).filter(Boolean) }
            : {}),
          ...(Array.isArray(body.subserviceIds)
            ? { subserviceIds: body.subserviceIds.map((sid: any) => String(sid).trim()).filter(Boolean) }
            : {}),
          ...(body.productsUsed !== undefined ? { productsUsed: String(body.productsUsed || '') } : {}),
          ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl || '') } : {}),
          ...(body.homeServiceAllowed !== undefined ? { homeServiceAllowed: Boolean(body.homeServiceAllowed) } : {}),
          ...(body.status !== undefined ? { status: String(body.status).toLowerCase() } : {}),
        },
      });

      if (options !== null) {
        await tx.serviceOption.deleteMany({ where: { serviceId: existing.id } });
        const validOptions = options.filter((o) => o && String(o.name || '').trim());
        if (validOptions.length > 0) {
          await tx.serviceOption.createMany({
            data: validOptions.map((o) => ({
              tenantId,
              serviceId: existing.id,
              name: String(o.name).trim(),
              price: Math.max(0, Number(o.price || 0)),
              durationMinutes: Math.max(0, Number(o.durationMinutes || 0)),
              description: String(o.description || ''),
            })),
          });
        }
      }

      return tx.service.findUnique({
        where: { id: existing.id },
        include: { category: true, options: true },
      });
    });

    await this.invalidatePublicCache(tenantId);
    return {
      ...updated,
      price: Number(updated?.price || 0),
      discountPrice: Number(updated?.discountPrice || 0),
      options: (updated?.options || []).map((o) => ({ ...o, price: Number(o.price || 0) })),
    };
  }

  async deleteService(tenantId: string, id: string) {
    const existing = await this.prisma.service.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Service not found');
    await this.prisma.service.delete({ where: { id: existing.id } });
    await this.invalidatePublicCache(tenantId);
    return { deleted: true };
  }

  // ── 2b. PARLOUR PACKAGES / PLANS CRUD (Bundled Multi-Services + Options + Features) ─
  private serializePackage(p: any) {
    const priceOptions = (Array.isArray(p.options) ? p.options : [])
      .map((raw: any) => {
        if (typeof raw !== 'string') return raw;
        try {
          return JSON.parse(raw);
        } catch {
          return { name: raw, price: 0, durationMinutes: 0 };
        }
      })
      .filter((o: any) => o && String(o.name || '').trim())
      .map((o: any) => ({
        name: String(o.name || '').trim(),
        price: Math.max(0, Number(o.price || 0)),
        durationMinutes: Math.max(0, Number(o.durationMinutes || 0)),
      }));

    const includedServices = (p.services || [])
      .map((ps: any) => ps.service)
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
      discountPrice: Number(p.discountPrice || 0),
      features: Array.isArray(p.customText) ? p.customText : [],
      priceOptions,
      serviceIds: (p.services || []).map((ps: any) => ps.serviceId).filter(Boolean),
      includedServices,
    };
  }

  private encodePackageOptions(optionsInput: any): string[] {
    if (!Array.isArray(optionsInput)) return [];
    return optionsInput
      .filter((o) => o && String(o.name || '').trim())
      .map((o) =>
        JSON.stringify({
          name: String(o.name).trim(),
          price: Math.max(0, Number(o.price || 0)),
          durationMinutes: Math.max(0, Number(o.durationMinutes || 0)),
        }),
      );
  }

  async listPackages(tenantId: string) {
    const rows = await this.prisma.package.findMany({
      where: { tenantId },
      include: {
        services: {
          include: {
            service: {
              include: { category: true, options: { orderBy: { createdAt: 'asc' } } },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((p) => this.serializePackage(p));
  }

  async createPackage(tenantId: string, body: Record<string, any>) {
    const name = String(body.name || '').trim();
    if (!name) throw new BadRequestException('Package name is required');
    const price = Math.max(0, Number(body.price || 0));
    const discountPrice = Math.max(0, Number(body.discountPrice || 0));
    const originalPrice = Math.max(0, Number(body.originalPrice || 0));
    const features: string[] = Array.isArray(body.features)
      ? body.features.map((f: any) => String(f).trim()).filter(Boolean)
      : [];
    const options = this.encodePackageOptions(body.priceOptions || body.options);
    const serviceIds: string[] = Array.isArray(body.serviceIds)
      ? Array.from(new Set(body.serviceIds.map((id: any) => String(id).trim()).filter(Boolean)))
      : [];

    const matchedServices =
      serviceIds.length > 0
        ? await this.prisma.service.findMany({
            where: { tenantId, id: { in: serviceIds } },
            select: { id: true, name: true },
          })
        : [];

    const created = await this.prisma.$transaction(async (tx) => {
      const pkg = await tx.package.create({
        data: {
          tenantId,
          name,
          description: String(body.description || ''),
          imageUrl: String(body.imageUrl || ''),
          price,
          originalPrice,
          discountPrice,
          durationMinutes: Math.max(10, Number(body.durationMinutes || 120)),
          validityDays: Math.max(1, Number(body.validityDays || 90)),
          options,
          customText: features,
          homeServiceAllowed: Boolean(body.homeServiceAllowed),
          status: String(body.status || 'active').toLowerCase(),
        },
      });

      if (matchedServices.length > 0) {
        await tx.packageService.createMany({
          data: matchedServices.map((srv) => ({
            packageId: pkg.id,
            serviceId: srv.id,
            name: srv.name,
            quantity: 1,
          })),
        });
      }

      return tx.package.findUnique({
        where: { id: pkg.id },
        include: {
          services: {
            include: {
              service: { include: { category: true, options: { orderBy: { createdAt: 'asc' } } } },
            },
          },
        },
      });
    });

    await this.invalidatePublicCache(tenantId);
    return this.serializePackage(created);
  }

  async updatePackage(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.package.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Package not found');

    const serviceIds: string[] | null = Array.isArray(body.serviceIds)
      ? Array.from(new Set(body.serviceIds.map((sid: any) => String(sid).trim()).filter(Boolean)))
      : null;

    const matchedServices =
      serviceIds !== null && serviceIds.length > 0
        ? await this.prisma.service.findMany({
            where: { tenantId, id: { in: serviceIds } },
            select: { id: true, name: true },
          })
        : [];

    const optionsInput = body.priceOptions !== undefined ? body.priceOptions : body.options;
    const encodedOptions = optionsInput !== undefined ? this.encodePackageOptions(optionsInput) : null;

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.package.update({
        where: { id: existing.id },
        data: {
          ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
          ...(body.description !== undefined ? { description: String(body.description || '') } : {}),
          ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl || '') } : {}),
          ...(body.price !== undefined ? { price: Math.max(0, Number(body.price || 0)) } : {}),
          ...(body.originalPrice !== undefined ? { originalPrice: Math.max(0, Number(body.originalPrice || 0)) } : {}),
          ...(body.discountPrice !== undefined ? { discountPrice: Math.max(0, Number(body.discountPrice || 0)) } : {}),
          ...(body.durationMinutes !== undefined
            ? { durationMinutes: Math.max(10, Number(body.durationMinutes || 120)) }
            : {}),
          ...(body.validityDays !== undefined ? { validityDays: Math.max(1, Number(body.validityDays || 90)) } : {}),
          ...(Array.isArray(body.features)
            ? { customText: body.features.map((f: any) => String(f).trim()).filter(Boolean) }
            : {}),
          ...(encodedOptions !== null ? { options: encodedOptions } : {}),
          ...(body.homeServiceAllowed !== undefined ? { homeServiceAllowed: Boolean(body.homeServiceAllowed) } : {}),
          ...(body.status !== undefined ? { status: String(body.status).toLowerCase() } : {}),
        },
      });

      if (serviceIds !== null) {
        await tx.packageService.deleteMany({ where: { packageId: existing.id } });
        if (matchedServices.length > 0) {
          await tx.packageService.createMany({
            data: matchedServices.map((srv) => ({
              packageId: existing.id,
              serviceId: srv.id,
              name: srv.name,
              quantity: 1,
            })),
          });
        }
      }

      return tx.package.findUnique({
        where: { id: existing.id },
        include: {
          services: {
            include: {
              service: { include: { category: true, options: { orderBy: { createdAt: 'asc' } } } },
            },
          },
        },
      });
    });

    await this.invalidatePublicCache(tenantId);
    return this.serializePackage(updated);
  }

  async deletePackage(tenantId: string, id: string) {
    const existing = await this.prisma.package.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Package not found');
    await this.prisma.$transaction(async (tx) => {
      await tx.packagePurchase.deleteMany({ where: { packageId: existing.id } });
      await tx.packageService.deleteMany({ where: { packageId: existing.id } });
      await tx.package.delete({ where: { id: existing.id } });
    });
    await this.invalidatePublicCache(tenantId);
    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. PARLOUR OFFERS CRUD (No Coupons • Validity From–To Date • Auto-Close)
  // ═══════════════════════════════════════════════════════════════════════════
  private parseOfferDate(val: any, endOfDay = false): Date | null {
    if (!val) return null;
    const raw = String(val).trim();
    if (!raw) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      return new Date(`${raw}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`);
    }
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  private async getOfferServicesMap(tenantId: string) {
    const rows = await this.prisma.service.findMany({
      where: { tenantId },
      include: { category: { select: { name: true } } },
    });
    return new Map(rows.map((s) => [s.id, s]));
  }

  private serializeOffer(o: any, servicesMap?: Map<string, any>) {
    const now = Date.now();
    const validUntilMs = o.validUntil ? new Date(o.validUntil).getTime() : null;
    const validFromMs = o.validFrom ? new Date(o.validFrom).getTime() : null;
    const isExpired = Boolean(validUntilMs && validUntilMs <= now);
    const isScheduled = Boolean(validFromMs && validFromMs > now);
    const rawStatus = isExpired && String(o.status || '').toLowerCase() === 'active'
      ? 'inactive'
      : String(o.status || 'active').toLowerCase();
    const effectiveStatus = isExpired
      ? 'expired'
      : rawStatus === 'inactive'
        ? 'inactive'
        : isScheduled
          ? 'scheduled'
          : 'active';

    const serviceIds: string[] = Array.isArray(o.serviceIds) ? o.serviceIds.map(String).filter(Boolean) : [];
    const includedServices = serviceIds
      .map((sid) => servicesMap?.get(sid))
      .filter(Boolean)
      .map((srv: any) => {
        const regularPrice = Number(srv.price || 0);
        const discPrice = Number(srv.discountPrice || 0);
        const effectivePrice =
          discPrice > 0 && (regularPrice <= 0 || discPrice < regularPrice)
            ? discPrice
            : regularPrice;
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

    const computedServicesTotal = includedServices.reduce((sum, s) => sum + s.effectivePrice, 0);
    const storedMin = Number(o.minimumAmount || 0);
    const totalOriginalPrice = computedServicesTotal > 0 ? computedServicesTotal : storedMin;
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
      status: rawStatus,
      discountValue,
      minimumAmount: totalOriginalPrice,
      maximumDiscount: Number(o.maximumDiscount || 0),
      includedServices,
      servicesCount: includedServices.length,
      totalOriginalPrice,
      discountAmount,
      finalOfferPrice,
      discountPercent,
      isExpired,
      isScheduled,
      effectiveStatus,
    };
  }

  async listOffers(tenantId: string) {
    const [rows, servicesMap] = await Promise.all([
      this.prisma.offer.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
      }),
      this.getOfferServicesMap(tenantId),
    ]);

    const now = Date.now();
    const expiredActiveIds = rows
      .filter((o) => String(o.status || '').toLowerCase() === 'active' && o.validUntil && new Date(o.validUntil).getTime() <= now)
      .map((o) => o.id);

    if (expiredActiveIds.length > 0) {
      await this.prisma.offer.updateMany({
        where: { id: { in: expiredActiveIds }, tenantId },
        data: { status: 'inactive' },
      });
      await this.invalidatePublicCache(tenantId);
    }

    return rows.map((o) => this.serializeOffer(o, servicesMap));
  }

  async createOffer(tenantId: string, body: Record<string, any>) {
    const name = String(body.name || '').trim();
    if (!name) throw new BadRequestException('Offer title is required');

    const serviceIds: string[] = Array.isArray(body.serviceIds)
      ? Array.from(new Set(body.serviceIds.map((x: any) => String(x)).filter(Boolean)))
      : body.serviceId
        ? [String(body.serviceId)]
        : [];

    const servicesMap = await this.getOfferServicesMap(tenantId);
    let serviceName = String(body.serviceName || '').trim();
    if (serviceIds.length > 0) {
      const names = serviceIds.map((sid) => servicesMap.get(sid)?.name).filter(Boolean);
      if (!serviceName || names.length > 0) {
        serviceName = serviceName || names.join(', ');
      }
    }

    const offer = await this.prisma.offer.create({
      data: {
        tenantId,
        name,
        serviceName: serviceName || 'All Parlour Services',
        description: String(body.description || ''),
        discountType: String(body.discountType || 'optional'), // percentage | flat | fixed_price | optional
        discountValue: Math.max(0, Number(body.discountValue || 0)),
        minimumAmount: Math.max(0, Number(body.minimumAmount || 0)),
        maximumDiscount: Math.max(0, Number(body.maximumDiscount || 0)),
        serviceIds,
        validFrom: this.parseOfferDate(body.validFrom, false) || new Date(),
        validUntil: this.parseOfferDate(body.validUntil, true),
        customerType: String(body.customerType || 'PARLOUR'),
        status: String(body.status || 'active').toLowerCase(),
      },
    });
    await this.invalidatePublicCache(tenantId);
    return this.serializeOffer(offer, servicesMap);
  }

  async updateOffer(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.offer.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Offer not found');

    const serviceIds = Array.isArray(body.serviceIds)
      ? Array.from(new Set(body.serviceIds.map((x: any) => String(x)).filter(Boolean)))
      : undefined;

    const servicesMap = await this.getOfferServicesMap(tenantId);
    let serviceName = body.serviceName !== undefined ? String(body.serviceName).trim() : undefined;
    if ((serviceName === undefined || serviceName === '') && serviceIds && serviceIds.length > 0) {
      serviceName = serviceIds.map((sid) => servicesMap.get(sid)?.name).filter(Boolean).join(', ');
    }

    const updated = await this.prisma.offer.update({
      where: { id: existing.id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(serviceName !== undefined ? { serviceName: serviceName || 'All Parlour Services' } : {}),
        ...(body.description !== undefined ? { description: String(body.description || '') } : {}),
        ...(body.discountType !== undefined ? { discountType: String(body.discountType) } : {}),
        ...(body.discountValue !== undefined ? { discountValue: Math.max(0, Number(body.discountValue || 0)) } : {}),
        ...(body.minimumAmount !== undefined ? { minimumAmount: Math.max(0, Number(body.minimumAmount || 0)) } : {}),
        ...(serviceIds !== undefined ? { serviceIds } : {}),
        ...(body.validFrom !== undefined ? { validFrom: this.parseOfferDate(body.validFrom, false) || new Date() } : {}),
        ...(body.validUntil !== undefined ? { validUntil: this.parseOfferDate(body.validUntil, true) } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toLowerCase() } : {}),
      },
    });
    await this.invalidatePublicCache(tenantId);
    return this.serializeOffer(updated, servicesMap);
  }

  async deleteOffer(tenantId: string, id: string) {
    const existing = await this.prisma.offer.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Offer not found');
    await this.prisma.offer.delete({ where: { id: existing.id } });
    await this.invalidatePublicCache(tenantId);
    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. PARLOUR PRODUCTS CRUD
  // ═══════════════════════════════════════════════════════════════════════════
  async listProducts(tenantId: string) {
    const rows = await this.prisma.product.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((p) => ({
      ...p,
      _id: p.id,
      costPrice: Number(p.costPrice || 0),
      sellingPrice: Number(p.sellingPrice || 0),
    }));
  }

  async createProduct(tenantId: string, body: Record<string, any>) {
    const name = String(body.name || '').trim();
    if (!name) throw new BadRequestException('Product name is required');
    const created = await this.prisma.product.create({
      data: {
        tenantId,
        name,
        sku: String(body.sku || `SKU-${Date.now().toString().slice(-5)}`),
        category: String(body.category || 'Beauty Products'),
        brand: String(body.brand || ''),
        description: String(body.description || ''),
        costPrice: Math.max(0, Number(body.costPrice || 0)),
        sellingPrice: Math.max(0, Number(body.sellingPrice || 0)),
        stockQuantity: Math.max(0, Number(body.stockQuantity || 0)),
        minStockAlert: Math.max(1, Number(body.minStockAlert || 5)),
        unit: String(body.unit || 'pcs'),
        imageUrl: String(body.imageUrl || ''),
        status: String(body.status || 'active').toLowerCase(),
      },
    });
    return { ...created, costPrice: Number(created.costPrice), sellingPrice: Number(created.sellingPrice) };
  }

  async updateProduct(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Product not found');
    const updated = await this.prisma.product.update({
      where: { id: existing.id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.sku !== undefined ? { sku: String(body.sku) } : {}),
        ...(body.category !== undefined ? { category: String(body.category) } : {}),
        ...(body.brand !== undefined ? { brand: String(body.brand) } : {}),
        ...(body.description !== undefined ? { description: String(body.description) } : {}),
        ...(body.costPrice !== undefined ? { costPrice: Math.max(0, Number(body.costPrice || 0)) } : {}),
        ...(body.sellingPrice !== undefined ? { sellingPrice: Math.max(0, Number(body.sellingPrice || 0)) } : {}),
        ...(body.stockQuantity !== undefined ? { stockQuantity: Math.max(0, Number(body.stockQuantity || 0)) } : {}),
        ...(body.minStockAlert !== undefined ? { minStockAlert: Math.max(1, Number(body.minStockAlert || 5)) } : {}),
        ...(body.unit !== undefined ? { unit: String(body.unit) } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toLowerCase() } : {}),
      },
    });
    return { ...updated, costPrice: Number(updated.costPrice), sellingPrice: Number(updated.sellingPrice) };
  }

  async deleteProduct(tenantId: string, id: string) {
    const existing = await this.prisma.product.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Product not found');
    await this.prisma.product.delete({ where: { id: existing.id } });
    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. PARLOUR CUSTOMERS CRM CRUD (Lean Select — No Secret/Bloated Fields)
  // ═══════════════════════════════════════════════════════════════════════════
  private readonly customerPublicSelect = {
    id: true,
    customerId: true,
    name: true,
    phone: true,
    email: true,
    address: true,
    notes: true,
    dateOfBirth: true,
    totalVisits: true,
    totalSpend: true,
    status: true,
    createdAt: true,
  } as const;

  private formatAddress(addr: any): string {
    if (!addr) return '';
    if (typeof addr === 'string') return addr;
    if (typeof addr === 'object') {
      return Object.values(addr)
        .filter((v) => typeof v === 'string' && v.trim())
        .join(', ');
    }
    return '';
  }

  async listCustomers(tenantId: string) {
    const rows = await this.prisma.customer.findMany({
      where: { tenantId },
      select: { ...this.customerPublicSelect, _count: { select: { bills: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((c) => ({
      ...c,
      _id: c.id,
      address: this.formatAddress(c.address),
      totalSpend: Number(c.totalSpend || 0),
      billsCount: c._count?.bills || 0,
    }));
  }

  async getCustomerHistory(tenantId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, tenantId },
      select: this.customerPublicSelect,
    });
    if (!customer) throw new NotFoundException('Customer not found');
    const bills = await this.prisma.bill.findMany({
      where: { tenantId, customerId: customer.id },
      include: { items: true, payments: { orderBy: { paidAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return {
      customer: {
        ...customer,
        address: this.formatAddress(customer.address),
        totalSpend: Number(customer.totalSpend || 0),
      },
      bills: bills.map((b) => this.serializeBill(b)),
    };
  }

  async createCustomer(tenantId: string, body: Record<string, any>) {
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    if (!name || !phone) throw new BadRequestException('Customer name and phone are required');

    const existing = await this.prisma.customer.findFirst({
      where: { tenantId, phone },
      select: this.customerPublicSelect,
    });
    if (existing) {
      return {
        ...existing,
        address: this.formatAddress(existing.address),
        totalSpend: Number(existing.totalSpend || 0),
      };
    }

    const created = await this.prisma.customer.create({
      data: {
        tenantId,
        customerId: `CUST-${Date.now().toString().slice(-6)}`,
        name,
        phone,
        email: String(body.email || '').trim(),
        address: String(body.address || ''),
        notes: String(body.notes || ''),
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
        status: 'active',
      },
      select: this.customerPublicSelect,
    });
    return {
      ...created,
      address: this.formatAddress(created.address),
      totalSpend: Number(created.totalSpend || 0),
    };
  }

  async updateCustomer(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.customer.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Customer not found');
    const updated = await this.prisma.customer.update({
      where: { id: existing.id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.phone !== undefined ? { phone: String(body.phone).trim() } : {}),
        ...(body.email !== undefined ? { email: String(body.email || '').trim() } : {}),
        ...(body.address !== undefined ? { address: String(body.address || '') } : {}),
        ...(body.notes !== undefined ? { notes: String(body.notes || '') } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toLowerCase() } : {}),
        ...(body.dateOfBirth !== undefined
          ? { dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null }
          : {}),
      },
      select: this.customerPublicSelect,
    });
    return {
      ...updated,
      address: this.formatAddress(updated.address),
      totalSpend: Number(updated.totalSpend || 0),
    };
  }

  async deleteCustomer(tenantId: string, id: string) {
    const existing = await this.prisma.customer.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Customer not found');
    await this.prisma.$transaction(async (tx) => {
      await tx.appointment.deleteMany({ where: { customerId: existing.id } });
      await tx.packagePurchase.deleteMany({ where: { customerId: existing.id } });
      await tx.bill.updateMany({ where: { customerId: existing.id }, data: { customerId: null } });
      await tx.payment.updateMany({ where: { customerId: existing.id }, data: { customerId: null } });
      await tx.commission.updateMany({ where: { customerId: existing.id }, data: { customerId: null } });
      await tx.staffFeedback.updateMany({ where: { customerId: existing.id }, data: { customerId: null } });
      await tx.serviceUsage.updateMany({ where: { customerId: existing.id }, data: { customerId: null } });
      await tx.customer.delete({ where: { id: existing.id } });
    });
    await this.invalidatePublicCache(tenantId);
    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. PARLOUR SELL (POS) + BILLS & PAYMENTS MANAGEMENT
  // ═══════════════════════════════════════════════════════════════════════════
  private serializeBill(b: any) {
    return {
      ...b,
      _id: b.id,
      subtotal: Number(b.subtotal || 0),
      discountTotal: Number(b.discountTotal || 0),
      taxTotal: Number(b.taxTotal || 0),
      grandTotal: Number(b.grandTotal || 0),
      paidAmount: Number(b.paidAmount || 0),
      balanceAmount: Number(b.balanceAmount || 0),
      items: (b.items || []).map((it: any) => ({
        ...it,
        unitPrice: Number(it.unitPrice || 0),
        discountAmount: Number(it.discountAmount || 0),
        totalPrice: Number(it.totalPrice || 0),
      })),
      payments: (b.payments || []).map((p: any) => ({
        ...p,
        amount: Number(p.amount || 0),
      })),
    };
  }

  async listBills(tenantId: string) {
    const rows = await this.prisma.bill.findMany({
      where: { tenantId },
      include: {
        items: true,
        payments: { orderBy: { paidAt: 'desc' } },
        customer: { select: { id: true, name: true, phone: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((b) => this.serializeBill(b));
  }

  async createSellBill(tenantId: string, body: Record<string, any>) {
    const itemsInput: any[] = Array.isArray(body.items) ? body.items : [];
    if (itemsInput.length === 0) {
      throw new BadRequestException('Select at least one product or service to sell.');
    }
    const branchId = await this.resolveDefaultBranchId(tenantId);

    const createdBill = await this.prisma.$transaction(async (tx) => {
      // 1. Resolve or inline-create customer
      let customer: any = null;
      if (body.customerId) {
        customer = await tx.customer.findFirst({ where: { id: String(body.customerId), tenantId } });
      } else if (body.newCustomer?.name && body.newCustomer?.phone) {
        const phone = String(body.newCustomer.phone).trim();
        customer = await tx.customer.findFirst({ where: { tenantId, phone } });
        if (!customer) {
          customer = await tx.customer.create({
            data: {
              tenantId,
              customerId: `CUST-${Date.now().toString().slice(-6)}`,
              name: String(body.newCustomer.name).trim(),
              phone,
              email: String(body.newCustomer.email || '').trim(),
              address: String(body.newCustomer.address || ''),
              status: 'active',
            },
          });
        }
      }

      const customerName = customer?.name || String(body.customerName || 'Walk-in Customer');
      const customerPhone = customer?.phone || String(body.customerPhone || '');

      // 2. Prepare bill items & adjust product inventory cleanly
      const preparedItems: any[] = [];
      let hasProduct = false;
      let hasService = false;
      let hasPackage = false;

      for (const raw of itemsInput) {
        const itemType = String(raw.itemType || 'product').toLowerCase();
        const qty = Math.max(1, Number(raw.quantity || 1));
        const unitPrice = Math.max(0, Number(raw.unitPrice || 0));
        const totalPrice = qty * unitPrice;

        if (itemType === 'product' && raw.itemId) {
          hasProduct = true;
          const prod = await tx.product.findFirst({ where: { id: String(raw.itemId), tenantId } });
          if (prod) {
            const prevStock = Number(prod.stockQuantity || 0);
            const nextStock = Math.max(0, prevStock - qty);
            await tx.product.update({ where: { id: prod.id }, data: { stockQuantity: nextStock } });
            await tx.inventoryTransaction.create({
              data: {
                tenantId,
                productId: prod.id,
                branchId,
                type: 'STOCK_OUT',
                quantity: qty,
                previousStock: prevStock,
                currentStock: nextStock,
                reason: `POS Sale to ${customerName}`,
              },
            });
          }
        } else if (itemType === 'package') {
          hasPackage = true;
        } else if (itemType === 'service') {
          hasService = true;
        }

        preparedItems.push({
          itemType,
          itemId: raw.itemId ? String(raw.itemId) : null,
          name: String(raw.name || 'Item'),
          quantity: qty,
          unitPrice,
          discountAmount: 0,
          taxAmount: 0,
          totalPrice,
        });
      }

      const subtotal = preparedItems.reduce((s, it) => s + it.totalPrice, 0);
      const discountTotal = Math.max(0, Math.min(subtotal, Number(body.discountTotal || 0)));
      const grandTotal = Math.max(0, subtotal - discountTotal);
      const paidAmount = Math.max(
        0,
        Math.min(grandTotal, body.paidAmount !== undefined ? Number(body.paidAmount) : grandTotal),
      );
      const balanceAmount = Math.max(0, grandTotal - paidAmount);
      const paymentStatus = balanceAmount <= 0 ? 'paid' : paidAmount > 0 ? 'partial' : 'unpaid';
      const paymentMethod = String(body.paymentMethod || 'Cash');
      const paidAt = body.paidDate ? new Date(body.paidDate) : new Date();
      const safePaidAt = Number.isNaN(paidAt.getTime()) ? new Date() : paidAt;
      const billNumber = `INV-${Date.now().toString().slice(-6)}`;
      const billType =
        hasProduct && (hasService || hasPackage)
          ? 'MIXED'
          : hasProduct
            ? 'PRODUCT'
            : hasPackage
              ? 'PACKAGE'
              : 'SERVICE';

      const bill = await tx.bill.create({
        data: {
          tenantId,
          billNumber,
          billType,
          branchId,
          customerId: customer?.id || null,
          customerName,
          customerPhone,
          billedByName: 'Kashi Parlour Admin',
          subtotal,
          discountTotal,
          taxTotal: 0,
          grandTotal,
          paidAmount,
          balanceAmount,
          paymentStatus,
          paymentMethod,
          notes: String(body.notes || ''),
          items: { create: preparedItems },
        },
        include: { items: true, customer: true },
      });

      if (paidAmount > 0) {
        await tx.payment.create({
          data: {
            tenantId,
            billId: bill.id,
            branchId,
            customerId: customer?.id || null,
            amount: paidAmount,
            totalAmount: grandTotal,
            paymentType: `${billType}_SALE`,
            paymentMethod,
            invoiceNumber: billNumber,
            status: 'success',
            paidAt: safePaidAt,
            notes: balanceAmount > 0 ? String(body.notes || 'Advance / Partial Payment (Udhar)') : String(body.notes || 'POS Full Payment'),
          },
        });
      }

      if (customer) {
        await tx.customer.update({
          where: { id: customer.id },
          data: {
            totalVisits: { increment: 1 },
            totalSpend: { increment: paidAmount },
            lastVisitDate: new Date(),
          },
        });
      }

      return tx.bill.findUnique({
        where: { id: bill.id },
        include: { items: true, payments: { orderBy: { paidAt: 'desc' } }, customer: true },
      });
    });

    return this.serializeBill(createdBill);
  }

  async updateBillPayment(tenantId: string, billId: string, body: Record<string, any>) {
    const bill = await this.prisma.bill.findFirst({ where: { id: billId, tenantId } });
    if (!bill) throw new NotFoundException('Bill not found');

    const addAmount = Math.max(0, Number(body.addAmount || 0));
    const paymentMethod = String(body.paymentMethod || bill.paymentMethod || 'Cash');
    const grandTotal = Number(bill.grandTotal || 0);
    const currentPaid = Number(bill.paidAmount || 0);
    const paidAt = body.paidDate ? new Date(body.paidDate) : new Date();
    const safePaidAt = Number.isNaN(paidAt.getTime()) ? new Date() : paidAt;

    let nextPaid = currentPaid + addAmount;
    if (body.markFullPaid) nextPaid = grandTotal;
    nextPaid = Math.max(0, Math.min(grandTotal, nextPaid));
    const nextBalance = Math.max(0, grandTotal - nextPaid);
    const nextStatus =
      body.paymentStatus || (nextBalance <= 0 ? 'paid' : nextPaid > 0 ? 'partial' : 'unpaid');
    const deltaPaid = Math.max(0, nextPaid - currentPaid);

    const updated = await this.prisma.$transaction(async (tx) => {
      if (deltaPaid > 0) {
        await tx.payment.create({
          data: {
            tenantId,
            billId: bill.id,
            branchId: bill.branchId,
            customerId: bill.customerId,
            amount: deltaPaid,
            totalAmount: grandTotal,
            paymentType: nextBalance <= 0 ? 'FINAL_SETTLEMENT' : 'PARTIAL_COLLECTION',
            paymentMethod,
            invoiceNumber: bill.billNumber,
            status: 'success',
            paidAt: safePaidAt,
            notes: String(body.notes || (nextBalance <= 0 ? 'Remaining Udhar Settled' : 'Partial Udhar Payment')),
          },
        });

        if (bill.customerId) {
          await tx.customer.update({
            where: { id: bill.customerId },
            data: { totalSpend: { increment: deltaPaid } },
          });
        }
      }

      return tx.bill.update({
        where: { id: bill.id },
        data: {
          paidAmount: nextPaid,
          balanceAmount: nextBalance,
          paymentStatus: nextStatus,
          paymentMethod,
        },
        include: { items: true, payments: { orderBy: { paidAt: 'desc' } }, customer: true },
      });
    });

    return this.serializeBill(updated);
  }

  async deleteBill(tenantId: string, id: string) {
    const existing = await this.prisma.bill.findFirst({
      where: { id, tenantId },
      include: { items: true },
    });
    if (!existing) throw new NotFoundException('Bill not found');

    await this.prisma.$transaction(async (tx) => {
      // Restore inventory stock when a product sale bill is deleted
      for (const it of existing.items || []) {
        if (String(it.itemType || '').toLowerCase() === 'product' && it.itemId && Number(it.quantity || 0) > 0) {
          const prod = await tx.product.findFirst({ where: { id: it.itemId, tenantId } });
          if (prod) {
            const prevStock = Number(prod.stockQuantity || 0);
            const qty = Number(it.quantity || 0);
            const nextStock = prevStock + qty;
            await tx.product.update({ where: { id: prod.id }, data: { stockQuantity: nextStock } });
            await tx.inventoryTransaction.create({
              data: {
                tenantId,
                productId: prod.id,
                branchId: existing.branchId,
                type: 'STOCK_IN',
                quantity: qty,
                previousStock: prevStock,
                currentStock: nextStock,
                reason: `Restored after deleting bill ${existing.billNumber}`,
              },
            });
          }
        }
      }

      if (existing.customerId && Number(existing.paidAmount || 0) > 0) {
        const cust = await tx.customer.findUnique({ where: { id: existing.customerId }, select: { totalSpend: true } });
        if (cust) {
          await tx.customer.update({
            where: { id: existing.customerId },
            data: { totalSpend: Math.max(0, Number(cust.totalSpend || 0) - Number(existing.paidAmount || 0)) },
          });
        }
      }

      await tx.payment.deleteMany({ where: { billId: existing.id } });
      await tx.bill.delete({ where: { id: existing.id } });
    });

    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. PARLOUR INQUIRIES CRUD & CONVERSION
  // ═══════════════════════════════════════════════════════════════════════════
  async listInquiries(tenantId: string) {
    return this.prisma.inquiry.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createInquiry(tenantId: string, body: Record<string, any>) {
    const customerName = String(body.customerName || '').trim();
    if (!customerName) throw new BadRequestException('Customer name is required');
    return this.prisma.inquiry.create({
      data: {
        tenantId,
        inquiryNumber: `INQ-${Date.now().toString().slice(-6)}`,
        customerName,
        customerPhone: String(body.customerPhone || ''),
        customerEmail: String(body.customerEmail || ''),
        customerAddress: String(body.customerAddress || ''),
        serviceType: String(body.serviceType || 'parlour').toLowerCase(),
        serviceName: String(body.serviceName || 'Parlour Service Inquiry'),
        preferredDate: String(body.preferredDate || ''),
        preferredTime: String(body.preferredTime || ''),
        budget: String(body.budget || ''),
        source: String(body.source || 'ADMIN_DESK'),
        status: String(body.status || 'NEW').toUpperCase(),
        notes: String(body.notes || ''),
        assignedStaff: String(body.assignedStaff || ''),
        followUpDate: String(body.followUpDate || ''),
      },
    });
  }

  async updateInquiry(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.inquiry.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Inquiry not found');
    return this.prisma.inquiry.update({
      where: { id: existing.id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
        ...(body.notes !== undefined ? { notes: String(body.notes) } : {}),
        ...(body.assignedStaff !== undefined ? { assignedStaff: String(body.assignedStaff) } : {}),
        ...(body.followUpDate !== undefined ? { followUpDate: String(body.followUpDate) } : {}),
        ...(body.preferredDate !== undefined ? { preferredDate: String(body.preferredDate) } : {}),
        ...(body.preferredTime !== undefined ? { preferredTime: String(body.preferredTime) } : {}),
        ...(body.budget !== undefined ? { budget: String(body.budget) } : {}),
        ...(body.serviceName !== undefined ? { serviceName: String(body.serviceName) } : {}),
      },
    });
  }

  async convertInquiryToCustomer(tenantId: string, id: string) {
    const inq = await this.prisma.inquiry.findFirst({ where: { id, tenantId } });
    if (!inq) throw new NotFoundException('Inquiry not found');

    const customer = await this.createCustomer(tenantId, {
      name: inq.customerName,
      phone: inq.customerPhone || `99${Date.now().toString().slice(-8)}`,
      email: inq.customerEmail || undefined,
      address: inq.customerAddress,
      notes: `Converted from Inquiry ${inq.inquiryNumber} (${inq.serviceName})`,
    });
    const updatedInq = await this.prisma.inquiry.update({
      where: { id: inq.id },
      data: { status: 'CONVERTED' },
    });
    return { customer, inquiry: updatedInq };
  }

  async deleteInquiry(tenantId: string, id: string) {
    const existing = await this.prisma.inquiry.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Inquiry not found');
    await this.prisma.inquiry.delete({ where: { id: existing.id } });
    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. PARLOUR GALLERY (Cloud Photos, Cloud Videos & YouTube Links)
  // ═══════════════════════════════════════════════════════════════════════════
  async listParlourGallery(tenantId: string) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    return Array.isArray(extra.parlourGallery) ? extra.parlourGallery : [];
  }

  async addParlourGalleryItem(tenantId: string, body: Record<string, any>) {
    const url = String(body.url || '').trim();
    if (!url) throw new BadRequestException('Photo or Video URL is required');
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const current: any[] = Array.isArray(extra.parlourGallery) ? extra.parlourGallery : [];
    const item = {
      id: `pgal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mediaType: String(body.mediaType || 'PHOTO').toUpperCase(), // PHOTO | VIDEO | YOUTUBE_VIDEO
      title: String(body.title || 'Parlour Showcase').trim(),
      category: String(body.category || 'Bridal & Beauty').trim(),
      url,
      notes: String(body.notes || ''),
      status: String(body.status || 'active').toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    const nextList = [item, ...current];
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, parlourGallery: nextList } },
      create: { tenantId, businessName: 'Golden Beauty Parlour', extra: { parlourGallery: nextList } },
    });
    await this.invalidatePublicCache(tenantId);
    return item;
  }

  async updateParlourGalleryItem(tenantId: string, id: string, body: Record<string, any>) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const current: any[] = Array.isArray(extra.parlourGallery) ? extra.parlourGallery : [];
    const idx = current.findIndex((x) => x.id === id);
    if (idx < 0) throw new NotFoundException('Gallery item not found');
    const updatedItem = {
      ...current[idx],
      ...(body.mediaType !== undefined ? { mediaType: String(body.mediaType).toUpperCase() } : {}),
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.category !== undefined ? { category: String(body.category).trim() } : {}),
      ...(body.url !== undefined ? { url: String(body.url).trim() } : {}),
      ...(body.notes !== undefined ? { notes: String(body.notes) } : {}),
      ...(body.status !== undefined ? { status: String(body.status).toLowerCase() } : {}),
    };
    const nextList = current.map((x, i) => (i === idx ? updatedItem : x));
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, parlourGallery: nextList } },
      create: { tenantId, businessName: 'Golden Beauty Parlour', extra: { parlourGallery: nextList } },
    });
    await this.invalidatePublicCache(tenantId);
    return updatedItem;
  }

  async deleteParlourGalleryItem(tenantId: string, id: string) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const current: any[] = Array.isArray(extra.parlourGallery) ? extra.parlourGallery : [];
    const nextList = current.filter((x) => x.id !== id);
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, parlourGallery: nextList } },
      create: { tenantId, businessName: 'Golden Beauty Parlour', extra: { parlourGallery: nextList } },
    });
    await this.invalidatePublicCache(tenantId);
    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. PARLOUR ACCESSORIES & EQUIPMENT EXPENSE LEDGER CRUD
  // ═══════════════════════════════════════════════════════════════════════════
  private computeAccessoryNetCost(basePrice: number, quantity: number, discountAmount: number, deliveryCharge: number, additionalExpense: number): number {
    const gross = Math.max(0, basePrice) * Math.max(1, quantity);
    return Math.max(0, gross - Math.max(0, discountAmount) + Math.max(0, deliveryCharge) + Math.max(0, additionalExpense));
  }

  private serializeAccessory(a: any) {
    return {
      ...a,
      _id: a.id,
      quantity: Number(a.quantity || 1),
      basePrice: Number(a.basePrice || 0),
      discountAmount: Number(a.discountAmount || 0),
      deliveryCharge: Number(a.deliveryCharge || 0),
      additionalExpense: Number(a.additionalExpense || 0),
      totalCost: Number(a.totalCost || 0),
    };
  }

  async listAccessories(tenantId: string) {
    const rows = await this.prisma.parlourAccessory.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((a) => this.serializeAccessory(a));
  }

  async createAccessory(tenantId: string, body: Record<string, any>) {
    const name = String(body.name || '').trim();
    if (!name) throw new BadRequestException('Accessory / item name is required');
    const quantity = Math.max(1, Number(body.quantity || 1));
    const basePrice = Math.max(0, Number(body.basePrice || 0));
    const discountAmount = Math.max(0, Number(body.discountAmount || 0));
    const deliveryCharge = Math.max(0, Number(body.deliveryCharge || 0));
    const additionalExpense = Math.max(0, Number(body.additionalExpense || 0));
    const totalCost = this.computeAccessoryNetCost(basePrice, quantity, discountAmount, deliveryCharge, additionalExpense);

    const created = await this.prisma.parlourAccessory.create({
      data: {
        tenantId,
        name,
        category: String(body.category || 'Equipment').trim(),
        quantity,
        basePrice,
        discountAmount,
        deliveryCharge,
        additionalExpense,
        totalCost,
        purchasedFrom: String(body.purchasedFrom || '').trim(),
        description: String(body.description || ''),
        imageUrl: String(body.imageUrl || ''),
        purchaseDate: String(body.purchaseDate || new Date().toISOString().slice(0, 10)),
        condition: String(body.condition || 'good').toLowerCase(),
        status: String(body.status || 'active').toLowerCase(),
      },
    });
    return this.serializeAccessory(created);
  }

  async updateAccessory(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.parlourAccessory.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Accessory not found');

    const quantity = body.quantity !== undefined ? Math.max(1, Number(body.quantity || 1)) : Number(existing.quantity || 1);
    const basePrice = body.basePrice !== undefined ? Math.max(0, Number(body.basePrice || 0)) : Number(existing.basePrice || 0);
    const discountAmount = body.discountAmount !== undefined ? Math.max(0, Number(body.discountAmount || 0)) : Number(existing.discountAmount || 0);
    const deliveryCharge = body.deliveryCharge !== undefined ? Math.max(0, Number(body.deliveryCharge || 0)) : Number(existing.deliveryCharge || 0);
    const additionalExpense = body.additionalExpense !== undefined ? Math.max(0, Number(body.additionalExpense || 0)) : Number(existing.additionalExpense || 0);
    const totalCost = this.computeAccessoryNetCost(basePrice, quantity, discountAmount, deliveryCharge, additionalExpense);

    const updated = await this.prisma.parlourAccessory.update({
      where: { id: existing.id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.category !== undefined ? { category: String(body.category || 'Equipment').trim() } : {}),
        quantity,
        basePrice,
        discountAmount,
        deliveryCharge,
        additionalExpense,
        totalCost,
        ...(body.purchasedFrom !== undefined ? { purchasedFrom: String(body.purchasedFrom || '').trim() } : {}),
        ...(body.description !== undefined ? { description: String(body.description || '') } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl || '') } : {}),
        ...(body.purchaseDate !== undefined ? { purchaseDate: String(body.purchaseDate || '') } : {}),
        ...(body.condition !== undefined ? { condition: String(body.condition).toLowerCase() } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toLowerCase() } : {}),
      },
    });
    return this.serializeAccessory(updated);
  }

  async deleteAccessory(tenantId: string, id: string) {
    const existing = await this.prisma.parlourAccessory.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Accessory not found');
    await this.prisma.parlourAccessory.delete({ where: { id: existing.id } });
    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. PARLOUR PURCHASE PLAN & MAINTENANCE LEDGER CRUD
  // ═══════════════════════════════════════════════════════════════════════════
  private serializePurchase(p: any) {
    return {
      ...p,
      _id: p.id,
      quantity: Number(p.quantity || 1),
      estimatedCost: Number(p.estimatedCost || 0),
      actualCost: Number(p.actualCost || 0),
      discountAmount: Number(p.discountAmount || 0),
      extraCharge: Number(p.extraCharge || 0),
    };
  }

  async listPurchases(tenantId: string) {
    const rows = await this.prisma.parlourPurchase.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((p) => this.serializePurchase(p));
  }

  async createPurchase(tenantId: string, body: Record<string, any>) {
    const itemName = String(body.itemName || '').trim();
    if (!itemName) throw new BadRequestException('Item name / title is required');
    const created = await this.prisma.parlourPurchase.create({
      data: {
        tenantId,
        itemName,
        requestType: String(body.requestType || 'NEW_PRODUCT').toUpperCase(),
        reason: String(body.reason || '').trim(),
        linkedItemId: String(body.linkedItemId || '').trim(),
        linkedItemName: String(body.linkedItemName || '').trim(),
        quantity: Math.max(1, Number(body.quantity || 1)),
        vendorName: String(body.vendorName || '').trim(),
        estimatedCost: Math.max(0, Number(body.estimatedCost || 0)),
        actualCost: Math.max(0, Number(body.actualCost || 0)),
        discountAmount: Math.max(0, Number(body.discountAmount || 0)),
        extraCharge: Math.max(0, Number(body.extraCharge || 0)),
        priority: String(body.priority || 'MEDIUM').toUpperCase(),
        targetDate: String(body.targetDate || new Date().toISOString().slice(0, 10)),
        notes: String(body.notes || ''),
        status: String(body.status || 'PENDING').toUpperCase(),
      },
    });
    return this.serializePurchase(created);
  }

  async updatePurchase(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.parlourPurchase.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Purchase / maintenance record not found');
    const updated = await this.prisma.parlourPurchase.update({
      where: { id: existing.id },
      data: {
        ...(body.itemName !== undefined ? { itemName: String(body.itemName).trim() } : {}),
        ...(body.requestType !== undefined ? { requestType: String(body.requestType).toUpperCase() } : {}),
        ...(body.reason !== undefined ? { reason: String(body.reason || '').trim() } : {}),
        ...(body.linkedItemId !== undefined ? { linkedItemId: String(body.linkedItemId || '').trim() } : {}),
        ...(body.linkedItemName !== undefined ? { linkedItemName: String(body.linkedItemName || '').trim() } : {}),
        ...(body.quantity !== undefined ? { quantity: Math.max(1, Number(body.quantity || 1)) } : {}),
        ...(body.vendorName !== undefined ? { vendorName: String(body.vendorName || '').trim() } : {}),
        ...(body.estimatedCost !== undefined ? { estimatedCost: Math.max(0, Number(body.estimatedCost || 0)) } : {}),
        ...(body.actualCost !== undefined ? { actualCost: Math.max(0, Number(body.actualCost || 0)) } : {}),
        ...(body.discountAmount !== undefined ? { discountAmount: Math.max(0, Number(body.discountAmount || 0)) } : {}),
        ...(body.extraCharge !== undefined ? { extraCharge: Math.max(0, Number(body.extraCharge || 0)) } : {}),
        ...(body.priority !== undefined ? { priority: String(body.priority).toUpperCase() } : {}),
        ...(body.targetDate !== undefined ? { targetDate: String(body.targetDate || '') } : {}),
        ...(body.notes !== undefined ? { notes: String(body.notes || '') } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
      },
    });
    return this.serializePurchase(updated);
  }

  async deletePurchase(tenantId: string, id: string) {
    const existing = await this.prisma.parlourPurchase.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Purchase / maintenance record not found');
    await this.prisma.parlourPurchase.delete({ where: { id: existing.id } });
    return { deleted: true };
  }
}
