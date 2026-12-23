import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { PrismaService } from '../../database/prisma.service';
import { dispatchAdminWhatsApp } from '../../common/whatsapp-notify.util';
import { VerticalsService } from './verticals.service';

@Controller()
export class VerticalsController {
  constructor(
    private readonly verticals: VerticalsService,
    private readonly prisma: PrismaService,
  ) {}

  // =========================================================================
  // 1. JAY GURUDEV EVENTS & COMBO PACKAGES
  // =========================================================================
  @Public()
  @Get(['events/catalog', 'platform/events/catalog', 'kashi/events/catalog'])
  @Post(['events/catalog/filter', 'platform/events/catalog/filter', 'kashi/events/catalog/filter'])
  async listEventCatalog(@CurrentTenantId() tenantId: string, @Query('itemType') itemType?: string, @Body() body?: { itemType?: string }) {
    const data = await this.verticals.listEventCatalog(tenantId, itemType || body?.itemType);
    return { success: true, data };
  }

  @Public()
  @Get(['events/catalog/:id', 'platform/events/catalog/:id', 'kashi/events/catalog/:id'])
  async getEventCatalogItem(@Param('id') id: string) {
    const item = await this.prisma.eventCatalogItem.findUnique({
      where: { id },
      include: { packageItems: { include: { service: true } } },
    });
    return { success: true, data: item };
  }

