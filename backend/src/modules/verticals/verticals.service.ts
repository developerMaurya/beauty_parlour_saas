import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AppCacheService } from '../../common/cache/cache.service';

@Injectable()
export class VerticalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: AppCacheService,
  ) {}

  // ── 1. JAY GURUDEV EVENTS & COMBO PACKAGES ───────────────────────────────
  async listEventCatalog(tenantId: string, itemType?: string) {
    const cacheKey = `events:catalog:${tenantId}:${itemType || 'ALL'}`;
    const cached = await this.cache.get<any[]>(cacheKey);
    if (cached) return cached;

    const items = await this.prisma.eventCatalogItem.findMany({
      where: { tenantId, ...(itemType ? { itemType: itemType.toUpperCase() } : {}) },
      include: {
        packageItems: { include: { service: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const mapped = items.map((item) => ({
      ...item,
      _id: item.id,
      rate: Number(item.rate || 0),
      discount: Number(item.discount || 0),
      finalPrice: Number(item.finalPrice || 0),
      includedServiceIds: item.packageItems.map((pi) => pi.service.id),
      includedServices: item.packageItems.map((pi) => ({
        id: pi.service.id,
        _id: pi.service.id,
        name: pi.service.name,
        categoryName: pi.service.categoryName,
        rate: Number(pi.service.rate || 0),
        discount: Number(pi.service.discount || 0),
        finalPrice: Number(pi.service.finalPrice || 0),
        description: pi.service.description,
      })),
    }));
    await this.cache.set(cacheKey, mapped, 60);
    return mapped;
  }

  async createEventCatalogItem(tenantId: string, body: Record<string, any>) {
    const rate = Number(body.rate ?? body.price ?? 0);
    const discount = Number(body.discount ?? 0);
    const finalPrice = Number(body.finalPrice ?? Math.max(0, rate - discount));
    const serviceIds: string[] = Array.isArray(body.includedServiceIds)
      ? body.includedServiceIds
      : Array.isArray(body.includedServices)
        ? body.includedServices.map((s: any) => (typeof s === 'string' ? s : s.id || s._id)).filter(Boolean)
        : [];

    const created = await this.prisma.$transaction(async (tx) => {
      const item = await tx.eventCatalogItem.create({
        data: {
          tenantId,
          itemType: (body.itemType || 'EVENT').toUpperCase(),
          name: body.name,
          category: body.category || 'STAGE_DECORATION',
          categoryName: body.categoryName || 'Stage Decoration & Setup',
          description: body.description || '',
          features: Array.isArray(body.features) ? body.features : [],
          rate,
          discount,
          finalPrice,
          showPrice: body.showPrice !== false,
          imageUrl: body.imageUrl || '',
          status: (body.status || 'ACTIVE').toUpperCase(),
          setupTime: body.setupTime || '4-6 Hours',
          crewSize: body.crewSize || '6 Crew Members',
          advanceRequired: body.advanceRequired || '40% Advance',
        },
      });

      if (serviceIds.length > 0) {
        await tx.eventPackageItem.createMany({
          data: serviceIds.map((serviceId) => ({ packageId: item.id, serviceId })),
          skipDuplicates: true,
        });
      }

      return item;
    });

    await this.invalidateEventCatalogCache(tenantId);
    return {
      ...created,
      _id: created.id,
      rate: Number(created.rate || 0),
      discount: Number(created.discount || 0),
      finalPrice: Number(created.finalPrice || 0),
    };
  }

  async invalidateEventCatalogCache(tenantId: string) {
    await Promise.all([
      this.cache.del(`events:catalog:${tenantId}:ALL`),
      this.cache.del(`events:catalog:${tenantId}:EVENT`),
      this.cache.del(`events:catalog:${tenantId}:PACKAGE`),
    ]);
  }

  async invalidatePlottingCache(tenantId: string) {
    await this.cache.del(`plotting:colonies:${tenantId}`);
  }

  async updateEventCatalogItem(tenantId: string, id: string, body: Record<string, any>) {
    const existing = await this.prisma.eventCatalogItem.findFirst({
      where: { id, tenantId },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Event catalog item not found.');

    const serviceIds: string[] | null = Array.isArray(body.includedServiceIds)
      ? body.includedServiceIds
      : Array.isArray(body.includedServices)
        ? body.includedServices.map((s: any) => (typeof s === 'string' ? s : s.id || s._id)).filter(Boolean)
        : null;

    const updated = await this.prisma.$transaction(async (tx) => {
      const item = await tx.eventCatalogItem.update({
        where: { id: existing.id },
        data: {
          ...(body.itemType !== undefined ? { itemType: String(body.itemType).toUpperCase() } : {}),
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.category !== undefined ? { category: body.category } : {}),
          ...(body.categoryName !== undefined ? { categoryName: body.categoryName } : {}),
          ...(body.description !== undefined ? { description: body.description } : {}),
          ...(body.features !== undefined ? { features: body.features } : {}),
          ...(body.rate !== undefined || body.price !== undefined ? { rate: Number(body.rate ?? body.price) } : {}),
          ...(body.discount !== undefined ? { discount: Number(body.discount) } : {}),
          ...(body.finalPrice !== undefined ? { finalPrice: Number(body.finalPrice) } : {}),
          ...(body.showPrice !== undefined ? { showPrice: Boolean(body.showPrice) } : {}),
          ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl } : {}),
          ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
          ...(body.setupTime !== undefined ? { setupTime: body.setupTime } : {}),
          ...(body.crewSize !== undefined ? { crewSize: body.crewSize } : {}),
          ...(body.advanceRequired !== undefined ? { advanceRequired: body.advanceRequired } : {}),
        },
      });

      if (serviceIds !== null) {
        await tx.eventPackageItem.deleteMany({ where: { packageId: existing.id } });
        if (serviceIds.length > 0) {
          await tx.eventPackageItem.createMany({
            data: serviceIds.map((serviceId) => ({ packageId: existing.id, serviceId })),
            skipDuplicates: true,
          });
        }
      }
      return item;
    });

    await this.invalidateEventCatalogCache(updated.tenantId);
    return {
      ...updated,
      _id: updated.id,
      rate: Number(updated.rate || 0),
      discount: Number(updated.discount || 0),
      finalPrice: Number(updated.finalPrice || 0),
    };
  }

  async createEventBooking(tenantId: string, body: Record<string, any>) {
    const totalAmount = Number(body.totalAmount || body.budget || 0);
    const advancePaid = Number(body.advancePaid || body.paidAmount || 0);
    const balanceAmount = Math.max(0, totalAmount - advancePaid);
    const crewAssignments = Array.isArray(body.crewAssignments) ? body.crewAssignments : [];
    const materialUsage = Array.isArray(body.materialUsage) ? body.materialUsage : [];
    const addOnCharges = Array.isArray(body.addOnCharges) ? body.addOnCharges : [];
    const crewCost = crewAssignments.reduce((s: number, c: any) => s + Number(c?.amountPaid || c?.wage || 0), 0);
    const materialCost = materialUsage.reduce((s: number, m: any) => s + Number(m?.amount || m?.cost || 0), 0);
    const expensesTotal = body.expensesTotal !== undefined ? Number(body.expensesTotal) : crewCost + materialCost;
    const netProfit = totalAmount - expensesTotal;

    const booking = await this.prisma.eventBooking.create({
      data: {
        tenantId,
        bookingNumber: `EVT-${Date.now().toString().slice(-6)}`,
        customerName: body.customerName || body.clientName || 'Event Host',
        customerPhone: body.customerPhone || body.phone || '',
        customerEmail: body.customerEmail || body.email || '',
        catalogItemId: body.catalogItemId || null,
        itemName: body.itemName || body.packageName || body.eventName || 'Event Decor Package',
        itemType: body.itemType || 'PACKAGE',
        eventDate: body.eventDate || new Date().toISOString().split('T')[0],
        paymentDate: body.paymentDate || new Date().toISOString().split('T')[0],
        venue: body.venue || 'Varanasi Venue',
        totalAmount,
        advancePaid,
        balanceAmount,
        expensesTotal,
        netProfit,
        crewAssignments,
        materialUsage,
        addOnCharges,
        paymentMode: (body.paymentMode || 'CASH').toUpperCase(),
        status: body.status || 'CONFIRMED',
        notes: body.notes || '',
      },
    });
    return { ...booking, _id: booking.id };
  }

  // ── 2. REAL ESTATE PLOTTING / KASHIPLOT ──────────────────────────────────
  async syncColonyCounts(tenantId: string, colonyId: string) {
    if (!colonyId) return;
    const plots = await this.prisma.plot.findMany({ where: { tenantId, colonyId } });
    const totalPlots = plots.length;
    const availablePlots = plots.filter((p) => p.status === 'AVAILABLE').length;
    const bookedPlots = plots.filter((p) => p.status === 'BOOKED').length;
    const soldPlots = plots.filter((p) => p.status === 'SOLD').length;
    await this.prisma.colony.update({
      where: { id: colonyId },
      data: { totalPlots, availablePlots, bookedPlots, soldPlots },
    });
    await this.cache.del(`plotting:colonies:${tenantId}`);
  }

  async listColoniesWithPlots(tenantId: string) {
    const cacheKey = `plotting:colonies:${tenantId}`;
    const cached = await this.cache.get<any[]>(cacheKey);
    if (cached) return cached;

    const colonies = await this.prisma.colony.findMany({
      where: { tenantId },
      include: { plots: { orderBy: { number: 'asc' } } },
      orderBy: { createdAt: 'asc' },
    });
    const mapped = colonies.map((c) => ({ ...c, _id: c.id }));
    await this.cache.set(cacheKey, mapped, 60);
    return mapped;
  }

  async createPlotBooking(tenantId: string, body: Record<string, any>) {
    const plot = await this.prisma.plot.findUnique({ where: { id: body.plotId } });
    if (!plot) throw new NotFoundException('Plot not found');

    const totalPrice = Number(body.totalPrice ?? plot.price);
    const tokenPaid = Number(body.tokenPaid ?? plot.tokenAmount);
    const nextStatus = String(body.status || 'BOOKED').toUpperCase();

    const booking = await this.prisma.$transaction(async (tx) => {
      const createdBooking = await tx.plotBooking.create({
        data: {
          tenantId,
          plotId: plot.id,
          buyerName: body.buyerName,
          buyerPhone: body.buyerPhone || '',
          buyerEmail: body.buyerEmail || '',
          agentName: body.agentName || '',
          totalPrice,
          tokenPaid,
          balanceAmount: Math.max(0, totalPrice - tokenPaid),
          emiMonths: Number(body.emiMonths || 0),
          status: nextStatus,
        },
      });

      await tx.plot.update({
        where: { id: plot.id },
        data: { status: nextStatus, buyerName: body.buyerName },
      });

      return createdBooking;
    });

    await this.syncColonyCounts(tenantId, plot.colonyId);

    if (body.agentName || body.commissionRate !== undefined || body.commissionAmount !== undefined) {
      await this.upsertPlotCommissionEntry(tenantId, booking.id, {
        plotId: plot.id,
        plotNumber: plot.number,
        colonyName: plot.colonyName,
        buyerName: booking.buyerName,
        totalPrice,
        agentStaffId: body.agentStaffId || '',
        agentName: body.agentName || '',
        commissionType: body.commissionType || 'PERCENT',
        commissionRate: Number(body.commissionRate ?? 2),
        commissionAmount: body.commissionAmount !== undefined ? Number(body.commissionAmount) : undefined,
        paidAmount: Number(body.commissionPaid || 0),
        notes: body.commissionNotes || '',
      });
    }

    return booking;
  }

  async getPlottingCommissions(tenantId: string) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const comm = (extra.plottingCommissions || {}) as Record<string, any>;
    return {
      plotRules: (comm.plotRules || {}) as Record<string, any>,
      ledger: Array.isArray(comm.ledger) ? comm.ledger : [],
    };
  }

  async savePlotCommissionRule(tenantId: string, plotId: string, body: Record<string, any>) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const comm = (extra.plottingCommissions || {}) as Record<string, any>;
    const plotRules = { ...(comm.plotRules || {}) };
    plotRules[plotId] = {
      commissionType: String(body.commissionType || 'PERCENT').toUpperCase(),
      rate: Number(body.rate ?? body.commissionRate ?? 2),
      defaultAgentId: body.defaultAgentId || '',
      defaultAgentName: body.defaultAgentName || '',
      updatedAt: new Date().toISOString(),
    };
    const nextComm = { ...comm, plotRules, ledger: Array.isArray(comm.ledger) ? comm.ledger : [] };
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, plottingCommissions: nextComm } },
      create: { tenantId, businessName: 'Kashi Service', extra: { plottingCommissions: nextComm } },
    });
    return nextComm;
  }

  async upsertPlotCommissionEntry(tenantId: string, bookingId: string, body: Record<string, any>) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const comm = (extra.plottingCommissions || {}) as Record<string, any>;
    const ledger: any[] = Array.isArray(comm.ledger) ? [...comm.ledger] : [];
    const plotRule = (comm.plotRules || {})[body.plotId || ''];

    const commissionType = String(body.commissionType || plotRule?.commissionType || 'PERCENT').toUpperCase();
    const rate = Number(body.commissionRate ?? plotRule?.rate ?? 2);
    const totalPrice = Number(body.totalPrice || 0);
    const commissionAmount =
      body.commissionAmount !== undefined
        ? Number(body.commissionAmount)
        : commissionType === 'FLAT'
          ? rate
          : Number(((totalPrice * rate) / 100).toFixed(2));
    const idx = ledger.findIndex((x) => x.bookingId === bookingId);
    const prevPaid = idx >= 0 ? Number(ledger[idx].paidAmount || 0) : 0;
    const paidAmount =
      body.addPayment !== undefined
        ? prevPaid + Number(body.addPayment || 0)
        : body.paidAmount !== undefined
          ? Number(body.paidAmount)
          : prevPaid;
    const balanceCommission = Math.max(0, commissionAmount - paidAmount);
    const status = balanceCommission <= 0 && commissionAmount > 0 ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'PENDING';

    const entry = {
      ...(idx >= 0 ? ledger[idx] : {}),
      bookingId,
      plotId: body.plotId ?? ledger[idx]?.plotId ?? '',
      plotNumber: body.plotNumber ?? ledger[idx]?.plotNumber ?? '',
      colonyName: body.colonyName ?? ledger[idx]?.colonyName ?? '',
      buyerName: body.buyerName ?? ledger[idx]?.buyerName ?? '',
      totalPrice,
      agentStaffId: body.agentStaffId ?? ledger[idx]?.agentStaffId ?? '',
      agentName: body.agentName ?? ledger[idx]?.agentName ?? 'Agent',
      commissionType,
      rate,
      commissionAmount,
      paidAmount,
      balanceCommission,
      status,
      notes: body.notes ?? ledger[idx]?.notes ?? '',
      updatedAt: new Date().toISOString(),
    };

    if (idx >= 0) ledger[idx] = entry;
    else ledger.unshift(entry);

    const nextComm = { plotRules: comm.plotRules || {}, ledger };
    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, plottingCommissions: nextComm } },
      create: { tenantId, businessName: 'Kashi Service', extra: { plottingCommissions: nextComm } },
    });
    return entry;
  }

  async updatePlotBooking(id: string, body: Record<string, any>) {
    const existing = await this.prisma.plotBooking.findUnique({ where: { id }, include: { plot: true } });
    if (!existing) throw new NotFoundException('Plot booking not found');

    const totalPrice = Number(body.totalPrice ?? existing.totalPrice);
    const tokenPaid = Number(body.tokenPaid ?? existing.tokenPaid);
    const balanceAmount = Math.max(0, totalPrice - tokenPaid);
    const nextStatus = String(body.status || existing.status).toUpperCase();

    const updated = await this.prisma.plotBooking.update({
      where: { id },
      data: {
        ...(body.buyerName !== undefined ? { buyerName: body.buyerName } : {}),
        ...(body.buyerPhone !== undefined ? { buyerPhone: body.buyerPhone } : {}),
        ...(body.agentName !== undefined ? { agentName: body.agentName } : {}),
        tokenPaid,
        balanceAmount,
        ...(body.emiMonths !== undefined ? { emiMonths: Number(body.emiMonths) } : {}),
        status: nextStatus,
      },
    });

    await this.prisma.plot.update({
      where: { id: existing.plotId },
      data: {
        status: nextStatus,
        ...(body.buyerName !== undefined ? { buyerName: body.buyerName } : {}),
      },
    });
    if (existing.plot?.colonyId) {
      await this.syncColonyCounts(existing.tenantId, existing.plot.colonyId);
    }
    return updated;
  }

  async deletePlotBooking(id: string) {
    const existing = await this.prisma.plotBooking.findUnique({ where: { id }, include: { plot: true } });
    if (!existing) return { deleted: true };
    await this.prisma.plotBooking.delete({ where: { id } });
    await this.prisma.plot.update({
      where: { id: existing.plotId },
      data: { status: 'AVAILABLE', buyerName: '' },
    });
    if (existing.plot?.colonyId) {
      await this.syncColonyCounts(existing.tenantId, existing.plot.colonyId);
    }
    return { deleted: true };
  }

  // ── 3. OFFICE & COMMERCIAL RENT + HOUSE OWNERS + ELECTRICITY METER ──────
  async getRentConfig(tenantId: string) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const rentConfig = (extra.rentConfig || {}) as Record<string, any>;
    return {
      defaultRatePerUnit: Number(rentConfig.defaultRatePerUnit ?? 10),
      defaultFixedCharge: Number(rentConfig.defaultFixedCharge ?? 250),
      buildingLandmark: rentConfig.buildingLandmark || '',
      roadDirection: rentConfig.roadDirection || '',
      houseOwners: Array.isArray(rentConfig.houseOwners) ? rentConfig.houseOwners : [],
    };
  }

  async updateRentConfig(tenantId: string, body: Record<string, any>) {
    const config = await this.prisma.websiteConfig.findUnique({ where: { tenantId } });
    const extra = (config?.extra || {}) as Record<string, any>;
    const prevRent = (extra.rentConfig || {}) as Record<string, any>;

    const nextRate =
      body.defaultRatePerUnit !== undefined
        ? Number(body.defaultRatePerUnit)
        : Number(prevRent.defaultRatePerUnit ?? 10);

    const nextRentConfig = {
      ...prevRent,
      defaultRatePerUnit: nextRate,
      ...(body.defaultFixedCharge !== undefined ? { defaultFixedCharge: Number(body.defaultFixedCharge) } : {}),
      ...(body.buildingLandmark !== undefined ? { buildingLandmark: body.buildingLandmark } : {}),
      ...(body.roadDirection !== undefined ? { roadDirection: body.roadDirection } : {}),
      ...(body.houseOwners !== undefined ? { houseOwners: body.houseOwners } : {}),
    };

    await this.prisma.websiteConfig.upsert({
      where: { tenantId },
      update: { extra: { ...extra, rentConfig: nextRentConfig } },
      create: { tenantId, businessName: 'Kashi Service', extra: { rentConfig: nextRentConfig } },
    });

    if (body.applyToAllLeases && body.defaultRatePerUnit !== undefined) {
      await this.prisma.rentalLease.updateMany({
        where: { tenantId },
        data: { meterUnitRate: nextRate },
      });
    }

    return nextRentConfig;
  }

  async saveHouseOwner(tenantId: string, body: Record<string, any>, ownerId?: string) {
    const current = await this.getRentConfig(tenantId);
    const list: any[] = Array.isArray(current.houseOwners) ? [...current.houseOwners] : [];

    if (ownerId) {
      const idx = list.findIndex((o) => o.id === ownerId);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...body, id: ownerId, updatedAt: new Date().toISOString() };
      }
    } else {
      list.unshift({
        id: `OWN-${Date.now().toString().slice(-6)}`,
        ownerName: body.ownerName || 'Property Owner',
        phone: body.phone || '',
        email: body.email || '',
        buildingName: body.buildingName || '',
        address: body.address || '',
        landmark: body.landmark || '',
        roadDirection: body.roadDirection || '',
        pincode: body.pincode || '',
        notes: body.notes || '',
        createdAt: new Date().toISOString(),
      });
    }

    await this.updateRentConfig(tenantId, { houseOwners: list });
    return list;
  }

  async deleteHouseOwner(tenantId: string, ownerId: string) {
    const current = await this.getRentConfig(tenantId);
    const nextList = (current.houseOwners || []).filter((o: any) => o.id !== ownerId);
    await this.updateRentConfig(tenantId, { houseOwners: nextList });
    return nextList;
  }

  async recordRentalElectricityReading(
    id: string,
    body: {
      month?: string;
      date?: string;
      previousReading?: number;
      currentReading: number;
      ratePerUnit?: number;
      fixedCharge?: number;
      meterImageUrl?: string;
      paymentStatus?: string;
      notes?: string;
    },
  ) {
    const lease = await this.prisma.rentalLease.findUnique({ where: { id } });
    if (!lease) throw new NotFoundException('Rental lease not found');
    const prevCycle = (lease.electricityBillingCycle || {}) as Record<string, any>;
    const previousReading = Number(body.previousReading ?? prevCycle.currentReading ?? prevCycle.previousReading ?? 0);
    const currentReading = Number(body.currentReading);
    const unitsConsumed = Math.max(0, currentReading - previousReading);
    const rate = Number(body.ratePerUnit ?? lease.meterUnitRate ?? 10);
    const fixedCharge = Number(body.fixedCharge ?? 0);
    const electricityBill = Number((unitsConsumed * rate + fixedCharge).toFixed(2));
    const monthlyRent = Number(lease.monthlyRent || 0);
    const totalPayable = Number((monthlyRent + electricityBill).toFixed(2));
    const month = body.month || new Date().toISOString().slice(0, 7);
    const date = body.date || new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();

    const prevHistory = Array.isArray(prevCycle.history) ? prevCycle.history : [];
    const entry = {
      id: `EL-${Date.now().toString().slice(-6)}`,
      month,
      date,
      previousReading,
      currentReading,
      unitsConsumed,
      ratePerUnit: rate,
      fixedCharge,
      electricityBill,
      billAmount: electricityBill,
      amount: electricityBill,
      meterImageUrl: body.meterImageUrl || '',
      monthlyRent,
      totalPayable,
      paymentStatus: body.paymentStatus || 'UNPAID',
      notes: body.notes || '',
      updatedAt: nowIso,
    };

    const updated = await this.prisma.rentalLease.update({
      where: { id },
      data: {
        meterUnitRate: rate,
        electricityBillingCycle: {
          ...prevCycle,
          month,
          previousReading,
          currentReading,
          unitsConsumed,
          ratePerUnit: rate,
          fixedCharge,
          electricityBill,
          monthlyRent,
          totalPayable,
          paymentStatus: entry.paymentStatus,
          updatedAt: nowIso,
          history: [entry, ...prevHistory].slice(0, 24),
        },
      },
    });
    return { ...updated, _id: updated.id };
  }

  async toggleRentalElectricityPayment(id: string, entryId: string, paymentStatus?: string) {
    const lease = await this.prisma.rentalLease.findUnique({ where: { id } });
    if (!lease) throw new NotFoundException('Rental lease not found');
    const cycle = (lease.electricityBillingCycle || {}) as Record<string, any>;
    const history = Array.isArray(cycle.history) ? cycle.history : [];
    const nextHistory = history.map((h: any) =>
      h.id === entryId
        ? { ...h, paymentStatus: paymentStatus || (h.paymentStatus === 'PAID' ? 'UNPAID' : 'PAID') }
        : h,
    );
    const updated = await this.prisma.rentalLease.update({
      where: { id },
      data: {
        electricityBillingCycle: {
          ...cycle,
          history: nextHistory,
          paymentStatus: nextHistory[0]?.paymentStatus || cycle.paymentStatus,
        },
      },
    });
    return { ...updated, _id: updated.id };
  }

  async recordLeaseRentPayment(
    id: string,
    body: {
      date?: string;
      month?: string;
      rentAmount?: number;
      electricityAmount?: number;
      totalPaid?: number;
      mode?: string;
      notes?: string;
      receivedBy?: string;
    },
  ) {
    const lease = await this.prisma.rentalLease.findUnique({ where: { id } });
    if (!lease) throw new NotFoundException('Rental lease not found');
    const cycle = (lease.electricityBillingCycle || {}) as Record<string, any>;
    const rentPayments = Array.isArray(cycle.rentPayments) ? cycle.rentPayments : [];
    const rentAmount = Number(body.rentAmount ?? lease.monthlyRent ?? 0);
    const electricityAmount = Number(body.electricityAmount ?? 0);
    const totalPaid = Number(body.totalPaid ?? rentAmount + electricityAmount);
    const paymentDate = body.date || new Date().toISOString().split('T')[0];

    const entry = {
      id: `RPY-${Date.now().toString().slice(-6)}`,
      date: paymentDate,
      month: body.month || paymentDate.slice(0, 7),
      rentAmount,
      electricityAmount,
      totalPaid,
      mode: String(body.mode || 'UPI').toUpperCase(),
      notes: body.notes || '',
      receivedBy: body.receivedBy || 'Admin',
      createdAt: new Date().toISOString(),
    };

    const nextAdvancePaid = Number(lease.advancePaid || 0) + totalPaid;
    const updated = await this.prisma.rentalLease.update({
      where: { id },
      data: {
        advancePaid: nextAdvancePaid,
        electricityBillingCycle: {
          ...cycle,
          rentPayments: [entry, ...rentPayments],
          lastPaymentDate: paymentDate,
          lastPaymentAmount: totalPaid,
        },
      },
    });
    return { ...updated, _id: updated.id };
  }
}