  @Post(['events/catalog', 'platform/events/catalog', 'kashi/events/catalog'])
  async createEventCatalogItem(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.verticals.createEventCatalogItem(tenantId, body) };
  }

  @Put(['events/catalog/:id', 'platform/events/catalog/:id', 'kashi/events/catalog/:id'])
  async updateEventCatalogItemPut(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.verticals.updateEventCatalogItem(tenantId, id, body) };
  }

  @Patch(['events/catalog/:id', 'platform/events/catalog/:id', 'kashi/events/catalog/:id'])
  async updateEventCatalogItem(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.verticals.updateEventCatalogItem(tenantId, id, body) };
  }

  @Patch(['events/catalog/:id/status', 'platform/events/catalog/:id/status', 'kashi/events/catalog/:id/status'])
  async toggleEventCatalogStatus(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: { status?: string },
  ) {
    const cur = await this.prisma.eventCatalogItem.findFirst({ where: { id, tenantId } });
    if (!cur) throw new NotFoundException('Event catalog item not found.');
    const nextStatus = body.status || (cur.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
    const updated = await this.prisma.eventCatalogItem.update({ where: { id: cur.id }, data: { status: nextStatus } });
    await this.verticals.invalidateEventCatalogCache(updated.tenantId);
    return { success: true, data: updated };
  }

  @Delete(['events/catalog/:id', 'platform/events/catalog/:id', 'kashi/events/catalog/:id'])
  async deleteEventCatalogItem(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.eventCatalogItem.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Event catalog item not found.');
    const deleted = await this.prisma.eventCatalogItem.delete({ where: { id: existing.id } });
    await this.verticals.invalidateEventCatalogCache(deleted.tenantId);
    return { success: true };
  }

  @Public()
  @Get(['events', 'platform/events', 'kashi/events'])
  async listEvents(@CurrentTenantId() tenantId: string) {
    const [productions, bookings] = await Promise.all([
      this.prisma.eventProduction.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }),
      this.prisma.eventBooking.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }),
    ]);
    return { success: true, data: { events: productions, bookings } };
  }

  @Public()
  @Get(['events/bookings', 'platform/events/bookings', 'kashi/events/bookings'])
  async listEventBookings(@CurrentTenantId() tenantId: string) {
    const bookings = await this.prisma.eventBooking.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
    return { success: true, data: bookings.map((b) => ({ ...b, _id: b.id })) };
  }

  @Public()
  @Post(['events/book', 'platform/events/book', 'kashi/events/book'])
  async bookEvent(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const data = await this.verticals.createEventBooking(tenantId, body);
    const waMeta = await dispatchAdminWhatsApp(this.prisma, tenantId, {
      typeLabel: 'Jay Gurudev Event Booking',
      referenceNo: data.bookingNumber,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      title: data.itemName,
      date: data.eventDate,
      amount: Number(data.totalAmount || 0),
      address: data.venue,
      notes: data.notes,
    });
    return { success: true, data: { ...data, ...waMeta }, ...waMeta };
  }

  @Patch(['events/bookings/:id', 'platform/events/bookings/:id', 'kashi/events/bookings/:id'])
  async updateEventBooking(@Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.eventBooking.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Event booking not found');

    const totalAmount = body.totalAmount !== undefined ? Number(body.totalAmount) : Number(existing.totalAmount);
    const existingHistory = Array.isArray(existing.addOnCharges) ? (existing.addOnCharges as any[]) : [];
    const nextHistory = Array.isArray(body.addOnCharges)
      ? body.addOnCharges
      : Array.isArray(body.paymentHistory)
        ? body.paymentHistory
        : existingHistory;

    let advancePaid = body.advancePaid !== undefined ? Number(body.advancePaid) : Number(existing.advancePaid);
    if (body.addPayment && Number(body.addPayment.amount || 0) > 0) {
      const pAmt = Number(body.addPayment.amount);
      const entry = {
        id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount: pAmt,
        date: body.addPayment.date || new Date().toISOString().slice(0, 10),
        mode: String(body.addPayment.mode || body.paymentMode || 'CASH').toUpperCase(),
        paidBy: String(body.addPayment.paidBy || existing.customerName || 'Client'),
        note: String(body.addPayment.note || 'Installment Payment'),
      };
      nextHistory.push(entry);
      advancePaid = Math.max(0, advancePaid + pAmt);
    }

    const balanceAmount = Math.max(0, totalAmount - advancePaid);
    const crewAssignments = Array.isArray(body.crewAssignments)
      ? body.crewAssignments
      : Array.isArray(existing.crewAssignments)
        ? (existing.crewAssignments as any[])
        : [];
    const materialUsage = Array.isArray(body.materialUsage)
      ? body.materialUsage
      : Array.isArray(existing.materialUsage)
        ? (existing.materialUsage as any[])
        : [];

    const crewCost = crewAssignments.reduce(
      (s: number, c: any) => s + Number(c?.total ?? Number(c?.qty || 1) * Number(c?.rate || c?.amountPaid || 0)),
      0,
    );
    const materialCost = materialUsage.reduce(
      (s: number, m: any) => s + Number(m?.total ?? Number(m?.qty || 1) * Number(m?.rate || m?.amount || 0)),
      0,
    );
    const expensesTotal =
      body.expensesTotal !== undefined ? Number(body.expensesTotal) : crewCost + materialCost;
    const netProfit = totalAmount - expensesTotal;

    const autoStatus =
      body.status !== undefined
        ? String(body.status).toUpperCase()
        : balanceAmount <= 0 && totalAmount > 0
          ? 'PAID'
          : advancePaid > 0
            ? existing.status === 'CONFIRMED'
              ? 'PARTIAL'
              : existing.status
            : existing.status;

    const updated = await this.prisma.eventBooking.update({
      where: { id },
      data: {
        ...(body.customerName !== undefined ? { customerName: String(body.customerName) } : {}),
        ...(body.customerPhone !== undefined ? { customerPhone: String(body.customerPhone) } : {}),
        ...(body.customerEmail !== undefined ? { customerEmail: String(body.customerEmail) } : {}),
        ...(body.catalogItemId !== undefined ? { catalogItemId: body.catalogItemId || null } : {}),
        ...(body.itemName !== undefined ? { itemName: String(body.itemName) } : {}),
        ...(body.eventDate !== undefined ? { eventDate: String(body.eventDate) } : {}),
        ...(body.paymentDate !== undefined ? { paymentDate: String(body.paymentDate) } : {}),
        ...(body.venue !== undefined ? { venue: String(body.venue) } : {}),
        ...(body.notes !== undefined ? { notes: String(body.notes) } : {}),
        ...(body.paymentMode !== undefined ? { paymentMode: String(body.paymentMode).toUpperCase() } : {}),
        status: autoStatus,
        totalAmount,
        advancePaid,
        balanceAmount,
        expensesTotal,
        netProfit,
        crewAssignments,
        materialUsage,
        addOnCharges: nextHistory,
      },
    });
    return {
      success: true,
      data: {
        ...updated,
        _id: updated.id,
        totalAmount: Number(updated.totalAmount || 0),
        advancePaid: Number(updated.advancePaid || 0),
        balanceAmount: Number(updated.balanceAmount || 0),
        expensesTotal: Number(updated.expensesTotal || 0),
        netProfit: Number(updated.netProfit || 0),
      },
    };
  }

  @Delete(['events/bookings/:id', 'platform/events/bookings/:id', 'kashi/events/bookings/:id'])
  async deleteEventBooking(@Param('id') id: string) {
    await this.prisma.eventBooking.delete({ where: { id } });
    return { success: true };
  }

  @Get(['events/productions', 'platform/events/productions', 'kashi/events/productions'])
  async listEventProductions(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.eventProduction.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
    return { success: true, data: list.map((p) => ({ ...p, _id: p.id })) };
  }

  @Post(['events/productions', 'platform/events/productions', 'kashi/events/productions'])
  async createEventProduction(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const created = await this.prisma.eventProduction.create({
      data: {
        tenantId,
        name: body.name,
        category: body.category || 'WEDDING',
        clientName: body.clientName || 'Event Production',
        phone: body.phone || '',
        venue: body.venue || 'Varanasi Venue',
        eventDate: body.eventDate || new Date().toISOString().split('T')[0],
        status: body.status || 'PLANNING',
        budget: Number(body.budget || 0),
        paidAmount: Number(body.paidAmount || 0),
        guestCount: Number(body.guestCount || 150),
        milestones: Array.isArray(body.milestones) ? body.milestones : [],
        vendorLedger: Array.isArray(body.vendorLedger) ? body.vendorLedger : [],
      },
    });
    return { success: true, data: { ...created, _id: created.id } };
  }

  @Patch(['events/productions/:id', 'platform/events/productions/:id', 'kashi/events/productions/:id'])
  @Put(['events/productions/:id', 'platform/events/productions/:id', 'kashi/events/productions/:id'])
  async updateEventProduction(@Param('id') id: string, @Body() body: Record<string, any>) {
    const updated = await this.prisma.eventProduction.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.venue !== undefined ? { venue: body.venue } : {}),
        ...(body.budget !== undefined ? { budget: Number(body.budget) } : {}),
        ...(body.paidAmount !== undefined ? { paidAmount: Number(body.paidAmount) } : {}),
        ...(body.milestones !== undefined ? { milestones: body.milestones } : {}),
        ...(body.vendorLedger !== undefined ? { vendorLedger: body.vendorLedger } : {}),
      },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Delete(['events/productions/:id', 'platform/events/productions/:id', 'kashi/events/productions/:id'])
  async deleteEventProduction(@Param('id') id: string) {
    await this.prisma.eventProduction.delete({ where: { id } });
    return { success: true };
  }

  // Jay Gurudev Events Media (Photo Gallery, Uploaded Videos & YouTube Showcase)
  @Public()
  @Get(['events/media', 'platform/events/media', 'kashi/events/media'])
  async listEventMedia(@CurrentTenantId() tenantId: string) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const saved: any[] = Array.isArray(extra.eventMedia) ? extra.eventMedia : [];
    const defaults = [
      { id: 'def-1', mediaType: 'PHOTO', category: 'Stage Entry', title: 'Aadiyogi Theme Grand Stage', url: '/images/events/aadiyogi_day_stage.jpg', notes: 'Signature Varanasi Stage Concept' },
      { id: 'def-2', mediaType: 'PHOTO', category: 'Stage Entry', title: 'Nandi & Trishul Sacred Backdrop', url: '/images/events/aadiyogi_nandi_trishul_setup.jpg', notes: 'Illuminated Shiv-Shakti Wedding Altar' },
      { id: 'def-3', mediaType: 'PHOTO', category: 'Bridal Entry', title: 'Cold Pyro & Royal Bridal Entry', url: '/images/events/bridal_entry_fireworks.jpg', notes: 'Safe Synchronized Spark Entry' },
      { id: 'def-4', mediaType: 'PHOTO', category: 'Bridal Entry', title: '15-Ft Fresh Floral Arch Tunnel', url: '/images/events/flower_arch_tunnel.jpg', notes: 'Dulhan Walk-In Tunnel Walkway' },
      { id: 'def-5', mediaType: 'PHOTO', category: 'Stage Entry', title: '40x24 Ft Structural Truss & Rig', url: '/images/events/aadiyogi_stage_dimensions.jpg', notes: 'Large Baraat & Reception Stage' },
      { id: 'def-6', mediaType: 'PHOTO', category: 'Stage Entry', title: 'Dedicated Production Transport & Crew', url: '/images/events/aadiyogi_safe_transport.jpg', notes: 'On-Time Venue Setup Team' },
    ];
    return { success: true, data: saved.length > 0 ? saved : defaults };
  }

  @Post(['events/media', 'platform/events/media', 'kashi/events/media'])
  async addEventMedia(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const current = Array.isArray(extra.eventMedia) ? extra.eventMedia : [];
    const entry = {
      id: `evm-${Date.now()}`,
      mediaType: (body.mediaType || 'PHOTO').toUpperCase(),
      category: body.category || 'Bridal Entry',
      title: body.title || 'Jay Gurudev Event Showcase',
      url: body.url || '',
      notes: body.notes || '',
      createdAt: new Date().toISOString(),
    };
    const nextMedia = [entry, ...current];
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, eventMedia: nextMedia } },
      create: { tenantId, businessName: 'Kashi Service', extra: { eventMedia: nextMedia } },
    });
    return { success: true, data: entry };
  }

  @Delete(['events/media/:mediaId', 'platform/events/media/:mediaId', 'kashi/events/media/:mediaId'])
  async deleteEventMedia(@CurrentTenantId() tenantId: string, @Param('mediaId') mediaId: string) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const current: any[] = Array.isArray(extra.eventMedia) ? extra.eventMedia : [];
    const nextMedia = current.filter((m) => m.id !== mediaId);
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, eventMedia: nextMedia } },
      create: { tenantId, businessName: 'Kashi Service', extra: { eventMedia: nextMedia } },
    });
    return { success: true };
  }

  // =========================================================================
  // 2. REAL ESTATE PLOTTING / KASHIPLOT
  // =========================================================================
  @Public()
  @Get(['sites', 'platform/sites', 'kashi/sites'])
  async listDynamicSites(@CurrentTenantId() tenantId: string, @Query('slug') slug?: string) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const list: any[] = Array.isArray(extra.dynamicWebsites) ? extra.dynamicWebsites : [];
    const data = slug ? list.filter((s) => s.slug === slug) : list;
    return { success: true, data };
  }

  @Post(['sites', 'platform/sites', 'kashi/sites'])
  async saveDynamicSite(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const list: any[] = Array.isArray(extra.dynamicWebsites) ? extra.dynamicWebsites : [];
    const slug = String(body.slug || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const id = body.id ? String(body.id) : `site-${Date.now()}`;
    const entry = {
      ...body,
      id,
      slug,
      status: String(body.status || 'ACTIVE').toUpperCase(),
      updatedAt: new Date().toISOString(),
    };
    const existsIdx = list.findIndex((s) => s.id === id);
    const nextList = existsIdx >= 0 ? list.map((s, i) => (i === existsIdx ? entry : s)) : [entry, ...list];
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, dynamicWebsites: nextList } },
      create: { tenantId, businessName: 'Kashi Service', extra: { dynamicWebsites: nextList } },
    });
    return { success: true, data: entry };
  }

  @Delete(['sites/:id', 'platform/sites/:id', 'kashi/sites/:id'])
  async deleteDynamicSite(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const list: any[] = Array.isArray(extra.dynamicWebsites) ? extra.dynamicWebsites : [];
    const nextList = list.filter((s) => s.id !== id);
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, dynamicWebsites: nextList } },
      create: { tenantId, businessName: 'Kashi Service', extra: { dynamicWebsites: nextList } },
    });
    return { success: true };
  }

  // Building Accessories & Shuttering Items (Patra, Balli, Ply, Channel)
  @Public()
  @Get(['building/items', 'platform/building/items', 'kashi/building/items'])
  async listBuildingItems(@CurrentTenantId() tenantId: string) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    return {
      success: true,
      data: Array.isArray(extra.buildingItems) ? extra.buildingItems : [],
    };
  }

  @Post(['building/items', 'platform/building/items', 'kashi/building/items'])
  async saveBuildingItem(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const list: any[] = Array.isArray(extra.buildingItems) ? extra.buildingItems : [];
    const id = body.id ? String(body.id) : `bld-${Date.now()}`;
    const totalQty = Number(body.totalQty || 0);
    const entry = {
      id,
      name: String(body.name || '').trim(),
      size: String(body.size || '').trim(),
      totalQty,
      availableQty: body.availableQty !== undefined ? Number(body.availableQty) : totalQty,
      ratePerDay: Number(body.ratePerDay || 1),
      totalValue: Number(body.totalValue || 0),
      description: String(body.description || '').trim(),
      createdDate: body.createdDate || new Date().toISOString().slice(0, 10),
    };
    const idx = list.findIndex((x) => x.id === id);
    const nextList = idx >= 0 ? list.map((x, i) => (i === idx ? entry : x)) : [entry, ...list];
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, buildingItems: nextList } },
      create: { tenantId, businessName: 'Kashi Service', extra: { buildingItems: nextList } },
    });
    return { success: true, data: entry };
  }

  @Delete(['building/items/:id', 'platform/building/items/:id', 'kashi/building/items/:id'])
  async deleteBuildingItem(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const list: any[] = Array.isArray(extra.buildingItems) ? extra.buildingItems : [];
    const nextList = list.filter((x) => x.id !== id);
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, buildingItems: nextList } },
      create: { tenantId, businessName: 'Kashi Service', extra: { buildingItems: nextList } },
    });
    return { success: true };
  }
  @Public()
  @Get(['plotting/masters', 'platform/plotting/masters', 'kashi/plotting/masters'])
  async getPlottingMasters(@CurrentTenantId() tenantId: string) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const saved = extra.plottingMasters || {};
    return {
      success: true,
      data: {
        categories: Array.isArray(saved.categories) && saved.categories.length > 0
          ? saved.categories
          : ['Plot', 'Makan', 'Resale Plot', 'Duplex', 'Commercial Plot'],
        locations: Array.isArray(saved.locations) && saved.locations.length > 0
          ? saved.locations
          : ['Nai Bazzar', 'Sarnath', 'Harhua'],
        districts: Array.isArray(saved.districts) && saved.districts.length > 0
          ? saved.districts
          : ['Varanasi'],
        states: Array.isArray(saved.states) && saved.states.length > 0
          ? saved.states
          : ['Uttar Pradesh'],
        areaTypes: Array.isArray(saved.areaTypes) && saved.areaTypes.length > 0
          ? saved.areaTypes
          : ['Colony', 'City / Shahar', 'Village / Gaon', 'Mixup (Shahar + Gaon)'],
        amenities: Array.isArray(saved.amenities) && saved.amenities.length > 0
          ? saved.amenities
          : [
              'Road Available',
              'Bijli / Electricity',
              'Residential Area',
              'Near Market',
              'Commercial Plot',
              'Boundary Wall',
              'Price Negotiable',
            ],
      },
    };
  }

  @Put(['plotting/masters', 'platform/plotting/masters', 'kashi/plotting/masters'])
  async savePlottingMasters(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const cfg = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (cfg?.extra || {}) as Record<string, any>;
    const next = {
      categories: Array.isArray(body.categories) ? body.categories : [],
      locations: Array.isArray(body.locations) ? body.locations : [],
      districts: Array.isArray(body.districts) ? body.districts : [],
      states: Array.isArray(body.states) ? body.states : [],
      areaTypes: Array.isArray(body.areaTypes) ? body.areaTypes : [],
      amenities: Array.isArray(body.amenities) ? body.amenities : [],
    };
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, plottingMasters: next } },
      create: { tenantId, businessName: 'Kashi Service', extra: { plottingMasters: next } },
    });
    return { success: true, data: next };
  }

  @Public()
  @Get(['plotting/colonies', 'platform/plotting/colonies', 'kashi/plotting/colonies'])
  async listColonies(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.verticals.listColoniesWithPlots(tenantId) };
  }

  @Post(['plotting/colonies', 'platform/plotting/colonies', 'kashi/plotting/colonies'])
  async createColony(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const created = await this.prisma.colony.create({
      data: {
        tenantId,
        name: body.name,
        location: body.location || '',
        totalPlots: Number(body.totalPlots || 0),
        availablePlots: Number(body.availablePlots || 0),
        pricePerSqYd: Number(body.pricePerSqYd || 0),
        reraRegistration: body.reraRegistration || '',
        approvedBy: body.approvedBy || '',
      },
    });
    await this.verticals.invalidatePlottingCache(tenantId);
    return { success: true, data: created };
  }

  @Patch(['plotting/colonies/:id', 'platform/plotting/colonies/:id', 'kashi/plotting/colonies/:id'])
  async updateColony(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, plots: _p, _id: _mi, ...safe } = body;
    const updated = await this.prisma.colony.update({ where: { id }, data: safe });
    await this.verticals.invalidatePlottingCache(updated.tenantId);
    return { success: true, data: updated };
  }

  @Delete(['plotting/colonies/:id', 'platform/plotting/colonies/:id', 'kashi/plotting/colonies/:id'])
  async deleteColony(@Param('id') id: string) {
    const deleted = await this.prisma.colony.delete({ where: { id } });
    await this.verticals.invalidatePlottingCache(deleted.tenantId);
    return { success: true };
  }
  @Public()
  @Get(['plotting/plots', 'platform/plotting/plots', 'kashi/plotting/plots'])
  async listPlots(@CurrentTenantId() tenantId: string, @Query('status') status?: string, @Query('colonyId') colonyId?: string) {
    const plots = await this.prisma.plot.findMany({
      where: { tenantId, ...(status ? { status } : {}), ...(colonyId ? { colonyId } : {}) },
      include: { colony: true },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: plots.map((p) => ({ ...p, _id: p.id })) };
  }

  @Post(['plotting/plots', 'platform/plotting/plots', 'kashi/plotting/plots'])
  async createPlot(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    let colony = body.colonyId
      ? await this.prisma.colony.findUnique({ where: { id: body.colonyId } })
      : await this.prisma.colony.findFirst({ where: { tenantId } });
    if (!colony) {
      colony = await this.prisma.colony.create({
        data: {
          tenantId,
          name: 'Default Plotting Site',
          location: body.location || 'Varanasi',
        },
      });
    }
    const autoNumber =
      typeof body.number === 'string' && body.number.trim()
        ? body.number.trim()
        : `${String(body.category || 'PROP').replace(/\s+/g, '-').toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const plot = await this.prisma.plot.create({
      data: {
        tenantId,
        colonyId: colony.id,
        number: autoNumber,
        colonyName: colony.name || body.colonyName || '',
        location: body.location ?? '',
        biswa: Number(body.biswa || 1),
        sizeSqFt: Number(body.sizeSqFt ?? body.areaSqFt ?? 1000),
        ratePerBiswa: Number(body.ratePerBiswa || 0),
        grossPrice: Number(body.grossPrice || body.price || 0),
        discount: Number(body.discount || 0),
        price: Number(body.price || 0),
        roadWidth: body.roadWidth || '30 Ft',
        dimensions: body.dimensions || '',
        frontFt: Number(body.frontFt || 0),
        depthFt: Number(body.depthFt || 0),
        facing: body.facing || 'East',
        landmark: body.landmark ?? body.description ?? '',
        familyZone: body.familyZone ?? body.category ?? '',
        amenities: Array.isArray(body.amenities) ? body.amenities : [],
        images: Array.isArray(body.images) ? body.images : [],
        status: typeof body.status === 'string' && body.status ? body.status.toUpperCase() : 'AVAILABLE',
        tokenAmount: Number(body.tokenAmount || 0),
      },
    });
    await this.verticals.syncColonyCounts(tenantId, plot.colonyId);
    return { success: true, data: { ...plot, _id: plot.id } };
  }

  @Put(['plotting/plots/:id', 'platform/plotting/plots/:id', 'kashi/plotting/plots/:id'])
  async updatePlotPut(@Param('id') id: string, @Body() body: Record<string, any>) {
    return this.updatePlot(id, body);
  }

  @Patch(['plotting/plots/:id', 'platform/plotting/plots/:id', 'kashi/plotting/plots/:id'])
  async updatePlot(@Param('id') id: string, @Body() body: Record<string, any>) {
    const data: Record<string, any> = {};
    if (body.colonyId !== undefined && body.colonyId) data.colonyId = String(body.colonyId);
    if (body.number !== undefined && String(body.number).trim()) data.number = String(body.number).trim();
    if (body.colonyName !== undefined) data.colonyName = String(body.colonyName || '');
    if (body.location !== undefined) data.location = String(body.location || '');
    if (body.biswa !== undefined) data.biswa = Number(body.biswa || 0);
    if (body.sizeSqFt !== undefined || body.areaSqFt !== undefined) {
      data.sizeSqFt = Number(body.sizeSqFt ?? body.areaSqFt ?? 0);
    }
    if (body.ratePerBiswa !== undefined) data.ratePerBiswa = Number(body.ratePerBiswa || 0);
    if (body.grossPrice !== undefined) data.grossPrice = Number(body.grossPrice || 0);
    if (body.discount !== undefined) data.discount = Number(body.discount || 0);
    if (body.price !== undefined) data.price = Number(body.price || 0);
    if (body.roadWidth !== undefined) data.roadWidth = String(body.roadWidth || '');
    if (body.dimensions !== undefined) data.dimensions = String(body.dimensions || '');
    if (body.frontFt !== undefined) data.frontFt = Number(body.frontFt || 0);
    if (body.depthFt !== undefined) data.depthFt = Number(body.depthFt || 0);
    if (body.facing !== undefined) data.facing = String(body.facing || 'East');
    if (body.landmark !== undefined || body.description !== undefined) {
      data.landmark = String(body.landmark ?? body.description ?? '');
    }
    if (body.familyZone !== undefined || body.category !== undefined) {
      data.familyZone = String(body.familyZone ?? body.category ?? '');
    }
    if (Array.isArray(body.amenities)) data.amenities = body.amenities;
    if (Array.isArray(body.images)) data.images = body.images;
    if (body.status !== undefined) data.status = String(body.status || 'AVAILABLE').toUpperCase();
    if (body.buyerName !== undefined) data.buyerName = String(body.buyerName || '');
    if (body.tokenAmount !== undefined) data.tokenAmount = Number(body.tokenAmount || 0);

    const updated = await this.prisma.plot.update({ where: { id }, data });
    await this.verticals.syncColonyCounts(updated.tenantId, updated.colonyId);
    return { success: true, data: updated };
  }

  @Delete(['plotting/plots/:id', 'platform/plotting/plots/:id', 'kashi/plotting/plots/:id'])
  async deletePlot(@Param('id') id: string) {
    const deleted = await this.prisma.plot.delete({ where: { id } });
    await this.verticals.syncColonyCounts(deleted.tenantId, deleted.colonyId);
    return { success: true };
  }

  @Public()
  @Post(['plotting/book', 'plotting/plots/:plotId/book', 'platform/plotting/book', 'kashi/plotting/book'])
  async bookPlot(@CurrentTenantId() tenantId: string, @Param('plotId') plotId: string, @Body() body: Record<string, any>) {
    const data = await this.verticals.createPlotBooking(tenantId, { ...body, plotId: body.plotId || plotId });
    const waMeta = await dispatchAdminWhatsApp(this.prisma, tenantId, {
      typeLabel: 'Plot Booking Request',
      referenceNo: data.id,
      customerName: data.buyerName,
      customerPhone: data.buyerPhone,
      title: `Plot Booking (${data.status})`,
      amount: Number(data.totalPrice || 0),
      notes: data.agentName ? `Agent: ${data.agentName}` : undefined,
    });
    return { success: true, data: { ...data, ...waMeta }, ...waMeta };
  }

  @Patch(['plotting/bookings/:id', 'platform/plotting/bookings/:id', 'kashi/plotting/bookings/:id'])
  async updatePlotBooking(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.verticals.updatePlotBooking(id, body) };
  }

  @Delete(['plotting/bookings/:id', 'platform/plotting/bookings/:id', 'kashi/plotting/bookings/:id'])
  async deletePlotBooking(@Param('id') id: string) {
    return { success: true, data: await this.verticals.deletePlotBooking(id) };
  }

  @Public()
  @Get(['plotting/bookings', 'platform/plotting/bookings', 'kashi/plotting/bookings'])
  async listPlotBookings(@CurrentTenantId() tenantId: string) {
    return {
      success: true,
      data: await this.prisma.plotBooking.findMany({
        where: { tenantId },
        include: { plot: true },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Get(['plotting/commissions', 'platform/plotting/commissions', 'kashi/plotting/commissions'])
  async getPlottingCommissions(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.verticals.getPlottingCommissions(tenantId) };
  }

  @Patch(['plotting/plots/:id/commission', 'platform/plotting/plots/:id/commission', 'kashi/plotting/plots/:id/commission'])
  async savePlotCommissionRule(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.verticals.savePlotCommissionRule(tenantId, id, body) };
  }

  @Post(['plotting/bookings/:id/commission', 'platform/plotting/bookings/:id/commission', 'kashi/plotting/bookings/:id/commission'])
  async upsertPlotBookingCommission(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.verticals.upsertPlotCommissionEntry(tenantId, id, body) };
  }

  // =========================================================================
  // 3. OFFICE & COMMERCIAL RENT + ELECTRICITY METER
  // =========================================================================
  @Public()
  @Get(['rent/floors', 'rental-floors', 'platform/rent/floors', 'kashi/rent/floors'])
  async listFloors(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.rentalFloor.findMany({ where: { tenantId }, include: { halls: true } }) };
  }

  @Post(['rent/floors', 'rental-floors', 'platform/rent/floors', 'kashi/rent/floors'])
  async createFloor(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.rentalFloor.create({
        data: {
          tenantId,
          name: body.name,
          code: body.code || `FLR-${Date.now().toString().slice(-4)}`,
          totalAreaSqFt: Number(body.totalAreaSqFt || 4000),
        },
      }),
    };
  }

  @Patch(['rent/floors/:id', 'rental-floors/:id', 'platform/rent/floors/:id', 'kashi/rent/floors/:id'])
  async updateFloor(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, halls: _h, ...safe } = body;
    return { success: true, data: await this.prisma.rentalFloor.update({ where: { id }, data: safe }) };
  }

  @Delete(['rent/floors/:id', 'rental-floors/:id', 'platform/rent/floors/:id', 'kashi/rent/floors/:id'])
  async deleteFloor(@Param('id') id: string) {
    await this.prisma.rentalFloor.delete({ where: { id } });
    return { success: true };
  }

  @Public()
  @Get(['rent/config', 'platform/rent/config', 'kashi/rent/config'])
  async getRentConfig(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.verticals.getRentConfig(tenantId) };
  }

  @Patch(['rent/config', 'platform/rent/config', 'kashi/rent/config'])
  async updateRentConfig(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.verticals.updateRentConfig(tenantId, body) };
  }

  @Post(['rent/owners', 'platform/rent/owners', 'kashi/rent/owners'])
  async createHouseOwner(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.verticals.saveHouseOwner(tenantId, body) };
  }

  @Patch(['rent/owners/:id', 'platform/rent/owners/:id', 'kashi/rent/owners/:id'])
  async updateHouseOwner(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.verticals.saveHouseOwner(tenantId, body, id) };
  }

  @Delete(['rent/owners/:id', 'platform/rent/owners/:id', 'kashi/rent/owners/:id'])
  async deleteHouseOwner(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.verticals.deleteHouseOwner(tenantId, id) };
  }

  @Public()
  @Post(['public/rent/apply', 'rent/apply'])
  async submitOnlineRentApplication(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const hall = body.hallId ? await this.prisma.commercialHall.findUnique({ where: { id: body.hallId } }) : null;
    const rentCfg = await this.verticals.getRentConfig(tenantId);
    const inq = await this.prisma.inquiry.create({
      data: {
        tenantId,
        inquiryNumber: `RNT-${Date.now().toString().slice(-6)}`,
        customerName: body.name || body.applicantName || 'Applicant',
        customerPhone: body.phone || '',
        customerEmail: body.email || '',
        serviceType: 'rent',
        serviceName: hall
          ? `${hall.title} (${hall.floorName || 'Floor'})`
          : body.officeName || body.serviceName || 'Office Rent Application',
        notes: JSON.stringify({
          hallId: hall?.id || body.hallId || '',
          floorName: hall?.floorName || body.floorName || '',
          monthlyRent: Number(hall?.monthlyRent ?? body.monthlyRent ?? 0),
          securityDeposit: Number(hall?.securityDeposit ?? body.securityDeposit ?? 0),
          ratePerUnit: rentCfg.defaultRatePerUnit,
          location: hall?.locationSpecs || body.location || '',
          landmark: hall?.landmark || body.landmark || '',
          ownerName: hall?.contactPerson || '',
          ownerPhone: hall?.contactPhone || '',
          moveInDate: body.moveInDate || '',
          businessPurpose: body.businessPurpose || body.notes || '',
        }),
        source: 'ONLINE_RENTAL_PORTAL',
        status: 'NEW',
      },
    });
    const waMeta = await dispatchAdminWhatsApp(this.prisma, tenantId, {
      typeLabel: 'Office / Floor Rent Application',
      referenceNo: inq.inquiryNumber,
      customerName: inq.customerName,
      customerPhone: inq.customerPhone,
      title: inq.serviceName,
      date: body.moveInDate || undefined,
      amount: Number(hall?.monthlyRent ?? body.monthlyRent ?? 0),
      address: hall?.locationSpecs || body.location || '',
      notes: body.businessPurpose || body.notes || '',
    });
    return { success: true, message: 'Online rent application submitted', data: { ...inq, ...waMeta }, ...waMeta };
  }

  @Get(['rent/applications', 'platform/rent/applications', 'kashi/rent/applications'])
  async listOnlineRentApplications(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.inquiry.findMany({
      where: { tenantId, serviceType: 'rent' },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: list };
  }

  @Post(['rent/applications/:id/approve', 'platform/rent/applications/:id/approve', 'kashi/rent/applications/:id/approve'])
  async approveRentApplication(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const inq = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!inq) return { success: false, message: 'Application not found' };
    let meta: Record<string, any> = {};
    try {
      meta = JSON.parse(inq.notes || '{}');
    } catch {
      meta = { notes: inq.notes };
    }
    const rentCfg = await this.verticals.getRentConfig(tenantId);
    const rate = Number(body.meterUnitRate ?? meta.ratePerUnit ?? rentCfg.defaultRatePerUnit ?? 10);
    const startReading = Number(body.startingReading ?? 0);

    const lease = await this.prisma.rentalLease.create({
      data: {
        tenantId,
        houseName: body.houseName || inq.serviceName,
        propertyType: body.propertyType || 'OFFICE',
        location: [meta.floorName, meta.location, meta.landmark].filter(Boolean).join(' • '),
        tenantName: inq.customerName,
        tenantPhone: inq.customerPhone,
        tenantEmail: inq.customerEmail,
        bookingDate: new Date().toISOString().split('T')[0],
        checkInDate: body.checkInDate || meta.moveInDate || new Date().toISOString().split('T')[0],
        monthlyRent: Number(body.monthlyRent ?? meta.monthlyRent ?? 0),
        securityDeposit: Number(body.securityDeposit ?? meta.securityDeposit ?? 0),
        advancePaid: Number(body.advancePaid ?? 0),
        meterUnitRate: rate,
        electricityBillingCycle: {
          previousReading: startReading,
          currentReading: startReading,
          unitsConsumed: 0,
          ratePerUnit: rate,
          ownerName: meta.ownerName || '',
          ownerPhone: meta.ownerPhone || '',
          floorName: meta.floorName || '',
          landmark: meta.landmark || '',
          history: [],
        },
        features: [
          meta.floorName ? `Floor: ${meta.floorName}` : '',
          meta.landmark ? `Landmark: ${meta.landmark}` : '',
          meta.ownerName ? `Owner: ${meta.ownerName}` : '',
        ].filter(Boolean),
        status: 'ACTIVE_LEASE',
      },
    });

    if (meta.hallId) {
      await this.prisma.commercialHall.update({
        where: { id: meta.hallId },
        data: { status: 'LEASED' },
      }).catch(() => undefined);
    }

    await this.prisma.inquiry.update({
      where: { id },
      data: { status: 'CONVERTED' },
    });

    return { success: true, data: lease };
  }

  @Public()
  @Get(['rent/halls', 'platform/rent/halls', 'kashi/rent/halls'])
  async listHalls(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.commercialHall.findMany({ where: { tenantId }, include: { floor: true } }) };
  }

  @Post(['rent/halls', 'platform/rent/halls', 'kashi/rent/halls'])
  async createHall(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const floor = body.floorId
      ? await this.prisma.rentalFloor.findUnique({ where: { id: body.floorId } })
      : await this.prisma.rentalFloor.findFirst({ where: { tenantId } });
    return {
      success: true,
      data: await this.prisma.commercialHall.create({
        data: {
          tenantId,
          floorId: floor?.id || body.floorId,
          title: body.title,
          floorName: floor?.name || body.floorName || '',
          lengthFt: Number(body.lengthFt || 0),
          widthFt: Number(body.widthFt || 0),
          heightFt: Number(body.heightFt || 12),
          totalCarpetSqFt: Number(body.totalCarpetSqFt || Number(body.lengthFt || 0) * Number(body.widthFt || 0)),
          monthlyRent: Number(body.monthlyRent || 0),
          securityDeposit: Number(body.securityDeposit || 0),
          locationSpecs: body.locationSpecs || '',
          landmark: body.landmark || '',
          amenities: body.amenities || [],
          contactPerson: body.contactPerson || '',
          contactPhone: body.contactPhone || '',
          photos: body.photos || [],
          status: body.status || 'AVAILABLE_FOR_LEASE',
        },
      }),
    };
  }

  @Patch(['rent/halls/:id', 'platform/rent/halls/:id', 'kashi/rent/halls/:id'])
  async updateHall(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, floor: _f, ...safe } = body;
    return { success: true, data: await this.prisma.commercialHall.update({ where: { id }, data: safe }) };
  }

  @Delete(['rent/halls/:id', 'platform/rent/halls/:id', 'kashi/rent/halls/:id'])
  async deleteHall(@Param('id') id: string) {
    await this.prisma.commercialHall.delete({ where: { id } });
    return { success: true };
  }

  @Public()
  @Get(['rent/assets', 'rent/leases', 'rent/houses', 'platform/rent/assets', 'platform/rent/leases', 'kashi/rent/assets', 'kashi/rent/leases'])
  async listRentalLeases(@CurrentTenantId() tenantId: string, @Query('propertyType') propertyType?: string) {
    const leases = await this.prisma.rentalLease.findMany({
      where: { tenantId, ...(propertyType ? { propertyType } : {}) },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: { total: leases.length, assets: leases, leases } };
  }

  @Post(['rent/leases', 'rent/houses', 'platform/rent/leases', 'kashi/rent/leases'])
  async createLease(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const lease = await this.prisma.rentalLease.create({
      data: {
        tenantId,
        houseName: body.houseName || body.name,
        propertyType: body.propertyType || 'OFFICE',
        location: body.location || '',
        tenantName: body.tenantName || '',
        tenantPhone: body.tenantPhone || '',
        tenantEmail: body.tenantEmail || '',
        bookingDate: body.bookingDate || new Date().toISOString().split('T')[0],
        checkInDate: body.checkInDate || new Date().toISOString().split('T')[0],
        bookingMonth: body.bookingMonth || '',
        monthlyRent: Number(body.monthlyRent || 0),
        securityDeposit: Number(body.securityDeposit || 0),
        advancePaid: Number(body.advancePaid || 0),
        meterUnitRate: Number(body.meterUnitRate || 10),
        electricityBillingCycle: body.electricityBillingCycle || { previousReading: 0, currentReading: 0, unitsConsumed: 0, history: [] },
        features: body.features || [],
        status: body.status || 'ACTIVE_LEASE',
      },
    });
    return { success: true, data: lease };
  }

  @Patch(['rent/leases/:id', 'platform/rent/leases/:id', 'kashi/rent/leases/:id'])
  async updateLease(@Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.rentalLease.findUnique({ where: { id } });
    const data: Record<string, any> = {};
    if (body.houseName !== undefined) data.houseName = String(body.houseName || '');
    if (body.propertyType !== undefined) data.propertyType = String(body.propertyType || 'OFFICE');
    if (body.location !== undefined) data.location = String(body.location || '');
    if (body.tenantName !== undefined) data.tenantName = String(body.tenantName || '');
    if (body.tenantPhone !== undefined) data.tenantPhone = String(body.tenantPhone || '');
    if (body.tenantEmail !== undefined) data.tenantEmail = String(body.tenantEmail || '');
    if (body.bookingDate !== undefined) data.bookingDate = String(body.bookingDate || '');
    if (body.checkInDate !== undefined) data.checkInDate = String(body.checkInDate || '');
    if (body.monthlyRent !== undefined) data.monthlyRent = Number(body.monthlyRent || 0);
    if (body.securityDeposit !== undefined) data.securityDeposit = Number(body.securityDeposit || 0);
    if (body.advancePaid !== undefined) data.advancePaid = Number(body.advancePaid || 0);
    if (body.meterUnitRate !== undefined) data.meterUnitRate = Number(body.meterUnitRate || 10);
    if (body.status !== undefined) data.status = String(body.status || 'ACTIVE').toUpperCase();

    const prevCycle = ((existing?.electricityBillingCycle || {}) as Record<string, any>);
    if (body.electricityBillingCycle && typeof body.electricityBillingCycle === 'object') {
      data.electricityBillingCycle = { ...prevCycle, ...body.electricityBillingCycle };
    }
    if (body.startingReading !== undefined && body.startingReading !== '') {
      const reading = Number(body.startingReading);
      const baseCycle = (data.electricityBillingCycle || prevCycle) as Record<string, any>;
      data.electricityBillingCycle = {
        ...baseCycle,
        previousReading: reading,
        currentReading: reading,
        ratePerUnit: data.meterUnitRate ?? baseCycle.ratePerUnit ?? existing?.meterUnitRate ?? 10,
      };
    }

    return { success: true, data: await this.prisma.rentalLease.update({ where: { id }, data }) };
  }

  @Delete(['rent/leases/:id', 'platform/rent/leases/:id', 'kashi/rent/leases/:id'])
  async deleteLease(@Param('id') id: string) {
    await this.prisma.rentalLease.delete({ where: { id } });
    return { success: true };
  }

  @Post(['rent/leases/:id/electricity', 'platform/rent/leases/:id/electricity', 'kashi/rent/leases/:id/electricity'])
  async recordElectricity(
    @Param('id') id: string,
    @Body()
    body: {
      month?: string;
      previousReading?: number;
      currentReading: number;
      ratePerUnit?: number;
      fixedCharge?: number;
      paymentStatus?: string;
      notes?: string;
    },
  ) {
    return { success: true, data: await this.verticals.recordRentalElectricityReading(id, body) };
  }

  @Patch(['rent/leases/:id/electricity/:entryId', 'platform/rent/leases/:id/electricity/:entryId', 'kashi/rent/leases/:id/electricity/:entryId'])
  async toggleElectricityPayment(
    @Param('id') id: string,
    @Param('entryId') entryId: string,
    @Body() body: { paymentStatus?: string },
  ) {
    return { success: true, data: await this.verticals.toggleRentalElectricityPayment(id, entryId, body?.paymentStatus) };
  }

  @Post(['rent/leases/:id/payments', 'platform/rent/leases/:id/payments', 'kashi/rent/leases/:id/payments'])
  async recordLeasePayment(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.verticals.recordLeaseRentPayment(id, body) };
  }

  // =========================================================================
  // 4. RB SOFTWARE HUB, PROJECTS, INQUIRIES & INTERNSHIPS
  // =========================================================================
  @Public()
  @Get(['software/overview', 'platform/software/overview', 'kashi/software/overview'])
  async getSoftwareOverview(@CurrentTenantId() tenantId: string) {
    const [categories, services, projects, internships] = await Promise.all([
      this.prisma.softwareCategory.findMany({ where: { tenantId } }),
      this.prisma.softwareService.findMany({ where: { tenantId } }),
      this.prisma.softwareProject.findMany({
        where: { tenantId },
        include: { category: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.internshipProgram.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }),
    ]);
    return {
      success: true,
      data: {
        categories,
        services,
        projects: projects.map((p) => ({
          ...p,
          price: Number(p.price || 0),
          discount: Number(p.discount || 0),
          amcFee: Number(p.amcFee || 0),
        })),
        internships: internships.map((i) => ({
          ...i,
          feeOrStipend: Number(i.feeOrStipend || 0),
          fee: Number(i.feeOrStipend || 0),
        })),
      },
    };
  }

  @Public()
  @Get(['software/categories', 'platform/software/categories', 'kashi/software/categories'])
  async listSoftwareCategories(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.softwareCategory.findMany({ where: { tenantId } }) };
  }

  @Post(['software/categories', 'platform/software/categories', 'kashi/software/categories'])
  async createSoftwareCategory(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.softwareCategory.create({
        data: {
          tenantId,
          name: body.name,
          slug: (body.slug || body.name).toLowerCase().replace(/[^a-z0-9-]/g, '-'),
          icon: body.icon || 'Globe',
          description: body.description || '',
        },
      }),
    };
  }

  @Public()
  @Get(['software/services', 'platform/software/services', 'kashi/software/services'])
  async listSoftwareServices(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.softwareService.findMany({ where: { tenantId } }) };
  }

  @Post(['software/services', 'platform/software/services', 'kashi/software/services'])
  async createSoftwareService(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.softwareService.create({
        data: {
          tenantId,
          name: body.name,
          priceRange: body.priceRange || '',
          description: body.description || '',
          imageUrl: body.imageUrl || '',
          features: Array.isArray(body.features) ? body.features : [],
          approxTime: body.approxTime || '2–6 Weeks',
          techStack: body.techStack || 'Next.js, NestJS & PostgreSQL',
        },
      }),
    };
  }

  @Patch(['software/services/:id', 'platform/software/services/:id', 'kashi/software/services/:id'])
  async updateSoftwareService(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _id, _id: _mi, tenantId: _t, ...safe } = body;
    return {
      success: true,
      data: await this.prisma.softwareService.update({
        where: { id },
        data: {
          ...safe,
          ...(safe.features !== undefined ? { features: Array.isArray(safe.features) ? safe.features : [] } : {}),
        },
      }),
    };
  }

  @Delete(['software/services/:id', 'platform/software/services/:id', 'kashi/software/services/:id'])
  async deleteSoftwareService(@Param('id') id: string) {
    await this.prisma.softwareService.delete({ where: { id } });
    return { success: true };
  }

  @Public()
  @Get(['software/projects', 'platform/software/projects', 'kashi/software/projects'])
  async listSoftwareProjects(@CurrentTenantId() tenantId: string) {
    return {
      success: true,
      data: await this.prisma.softwareProject.findMany({
        where: { tenantId },
        include: { category: true },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  private normalizeUrl(raw?: string): string {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (/^https?:\/\//i.test(val) || val.startsWith('/')) return val;
    return `https://${val}`;
  }

  private normalizeStringList(raw: unknown): string[] {
    if (Array.isArray(raw)) return raw.map((x) => String(x || '').trim()).filter(Boolean);
    if (typeof raw === 'string') return raw.split(',').map((s) => s.trim()).filter(Boolean);
    return [];
  }

  @Post(['software/projects', 'platform/software/projects', 'kashi/software/projects'])
  async createSoftwareProject(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const redirectUrl = this.normalizeUrl(body.redirectUrl || body.domainName);
    const domainName =
      String(body.domainName || '').trim() ||
      redirectUrl.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    return {
      success: true,
      data: await this.prisma.softwareProject.create({
        data: {
          tenantId,
          name: String(body.name || 'Custom Software Project').trim(),
          categoryId: body.categoryId || null,
          categoryName: body.categoryName || 'Enterprise SaaS',
          services: this.normalizeStringList(body.services),
          description: body.description || '',
          features: this.normalizeStringList(body.features),
          licenseType: body.licenseType || 'SaaS Subscription',
          price: Number(body.price || 0),
          discount: Number(body.discount || 0),
          amcFee: Number(body.amcFee || 0),
          clientIndustry: body.clientIndustry || '',
          domainName,
          hostingProvider: body.hostingProvider || 'Cloud Next.js + PostgreSQL',
          status: body.status || 'LIVE_PRODUCTION',
          redirectUrl,
          imageUrl: body.imageUrl || '',
        },
      }),
    };
  }

  @Put(['software/projects/:id', 'platform/software/projects/:id', 'kashi/software/projects/:id'])
  async updateSoftwareProjectPut(@Param('id') id: string, @Body() body: Record<string, any>) {
    return this.updateSoftwareProject(id, body);
  }

  @Patch(['software/projects/:id', 'platform/software/projects/:id', 'kashi/software/projects/:id'])
  async updateSoftwareProject(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _id, _id: _mi, category: _c, tenant: _t, tenantId: _tid, ...rest } = body;
    const safe: Record<string, any> = { ...rest };
    if (safe.price !== undefined) safe.price = Number(safe.price || 0);
    if (safe.discount !== undefined) safe.discount = Number(safe.discount || 0);
    if (safe.amcFee !== undefined) safe.amcFee = Number(safe.amcFee || 0);
    if (safe.services !== undefined) safe.services = this.normalizeStringList(safe.services);
    if (safe.features !== undefined) safe.features = this.normalizeStringList(safe.features);
    if (safe.redirectUrl !== undefined) safe.redirectUrl = this.normalizeUrl(safe.redirectUrl);
    return { success: true, data: await this.prisma.softwareProject.update({ where: { id }, data: safe }) };
  }

  @Delete(['software/projects/:id', 'platform/software/projects/:id', 'kashi/software/projects/:id'])
  async deleteSoftwareProject(@Param('id') id: string) {
    await this.prisma.softwareProject.delete({ where: { id } });
    return { success: true };
  }

  @Get(['software/inquiries', 'platform/software/inquiries', 'kashi/software/inquiries'])
  async listSoftwareInquiries(@CurrentTenantId() tenantId: string) {
    return {
      success: true,
      data: await this.prisma.softwareInquiry.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }),
    };
  }

  @Public()
  @Post(['software/inquiries', 'platform/software/inquiries', 'kashi/software/inquiries'])
  async createSoftwareInquiry(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.softwareInquiry.create({
        data: {
          tenantId,
          inquiryCode: `SW-INQ-${Date.now().toString().slice(-4)}`,
          clientName: body.clientName || body.name,
          phone: body.phone || body.clientPhone || '',
          email: body.email || body.clientEmail || '',
          address: body.address || body.customerAddress || '',
          projectType: body.projectType || 'Web / SaaS Application',
          budget: body.budget || '',
          details: [body.address ? `Address: ${body.address}` : '', body.details || body.requirements || ''].filter(Boolean).join(' | '),
        },
      }),
    };
  }

  @Patch(['software/inquiries/:id', 'platform/software/inquiries/:id', 'kashi/software/inquiries/:id'])
  async updateSoftwareInquiry(@Param('id') id: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.softwareInquiry.update({
        where: { id },
        data: {
          ...(body.clientName !== undefined ? { clientName: String(body.clientName) } : {}),
          ...(body.phone !== undefined ? { phone: String(body.phone) } : {}),
          ...(body.email !== undefined ? { email: String(body.email) } : {}),
          ...(body.address !== undefined ? { address: String(body.address) } : {}),
          ...(body.projectType !== undefined ? { projectType: String(body.projectType) } : {}),
          ...(body.budget !== undefined ? { budget: String(body.budget) } : {}),
          ...(body.details !== undefined ? { details: String(body.details) } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
        },
      }),
    };
  }

  @Delete(['software/inquiries/:id', 'platform/software/inquiries/:id', 'kashi/software/inquiries/:id'])
  async deleteSoftwareInquiry(@Param('id') id: string) {
    await this.prisma.softwareInquiry.delete({ where: { id } });
    return { success: true };
  }

  @Public()
  @Get(['software/internships', 'platform/software/internships', 'kashi/software/internships'])
  async listInternships(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.internshipProgram.findMany({ where: { tenantId } }) };
  }

  @Post(['software/internships', 'platform/software/internships', 'kashi/software/internships'])
  async createInternship(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.internshipProgram.create({
        data: {
          tenantId,
          title: body.title,
          trackType: body.trackType || '6-Month Industrial Training',
          techStack: body.techStack || [],
          pricingModel: body.pricingModel || 'Free Training',
          feeOrStipend: Number(body.feeOrStipend || 0),
          durationLabel: body.durationLabel || '6 Months',
          description: body.description || '',
          syllabus: body.syllabus || [],
        },
      }),
    };
  }

  @Get(['software/contracts', 'platform/software/contracts', 'kashi/software/contracts'])
  async listContracts(@CurrentTenantId() tenantId: string) {
    return {
      success: true,
      data: await this.prisma.internContract.findMany({ where: { tenantId }, include: { program: true } }),
    };
  }

  @Post(['software/contracts', 'platform/software/contracts', 'kashi/software/contracts'])
  async createContract(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.internContract.create({
        data: {
          tenantId,
          programId: body.programId || null,
          internName: body.internName,
          phone: body.phone || '',
          email: body.email || '',
          college: body.college || '',
          degree: body.degree || '',
          stipendOrFee: Number(body.stipendOrFee || 0),
          notes: body.notes || '',
        },
      }),
    };
  }
}

