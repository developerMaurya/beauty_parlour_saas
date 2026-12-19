import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AppCacheService } from '../../common/cache/cache.service';
import {
  buildSearchOr,
  executePagedQuery,
  parseListQuery,
  StandardListQuery,
  withLegacyId,
} from '../../common/utils/query-builder';

@Injectable()
export class VerticalsOpsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: AppCacheService,
  ) {}

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ELECTRONICS, ELECTRICAL & SOLAR SHOP (electronic.md)
  // ═══════════════════════════════════════════════════════════════════════════

  async listElectronicsCategories(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['name', 'verticalTag', 'createdAt'], 'name');
    const where: Record<string, any> = {
      tenantId,
      ...(query.vertical ? { verticalTag: String(query.vertical).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'slug', 'description']);
    if (searchOr) where.OR = searchOr;

    return executePagedQuery(this.prisma.electronicsCategory, where, parsed, {
      id: true,
      name: true,
      slug: true,
      verticalTag: true,
      description: true,
      active: true,
      createdAt: true,
    });
  }

  async createElectronicsCategory(tenantId: string, body: Record<string, any>) {
    const slug =
      (body.slug || body.name || 'category')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString().slice(-4);
    const created = await this.prisma.electronicsCategory.create({
      data: {
        tenantId,
        name: body.name || 'Electronics Category',
        slug,
        verticalTag: String(body.verticalTag || 'ELECTRONICS').toUpperCase(),
        description: body.description || '',
        active: body.active !== false,
      },
    });
    await this.invalidateElectronicsCache(tenantId);
    return withLegacyId(created);
  }

  async deleteElectronicsCategory(id: string) {
    await this.prisma.electronicsCategory.delete({ where: { id } });
    return { deleted: true };
  }

  async listElectronicsProducts(
    tenantId: string,
    query: StandardListQuery & {
      categoryId?: string;
      brand?: string;
      isSolar?: string;
      minPrice?: string;
      maxPrice?: string;
      lowStock?: string;
    } = {},
  ) {
    const parsed = parseListQuery(
      query,
      ['name', 'onlinePrice', 'shopPrice', 'stockQty', 'brand', 'createdAt'],
      'createdAt',
    );
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status).toUpperCase() } : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.brand ? { brand: { equals: query.brand, mode: 'insensitive' } } : {}),
      ...(query.isSolar === 'true' ? { isSolar: true } : query.isSolar === 'false' ? { isSolar: false } : {}),
      ...(query.lowStock === 'true' ? { stockQty: { lte: 5 } } : {}),
    };
    if (query.minPrice || query.maxPrice) {
      where.onlinePrice = {
        ...(query.minPrice ? { gte: Number(query.minPrice) } : {}),
        ...(query.maxPrice ? { lte: Number(query.maxPrice) } : {}),
      };
    }
    const searchOr = buildSearchOr(parsed.search, ['name', 'brand', 'modelNo', 'sku', 'categoryName']);
    if (searchOr) where.OR = searchOr;

    return executePagedQuery(this.prisma.electronicsProduct, where, parsed, {
      id: true,
      categoryId: true,
      categoryName: true,
      name: true,
      brand: true,
      modelNo: true,
      sku: true,
      barcode: true,
      hsnCode: true,
      gstRate: true,
      purchasePrice: true,
      mrpPrice: true,
      shopPrice: true,
      onlinePrice: true,
      wholesalePrice: true,
      stockQty: true,
      warehouseQty: true,
      lowStockThreshold: true,
      warrantyMonths: true,
      guaranteeMonths: true,
      deliveryCharge: true,
      installationCharge: true,
      isSolar: true,
      subsidyEligible: true,
      solarCapacityKw: true,
      imageUrl: true,
      images: true,
      specs: true,
      status: true,
      createdAt: true,
    });
  }

  async createElectronicsProduct(tenantId: string, body: Record<string, any>) {
    const shopPrice = Number(body.shopPrice ?? body.onlinePrice ?? body.mrpPrice ?? 0);
    const onlinePrice = Number(body.onlinePrice ?? shopPrice);
    const created = await this.prisma.electronicsProduct.create({
      data: {
        tenantId,
        categoryId: body.categoryId || null,
        categoryName: body.categoryName || 'General Electronics',
        name: body.name,
        brand: body.brand || 'KashiTech',
        modelNo: body.modelNo || '',
        sku: body.sku || `ELC-${Date.now().toString().slice(-6)}`,
        barcode: body.barcode || '',
        hsnCode: body.hsnCode || '8504',
        gstRate: Number(body.gstRate ?? 18),
        purchasePrice: Number(body.purchasePrice ?? 0),
        mrpPrice: Number(body.mrpPrice ?? Math.max(shopPrice, onlinePrice)),
        shopPrice,
        onlinePrice,
        wholesalePrice: Number(body.wholesalePrice ?? shopPrice),
        stockQty: Number(body.stockQty ?? 0),
        warehouseQty: Number(body.warehouseQty ?? 0),
        lowStockThreshold: Number(body.lowStockThreshold ?? 5),
        warrantyMonths: Number(body.warrantyMonths ?? 12),
        guaranteeMonths: Number(body.guaranteeMonths ?? 0),
        deliveryCharge: Number(body.deliveryCharge ?? 0),
        installationCharge: Number(body.installationCharge ?? 0),
        isSolar: Boolean(body.isSolar),
        subsidyEligible: Boolean(body.subsidyEligible),
        solarCapacityKw: Number(body.solarCapacityKw ?? 0),
        imageUrl: body.imageUrl || '',
        images: Array.isArray(body.images) ? body.images : [],
        specs: body.specs && typeof body.specs === 'object' ? body.specs : {},
        status: String(body.status || 'ACTIVE').toUpperCase(),
      },
    });
    await this.invalidateElectronicsCache(tenantId);
    return withLegacyId(created);
  }

  async updateElectronicsProduct(id: string, body: Record<string, any>) {
    const existing = await this.prisma.electronicsProduct.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Electronics product not found');

    const numericFields = [
      'gstRate',
      'purchasePrice',
      'mrpPrice',
      'shopPrice',
      'onlinePrice',
      'wholesalePrice',
      'deliveryCharge',
      'installationCharge',
      'solarCapacityKw',
    ];
    const intFields = ['stockQty', 'warehouseQty', 'lowStockThreshold', 'warrantyMonths', 'guaranteeMonths'];

    const data: Record<string, any> = {};
    for (const key of ['name', 'brand', 'modelNo', 'sku', 'barcode', 'hsnCode', 'categoryId', 'categoryName', 'imageUrl']) {
      if (body[key] !== undefined) data[key] = body[key];
    }
    for (const key of numericFields) {
      if (body[key] !== undefined) data[key] = Number(body[key]);
    }
    for (const key of intFields) {
      if (body[key] !== undefined) data[key] = Number(body[key]);
    }
    if (body.status !== undefined) data.status = String(body.status).toUpperCase();
    if (body.isSolar !== undefined) data.isSolar = Boolean(body.isSolar);
    if (body.subsidyEligible !== undefined) data.subsidyEligible = Boolean(body.subsidyEligible);
    if (body.specs !== undefined) data.specs = body.specs;

    const updated = await this.prisma.electronicsProduct.update({ where: { id }, data });
    await this.invalidateElectronicsCache(existing.tenantId);
    return withLegacyId(updated);
  }

  async deleteElectronicsProduct(id: string) {
    const existing = await this.prisma.electronicsProduct.findUnique({ where: { id } });
    if (existing) {
      await this.prisma.electronicsProduct.delete({ where: { id } });
      await this.invalidateElectronicsCache(existing.tenantId);
    }
    return { deleted: true };
  }

  async listElectronicsOrders(tenantId: string, query: StandardListQuery & { source?: string } = {}) {
    const parsed = parseListQuery(query, ['createdAt', 'grandTotal', 'orderStatus'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { orderStatus: String(query.status).toUpperCase() } : {}),
      ...(query.source ? { orderSource: String(query.source).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['orderNumber', 'customerName', 'customerPhone', 'shippingAddress']);
    if (searchOr) where.OR = searchOr;

    return executePagedQuery(this.prisma.electronicsOrder, where, parsed, {
      id: true,
      orderNumber: true,
      orderSource: true,
      customerName: true,
      customerPhone: true,
      shippingAddress: true,
      items: true,
      subtotal: true,
      gstTotal: true,
      discount: true,
      deliveryFee: true,
      installationFee: true,
      grandTotal: true,
      paidAmount: true,
      dueAmount: true,
      paymentMode: true,
      orderStatus: true,
      deliveryStaffName: true,
      customerEmail: true,
      notes: true,
      createdAt: true,
    });
  }

  async createElectronicsOrder(tenantId: string, body: Record<string, any>) {
    const rawItems: Array<Record<string, any>> = Array.isArray(body.items) ? body.items : [];
    const productIds = rawItems.map((i) => String(i.productId || '')).filter(Boolean);
    const dbProducts = productIds.length
      ? await this.prisma.electronicsProduct.findMany({ where: { tenantId, id: { in: productIds } } })
      : [];
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let computedSubtotal = 0;
    let computedGst = 0;
    const normalizedItems = rawItems.map((item) => {
      const qty = Math.max(1, Number(item.qty || 1));
      const matched = item.productId ? productMap.get(String(item.productId)) : null;
      const unitPrice = matched
        ? Number(body.orderSource === 'ONLINE' ? matched.onlinePrice : matched.shopPrice)
        : Number(item.price || item.unitPrice || 0);
      const gstRate = matched ? Number(matched.gstRate || 18) : Number(item.gstRate ?? 18);
      const lineTotal = unitPrice * qty;
      const lineGst = Math.round((lineTotal * gstRate) / 100);
      computedSubtotal += lineTotal;
      computedGst += lineGst;
      return {
        productId: matched?.id || item.productId || null,
        name: matched?.name || item.name || 'Electronics Item',
        qty,
        unitPrice,
        gstRate,
        lineGst,
        lineTotal,
      };
    });

    const subtotal = normalizedItems.length ? computedSubtotal : Number(body.subtotal ?? 0);
    const gstTotal = normalizedItems.length ? computedGst : Number(body.gstTotal ?? 0);
    const discount = Number(body.discount ?? 0);
    const deliveryFee = Number(body.deliveryFee ?? 0);
    const installationFee = Number(body.installationFee ?? 0);
    const grandTotal = Math.max(0, Number(body.grandTotal ?? subtotal + gstTotal + deliveryFee + installationFee - discount));
    const paidAmount = Number(body.paidAmount ?? (body.orderSource === 'POS_SHOP' ? grandTotal : 0));
    const dueAmount = Math.max(0, grandTotal - paidAmount);

    const created = await this.prisma.$transaction(async (tx) => {
      const order = await tx.electronicsOrder.create({
        data: {
          tenantId,
          orderNumber: `ELC-ORD-${Date.now().toString().slice(-6)}`,
          orderSource: String(body.orderSource || 'ONLINE').toUpperCase(),
          customerName: body.customerName || 'Walk-in Customer',
          customerPhone: body.customerPhone || '',
          customerEmail: body.customerEmail || '',
          shippingAddress: body.shippingAddress || '',
          items: normalizedItems,
          subtotal,
          gstTotal,
          discount,
          deliveryFee,
          installationFee,
          grandTotal,
          paidAmount,
          dueAmount,
          paymentMode: String(body.paymentMode || 'UPI').toUpperCase(),
          orderStatus: String(body.orderStatus || 'CONFIRMED').toUpperCase(),
          deliveryStaffName: body.deliveryStaffName || '',
          serialNumbers: Array.isArray(body.serialNumbers) ? body.serialNumbers : [],
          notes: body.notes || '',
        },
      });

      for (const item of normalizedItems) {
        if (item.productId) {
          await tx.electronicsProduct.updateMany({
            where: { id: item.productId, stockQty: { gte: item.qty } },
            data: { stockQty: { decrement: item.qty } },
          });
        }
      }
      return order;
    });

    await this.invalidateElectronicsCache(tenantId);
    return withLegacyId(created);
  }

  async updateElectronicsOrderStatus(id: string, body: Record<string, any>) {
    const existing = await this.prisma.electronicsOrder.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Order not found');
    const paidAmount = body.paidAmount !== undefined ? Number(body.paidAmount) : Number(existing.paidAmount);
    const grandTotal = Number(existing.grandTotal);
    const updated = await this.prisma.electronicsOrder.update({
      where: { id },
      data: {
        ...(body.orderStatus !== undefined ? { orderStatus: String(body.orderStatus).toUpperCase() } : {}),
        ...(body.deliveryStaffName !== undefined ? { deliveryStaffName: body.deliveryStaffName } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
        paidAmount,
        dueAmount: Math.max(0, grandTotal - paidAmount),
      },
    });
    await this.invalidateElectronicsCache(existing.tenantId);
    return withLegacyId(updated);
  }

  async listRepairJobCards(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['createdAt', 'totalEstimate', 'status'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['jobNumber', 'customerName', 'customerPhone', 'deviceType', 'brand', 'technicianName']);
    if (searchOr) where.OR = searchOr;

    return executePagedQuery(this.prisma.repairJobCard, where, parsed);
  }

  async createRepairJobCard(tenantId: string, body: Record<string, any>) {
    const sparePartsCost = Number(body.sparePartsCost ?? 0);
    const labourCharge = Number(body.labourCharge ?? 0);
    const totalEstimate = Number(body.totalEstimate ?? sparePartsCost + labourCharge);
    const created = await this.prisma.repairJobCard.create({
      data: {
        tenantId,
        jobNumber: `REP-${Date.now().toString().slice(-6)}`,
        customerName: body.customerName || 'Customer',
        customerPhone: body.customerPhone || '',
        deviceType: body.deviceType || 'Appliance',
        brand: body.brand || '',
        modelNo: body.modelNo || '',
        serialNo: body.serialNo || '',
        problemReported: body.problemReported || 'General checkup & repair',
        diagnosisNotes: body.diagnosisNotes || '',
        technicianName: body.technicianName || '',
        isUnderWarranty: Boolean(body.isUnderWarranty),
        sparePartsUsed: Array.isArray(body.sparePartsUsed) ? body.sparePartsUsed : [],
        sparePartsCost,
        labourCharge,
        totalEstimate,
        paidAmount: Number(body.paidAmount ?? 0),
        status: String(body.status || 'RECEIVED').toUpperCase(),
        warrantyValidTill: body.warrantyValidTill || '',
      },
    });
    return withLegacyId(created);
  }

  async updateRepairJobCard(id: string, body: Record<string, any>) {
    const existing = await this.prisma.repairJobCard.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Repair job card not found');
    const sparePartsCost = body.sparePartsCost !== undefined ? Number(body.sparePartsCost) : Number(existing.sparePartsCost);
    const labourCharge = body.labourCharge !== undefined ? Number(body.labourCharge) : Number(existing.labourCharge);
    const totalEstimate = body.totalEstimate !== undefined ? Number(body.totalEstimate) : sparePartsCost + labourCharge;
    const updated = await this.prisma.repairJobCard.update({
      where: { id },
      data: {
        ...(body.diagnosisNotes !== undefined ? { diagnosisNotes: body.diagnosisNotes } : {}),
        ...(body.technicianName !== undefined ? { technicianName: body.technicianName } : {}),
        ...(body.sparePartsUsed !== undefined ? { sparePartsUsed: body.sparePartsUsed } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
        ...(body.paidAmount !== undefined ? { paidAmount: Number(body.paidAmount) } : {}),
        sparePartsCost,
        labourCharge,
        totalEstimate,
      },
    });
    return withLegacyId(updated);
  }

  async listSolarProjects(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['createdAt', 'capacityKw', 'quotedAmount'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { installationStatus: String(query.status).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['leadNumber', 'customerName', 'customerPhone', 'address', 'panelBrand']);
    if (searchOr) where.OR = searchOr;

    return executePagedQuery(this.prisma.solarProject, where, parsed);
  }

  async createSolarProject(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.solarProject.create({
      data: {
        tenantId,
        leadNumber: `SOL-${Date.now().toString().slice(-6)}`,
        customerName: body.customerName || 'Homeowner',
        customerPhone: body.customerPhone || '',
        address: body.address || '',
        roofAreaSqFt: Number(body.roofAreaSqFt ?? 0),
        capacityKw: Number(body.capacityKw ?? 3),
        systemType: String(body.systemType || 'ON_GRID').toUpperCase(),
        panelBrand: body.panelBrand || 'Tata Power Solar / Luminous',
        inverterBrand: body.inverterBrand || 'Luminous NXG',
        batteryCount: Number(body.batteryCount ?? 0),
        subsidyEligible: body.subsidyEligible !== false,
        subsidyAmount: Number(body.subsidyAmount ?? 78000),
        quotedAmount: Number(body.quotedAmount ?? 0),
        paidAmount: Number(body.paidAmount ?? 0),
        surveyDate: body.surveyDate || new Date().toISOString().split('T')[0],
        installationStatus: String(body.installationStatus || 'SURVEY').toUpperCase(),
        assignedEngineer: body.assignedEngineer || '',
        notes: body.notes || '',
      },
    });
    return withLegacyId(created);
  }

  async updateSolarProject(id: string, body: Record<string, any>) {
    const updated = await this.prisma.solarProject.update({
      where: { id },
      data: {
        ...(body.installationStatus !== undefined ? { installationStatus: String(body.installationStatus).toUpperCase() } : {}),
        ...(body.quotedAmount !== undefined ? { quotedAmount: Number(body.quotedAmount) } : {}),
        ...(body.paidAmount !== undefined ? { paidAmount: Number(body.paidAmount) } : {}),
        ...(body.subsidyAmount !== undefined ? { subsidyAmount: Number(body.subsidyAmount) } : {}),
        ...(body.assignedEngineer !== undefined ? { assignedEngineer: body.assignedEngineer } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async getElectronicsSummary(tenantId: string) {
    const cacheKey = `electronics:summary:${tenantId}`;
    const cached = await this.cache.get<any>(cacheKey);
    if (cached) return cached;

    const [totalProducts, lowStockCount, ordersAgg, openRepairs, solarAgg] = await Promise.all([
      this.prisma.electronicsProduct.count({ where: { tenantId, status: 'ACTIVE' } }),
      this.prisma.electronicsProduct.count({ where: { tenantId, status: 'ACTIVE', stockQty: { lte: 5 } } }),
      this.prisma.electronicsOrder.aggregate({
        where: { tenantId, orderStatus: { not: 'CANCELLED' } },
        _sum: { grandTotal: true, paidAmount: true },
        _count: { id: true },
      }),
      this.prisma.repairJobCard.count({
        where: { tenantId, status: { notIn: ['DELIVERED', 'CANCELLED'] } },
      }),
      this.prisma.solarProject.aggregate({
        where: { tenantId },
        _sum: { capacityKw: true, quotedAmount: true },
        _count: { id: true },
      }),
    ]);

    const summary = {
      totalProducts,
      lowStockCount,
      totalOrders: ordersAgg._count.id || 0,
      salesRevenue: Number(ordersAgg._sum.grandTotal || 0),
      collectedAmount: Number(ordersAgg._sum.paidAmount || 0),
      openRepairs,
      solarLeads: solarAgg._count.id || 0,
      totalSolarKw: Number(solarAgg._sum.capacityKw || 0),
    };
    await this.cache.set(cacheKey, summary, 45);
    return summary;
  }

  private async invalidateElectronicsCache(tenantId: string) {
    await this.cache.del(`electronics:summary:${tenantId}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. BUILDING CONSTRUCTION CONSULTANCY (building constructin.md)
  // ═══════════════════════════════════════════════════════════════════════════

  estimateConstructionQuantities(builtUpAreaSqFt: number, floorsCount = 1) {
    const area = Math.max(100, Number(builtUpAreaSqFt) || 1000) * Math.max(1, Number(floorsCount) || 1);
    const cementBags = Math.round(area * 0.42);
    const steelKg = Math.round(area * 3.8);
    const sandCuFt = Math.round(area * 1.8);
    const gittiCuFt = Math.round(area * 1.35);
    const bricksCount = Math.round(area * 18);
    const estimatedBudgetInr = Math.round(area * 1850);
    return {
      totalBuiltUpSqFt: area,
      cementBags,
      steelKg,
      sandCuFt,
      gittiCuFt,
      bricksCount,
      estimatedBudgetInr,
      ratePerSqFtBenchmark: 1850,
    };
  }

  async listConstructionProjects(tenantId: string, query: StandardListQuery & { projectType?: string; stage?: string } = {}) {
    const parsed = parseListQuery(query, ['createdAt', 'targetBudget', 'progressPct', 'projectName'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status).toUpperCase() } : {}),
      ...(query.projectType ? { projectType: String(query.projectType).toUpperCase() } : {}),
      ...(query.stage ? { currentStage: String(query.stage).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['projectCode', 'projectName', 'customerName', 'customerPhone', 'siteLocation']);
    if (searchOr) where.OR = searchOr;

    return executePagedQuery(this.prisma.constructionProject, where, parsed);
  }

  async createConstructionProject(tenantId: string, body: Record<string, any>) {
    const width = Number(body.plotWidthFt ?? 0);
    const length = Number(body.plotLengthFt ?? 0);
    const plotArea = Number(body.plotAreaSqFt ?? width * length);
    const builtUp = Number(body.builtUpAreaSqFt ?? plotArea * 0.8);
    const floorsCount = Math.max(1, Number(body.floorsCount ?? 1));
    const autoPlan = this.estimateConstructionQuantities(builtUp, floorsCount);

    const created = await this.prisma.constructionProject.create({
      data: {
        tenantId,
        projectCode: `CON-${Date.now().toString().slice(-6)}`,
        projectName: body.projectName || `${body.customerName || 'Client'} Residence`,
        projectType: String(body.projectType || 'HOUSE').toUpperCase(),
        customerName: body.customerName || 'Owner',
        customerPhone: body.customerPhone || '',
        siteLocation: body.siteLocation || 'Varanasi',
        plotWidthFt: width,
        plotLengthFt: length,
        plotAreaSqFt: plotArea,
        builtUpAreaSqFt: builtUp,
        roadFacing: body.roadFacing || 'East',
        floorsCount,
        targetBudget: Number(body.targetBudget ?? autoPlan.estimatedBudgetInr),
        quotedAmount: Number(body.quotedAmount ?? autoPlan.estimatedBudgetInr),
        paidAmount: Number(body.paidAmount ?? 0),
        currentStage: String(body.currentStage || 'PLANNING').toUpperCase(),
        progressPct: Number(body.progressPct ?? 10),
        architectName: body.architectName || '',
        engineerName: body.engineerName || '',
        drawingUrls: Array.isArray(body.drawingUrls) ? body.drawingUrls : [],
        materialPlan: Array.isArray(body.materialPlan) ? body.materialPlan : [autoPlan],
        nocChecklist: Array.isArray(body.nocChecklist) ? body.nocChecklist : [],
        status: String(body.status || 'ACTIVE').toUpperCase(),
        startDate: body.startDate || new Date().toISOString().split('T')[0],
        expectedEndDate: body.expectedEndDate || '',
      },
    });
    return withLegacyId(created);
  }

  async updateConstructionProject(id: string, body: Record<string, any>) {
    const updated = await this.prisma.constructionProject.update({
      where: { id },
      data: {
        ...(body.currentStage !== undefined ? { currentStage: String(body.currentStage).toUpperCase() } : {}),
        ...(body.progressPct !== undefined ? { progressPct: Math.min(100, Math.max(0, Number(body.progressPct))) } : {}),
        ...(body.paidAmount !== undefined ? { paidAmount: Number(body.paidAmount) } : {}),
        ...(body.quotedAmount !== undefined ? { quotedAmount: Number(body.quotedAmount) } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
        ...(body.engineerName !== undefined ? { engineerName: body.engineerName } : {}),
        ...(body.architectName !== undefined ? { architectName: body.architectName } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async listMaterialRates(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['materialName', 'category', 'ourRate', 'createdAt'], 'category');
    const where: Record<string, any> = {
      tenantId,
      ...(query.category ? { category: String(query.category).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['materialName', 'brand', 'supplierName']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.constructionMaterialRate, where, parsed);
  }

  async createMaterialRate(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.constructionMaterialRate.create({
      data: {
        tenantId,
        materialName: body.materialName,
        category: String(body.category || 'CEMENT').toUpperCase(),
        brand: body.brand || '',
        unit: body.unit || 'Bag',
        supplierName: body.supplierName || '',
        supplierPhone: body.supplierPhone || '',
        marketRate: Number(body.marketRate ?? 0),
        ourRate: Number(body.ourRate ?? body.marketRate ?? 0),
        qualityGrade: body.qualityGrade || 'Grade A',
      },
    });
    return withLegacyId(created);
  }

  async listSiteVisits(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['preferredDate', 'createdAt', 'status'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['visitNumber', 'customerName', 'customerPhone', 'siteLocation', 'assignedEngineer']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.siteVisitRequest, where, parsed);
  }

  async createSiteVisit(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.siteVisitRequest.create({
      data: {
        tenantId,
        visitNumber: `SV-${Date.now().toString().slice(-6)}`,
        projectId: body.projectId || null,
        customerName: body.customerName || 'Client',
        customerPhone: body.customerPhone || '',
        siteLocation: body.siteLocation || '',
        visitType: String(body.visitType || 'PAID_INSPECTION').toUpperCase(),
        visitFee: Number(body.visitFee ?? (body.visitType === 'FREE_CONSULTATION' ? 0 : 500)),
        preferredDate: body.preferredDate || new Date().toISOString().split('T')[0],
        assignedEngineer: body.assignedEngineer || '',
        inspectionNotes: body.inspectionNotes || '',
        photoUrls: Array.isArray(body.photoUrls) ? body.photoUrls : [],
        status: String(body.status || 'REQUESTED').toUpperCase(),
      },
    });
    return withLegacyId(created);
  }

  async updateSiteVisit(id: string, body: Record<string, any>) {
    const updated = await this.prisma.siteVisitRequest.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
        ...(body.assignedEngineer !== undefined ? { assignedEngineer: body.assignedEngineer } : {}),
        ...(body.inspectionNotes !== undefined ? { inspectionNotes: body.inspectionNotes } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async listContractors(tenantId: string, query: StandardListQuery & { trade?: string } = {}) {
    const parsed = parseListQuery(query, ['name', 'baseRate', 'rating', 'createdAt'], 'name');
    const where: Record<string, any> = {
      tenantId,
      ...(query.trade ? { trade: String(query.trade).toUpperCase() } : {}),
      ...(query.status ? { status: String(query.status).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'phone', 'trade']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.constructionContractor, where, parsed);
  }

  async createContractor(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.constructionContractor.create({
      data: {
        tenantId,
        name: body.name,
        phone: body.phone || '',
        trade: String(body.trade || 'MASON').toUpperCase(),
        rateType: String(body.rateType || 'PER_SQFT').toUpperCase(),
        baseRate: Number(body.baseRate ?? 0),
        activeProjects: Number(body.activeProjects ?? 1),
        totalPayable: Number(body.totalPayable ?? 0),
        totalPaid: Number(body.totalPaid ?? 0),
        rating: Number(body.rating ?? 4.8),
        status: String(body.status || 'ACTIVE').toUpperCase(),
      },
    });
    return withLegacyId(created);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. PHOTOGRAPHY & VIDEOGRAPHY (vediography.md)
  // ═══════════════════════════════════════════════════════════════════════════

  async listPhotographyPackages(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['finalPrice', 'name', 'category', 'createdAt'], 'finalPrice');
    const where: Record<string, any> = {
      tenantId,
      ...(query.category ? { category: String(query.category).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'category', 'tier', 'description']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.photographyPackage, where, parsed);
  }

  async createPhotographyPackage(tenantId: string, body: Record<string, any>) {
    const basePrice = Number(body.basePrice ?? body.finalPrice ?? 0);
    const discount = Number(body.discount ?? 0);
    const finalPrice = Number(body.finalPrice ?? Math.max(0, basePrice - discount));
    const created = await this.prisma.photographyPackage.create({
      data: {
        tenantId,
        name: body.name,
        category: String(body.category || 'WEDDING').toUpperCase(),
        tier: String(body.tier || 'PREMIUM').toUpperCase(),
        basePrice,
        discount,
        finalPrice,
        teamSize: body.teamSize || '2 Photographers + 2 Videographers + 1 Drone',
        deliverables: Array.isArray(body.deliverables) ? body.deliverables : [],
        albumDetails: body.albumDetails || '40 Sheet Canvera Luxury Album',
        description: body.description || '',
        imageUrl: body.imageUrl || '',
        active: body.active !== false,
      },
    });
    return withLegacyId(created);
  }

  async checkPhotographyAvailability(tenantId: string, eventDate: string) {
    const bookings = await this.prisma.photographyBooking.findMany({
      where: { tenantId, primaryEventDate: eventDate, status: { not: 'CANCELLED' } },
      select: { id: true, bookingNumber: true, customerName: true, packageName: true, crewAssigned: true },
    });
    return {
      eventDate,
      bookedCount: bookings.length,
      available: bookings.length < 3, // Max 3 parallel wedding teams per date by default
      bookings,
    };
  }

  async listPhotographyBookings(tenantId: string, query: StandardListQuery & { deliveryStatus?: string } = {}) {
    const parsed = parseListQuery(query, ['primaryEventDate', 'totalAmount', 'createdAt', 'status'], 'primaryEventDate');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status).toUpperCase() } : {}),
      ...(query.deliveryStatus ? { deliveryStatus: String(query.deliveryStatus).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['bookingNumber', 'customerName', 'customerPhone', 'packageName', 'venue']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.photographyBooking, where, parsed);
  }

  async createPhotographyBooking(tenantId: string, body: Record<string, any>) {
    const totalAmount = Number(body.totalAmount ?? 0);
    const advancePaid = Number(body.advancePaid ?? 0);
    const totalExpenses = Number(body.totalExpenses ?? 0);
    const created = await this.prisma.photographyBooking.create({
      data: {
        tenantId,
        bookingNumber: `CAM-${Date.now().toString().slice(-6)}`,
        customerName: body.customerName || 'Client',
        customerPhone: body.customerPhone || '',
        brideName: body.brideName || '',
        groomName: body.groomName || '',
        packageId: body.packageId || null,
        packageName: body.packageName || 'Wedding Cinema Package',
        primaryEventDate: body.primaryEventDate || new Date().toISOString().split('T')[0],
        venue: body.venue || 'Varanasi',
        totalAmount,
        advancePaid,
        dueAmount: Math.max(0, totalAmount - advancePaid),
        paymentMode: String(body.paymentMode || 'UPI').toUpperCase(),
        functions: Array.isArray(body.functions) ? body.functions : [],
        crewAssigned: Array.isArray(body.crewAssigned) ? body.crewAssigned : [],
        equipmentIssued: Array.isArray(body.equipmentIssued) ? body.equipmentIssued : [],
        deliveryStatus: String(body.deliveryStatus || 'BOOKED').toUpperCase(),
        albumSize: body.albumSize || '12x36',
        albumPages: Number(body.albumPages ?? 40),
        totalExpenses,
        netProfit: totalAmount - totalExpenses,
        status: String(body.status || 'CONFIRMED').toUpperCase(),
        notes: body.notes || '',
      },
    });
    return withLegacyId(created);
  }

  async updatePhotographyBooking(id: string, body: Record<string, any>) {
    const existing = await this.prisma.photographyBooking.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Photography booking not found');
    const totalAmount = body.totalAmount !== undefined ? Number(body.totalAmount) : Number(existing.totalAmount);
    const advancePaid = body.advancePaid !== undefined ? Number(body.advancePaid) : Number(existing.advancePaid);
    const totalExpenses = body.totalExpenses !== undefined ? Number(body.totalExpenses) : Number(existing.totalExpenses);

    const updated = await this.prisma.photographyBooking.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
        ...(body.deliveryStatus !== undefined ? { deliveryStatus: String(body.deliveryStatus).toUpperCase() } : {}),
        ...(body.crewAssigned !== undefined ? { crewAssigned: body.crewAssigned } : {}),
        ...(body.equipmentIssued !== undefined ? { equipmentIssued: body.equipmentIssued } : {}),
        ...(body.functions !== undefined ? { functions: body.functions } : {}),
        ...(body.deliveryCloudUrl !== undefined ? { deliveryCloudUrl: body.deliveryCloudUrl } : {}),
        ...(body.rawMediaCount !== undefined ? { rawMediaCount: Number(body.rawMediaCount) } : {}),
        ...(body.editedMediaCount !== undefined ? { editedMediaCount: Number(body.editedMediaCount) } : {}),
        totalAmount,
        advancePaid,
        dueAmount: Math.max(0, totalAmount - advancePaid),
        totalExpenses,
        netProfit: totalAmount - totalExpenses,
      },
    });
    return withLegacyId(updated);
  }

  async listCameraEquipments(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['name', 'equipmentType', 'availabilityStatus', 'createdAt'], 'name');
    const where: Record<string, any> = {
      tenantId,
      ...(query.category ? { equipmentType: String(query.category).toUpperCase() } : {}),
      ...(query.status ? { availabilityStatus: String(query.status).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'brandModel', 'serialNumber', 'assignedToCrew']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.cameraEquipment, where, parsed);
  }

  async createCameraEquipment(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.cameraEquipment.create({
      data: {
        tenantId,
        name: body.name,
        equipmentType: String(body.equipmentType || 'CAMERA').toUpperCase(),
        serialNumber: body.serialNumber || '',
        brandModel: body.brandModel || '',
        purchaseCost: Number(body.purchaseCost ?? 0),
        condition: String(body.condition || 'EXCELLENT').toUpperCase(),
        availabilityStatus: String(body.availabilityStatus || 'AVAILABLE').toUpperCase(),
        assignedToBookingId: body.assignedToBookingId || '',
        assignedToCrew: body.assignedToCrew || '',
        notes: body.notes || '',
      },
    });
    return withLegacyId(created);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. CAR BOOKING & VEHICLE FLEET (carbooking.md)
  // ═══════════════════════════════════════════════════════════════════════════

  async listVehicleCategories(tenantId: string) {
    const items = await this.prisma.vehicleCategory.findMany({
      where: { tenantId, active: true },
      orderBy: { name: 'asc' },
    });
    return items.map(withLegacyId);
  }

  async createVehicleCategory(tenantId: string, body: Record<string, any>) {
    const slug =
      (body.slug || body.name || 'fleet')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString().slice(-4);
    const created = await this.prisma.vehicleCategory.create({
      data: {
        tenantId,
        name: body.name,
        slug,
        usageType: String(body.usageType || 'DULHA_LUXURY').toUpperCase(),
        baseEventRate: Number(body.baseEventRate ?? 0),
        perDayRate: Number(body.perDayRate ?? 0),
        perKmRate: Number(body.perKmRate ?? 0),
        description: body.description || '',
      },
    });
    return withLegacyId(created);
  }

  async listVehicles(tenantId: string, query: StandardListQuery & { categoryId?: string } = {}) {
    const parsed = parseListQuery(query, ['vehicleName', 'ratePerEvent', 'ratePerDay', 'seatingCapacity', 'createdAt'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status).toUpperCase() } : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['vehicleName', 'vehicleNumber', 'driverName', 'ownerName']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.vehicleMaster, where, parsed, undefined, { category: true });
  }

  async createVehicle(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.vehicleMaster.create({
      data: {
        tenantId,
        categoryId: body.categoryId || null,
        vehicleName: body.vehicleName,
        vehicleNumber: String(body.vehicleNumber || '').toUpperCase(),
        modelYear: body.modelYear || '2024',
        fuelType: body.fuelType || 'Diesel',
        seatingCapacity: Number(body.seatingCapacity ?? 5),
        isAc: body.isAc !== false,
        decorationIncluded: Boolean(body.decorationIncluded),
        ownerName: body.ownerName || 'Kashi Fleet',
        ownerPhone: body.ownerPhone || '',
        ownerRatePerDay: Number(body.ownerRatePerDay ?? 0),
        driverName: body.driverName || '',
        driverPhone: body.driverPhone || '',
        driverAllowance: Number(body.driverAllowance ?? 500),
        ratePerEvent: Number(body.ratePerEvent ?? 0),
        ratePerDay: Number(body.ratePerDay ?? 0),
        ratePerKm: Number(body.ratePerKm ?? 0),
        insuranceExpiry: body.insuranceExpiry || '',
        fitnessExpiry: body.fitnessExpiry || '',
        pucExpiry: body.pucExpiry || '',
        permitExpiry: body.permitExpiry || '',
        imageUrl: body.imageUrl || '',
        features: Array.isArray(body.features) ? body.features : [],
        status: String(body.status || 'AVAILABLE').toUpperCase(),
      },
    });
    return withLegacyId(created);
  }

  async checkVehicleAvailability(tenantId: string, eventDate: string, requestedIds: string[] = []) {
    const existing = await this.prisma.vehicleBooking.findMany({
      where: {
        tenantId,
        eventDate,
        status: { not: 'CANCELLED' },
        ...(requestedIds.length ? { vehicleIds: { hasSome: requestedIds } } : {}),
      },
      select: { id: true, bookingNumber: true, customerName: true, vehicleIds: true, pickupLocation: true },
    });
    const busySet = new Set(existing.flatMap((b) => b.vehicleIds));
    return {
      eventDate,
      conflict: requestedIds.some((id) => busySet.has(id)),
      busyVehicleIds: Array.from(busySet),
      conflictingBookings: existing,
    };
  }

  async listVehicleBookings(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['eventDate', 'totalAmount', 'createdAt', 'status'], 'eventDate');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status).toUpperCase() } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['bookingNumber', 'customerName', 'customerPhone', 'pickupLocation', 'dropLocation']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.vehicleBooking, where, parsed);
  }

  async createVehicleBooking(tenantId: string, body: Record<string, any>) {
    const vehicleIds: string[] = Array.isArray(body.vehicleIds) ? body.vehicleIds.filter(Boolean) : [];
    const eventDate = body.eventDate || new Date().toISOString().split('T')[0];

    if (vehicleIds.length > 0 && !body.allowDoubleBooking) {
      const conflictCheck = await this.checkVehicleAvailability(tenantId, eventDate, vehicleIds);
      if (conflictCheck.conflict) {
        throw new BadRequestException(
          `One or more selected vehicles are already booked on ${eventDate} (${conflictCheck.conflictingBookings.map((c) => c.bookingNumber).join(', ')})`,
        );
      }
    }

    const totalAmount = Number(body.totalAmount ?? 0);
    const advancePaid = Number(body.advancePaid ?? 0);
    const driverPaymentTotal = Number(body.driverPaymentTotal ?? 0);
    const ownerPaymentTotal = Number(body.ownerPaymentTotal ?? 0);
    const fuelAndTollExpenses = Number(body.fuelAndTollExpenses ?? 0);
    const netProfit = totalAmount - driverPaymentTotal - ownerPaymentTotal - fuelAndTollExpenses;

    const created = await this.prisma.vehicleBooking.create({
      data: {
        tenantId,
        bookingNumber: `CAR-${Date.now().toString().slice(-6)}`,
        bookingSource: String(body.bookingSource || 'ONLINE').toUpperCase(),
        customerName: body.customerName || 'Guest',
        customerPhone: body.customerPhone || '',
        groomOrBrideName: body.groomOrBrideName || '',
        eventDate,
        returnDate: body.returnDate || eventDate,
        pickupLocation: body.pickupLocation || 'Varanasi',
        dropLocation: body.dropLocation || 'Wedding Venue',
        bookingType: String(body.bookingType || 'WEDDING').toUpperCase(),
        vehicleIds,
        vehiclesSnapshot: Array.isArray(body.vehiclesSnapshot) ? body.vehiclesSnapshot : [],
        totalAmount,
        advancePaid,
        dueAmount: Math.max(0, totalAmount - advancePaid),
        driverPaymentTotal,
        ownerPaymentTotal,
        fuelAndTollExpenses,
        netProfit,
        status: String(body.status || 'CONFIRMED').toUpperCase(),
        notes: body.notes || '',
      },
    });
    return withLegacyId(created);
  }

  async updateVehicleBooking(id: string, body: Record<string, any>) {
    const existing = await this.prisma.vehicleBooking.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Vehicle booking not found');

    const totalAmount = body.totalAmount !== undefined ? Number(body.totalAmount) : Number(existing.totalAmount);
    const advancePaid = body.advancePaid !== undefined ? Number(body.advancePaid) : Number(existing.advancePaid);
    const driverPaymentTotal = body.driverPaymentTotal !== undefined ? Number(body.driverPaymentTotal) : Number(existing.driverPaymentTotal);
    const ownerPaymentTotal = body.ownerPaymentTotal !== undefined ? Number(body.ownerPaymentTotal) : Number(existing.ownerPaymentTotal);
    const fuelAndTollExpenses = body.fuelAndTollExpenses !== undefined ? Number(body.fuelAndTollExpenses) : Number(existing.fuelAndTollExpenses);

    const updated = await this.prisma.vehicleBooking.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
        ...(body.vehiclesSnapshot !== undefined ? { vehiclesSnapshot: body.vehiclesSnapshot } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
        totalAmount,
        advancePaid,
        dueAmount: Math.max(0, totalAmount - advancePaid),
        driverPaymentTotal,
        ownerPaymentTotal,
        fuelAndTollExpenses,
        netProfit: totalAmount - driverPaymentTotal - ownerPaymentTotal - fuelAndTollExpenses,
      },
    });
    return withLegacyId(updated);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. UNIFIED VERTICAL EXPENSES, EVENT P&L & CROSS-VERTICAL REPORTS
  // ═══════════════════════════════════════════════════════════════════════════

  async listExpenses(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['date', 'amount', 'vertical', 'category'], 'date');
    const where: Record<string, any> = {
      tenantId,
      ...(query.vertical ? { vertical: String(query.vertical).toUpperCase() } : {}),
      ...(query.category ? { category: query.category } : {}),
    };
    if (query.from || query.to) {
      where.date = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      };
    }
    const searchOr = buildSearchOr(parsed.search, ['title', 'paidTo', 'category', 'notes']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.expense, where, parsed);
  }

  async createExpense(tenantId: string, body: Record<string, any>) {
    const vertical = String(body.vertical || 'GENERAL').toUpperCase();
    const referenceId = body.referenceId || '';
    const amount = Number(body.amount ?? 0);

    const expense = await this.prisma.expense.create({
      data: {
        tenantId,
        branchId: body.branchId || null,
        vertical,
        referenceType: body.referenceType || '',
        referenceId,
        title: body.title,
        category: body.category || 'operational',
        amount,
        date: body.date ? new Date(body.date) : new Date(),
        paidTo: body.paidTo || '',
        paymentMethod: body.paymentMethod || 'Cash',
        receiptUrl: body.receiptUrl || '',
        notes: body.notes || '',
      },
    });

    if (vertical === 'EVENT' && referenceId) {
      await this.recomputeEventBookingProfit(tenantId, referenceId);
    }
    return withLegacyId(expense);
  }

  async deleteExpense(id: string) {
    const existing = await this.prisma.expense.findUnique({ where: { id } });
    if (existing) {
      await this.prisma.expense.delete({ where: { id } });
      if (existing.vertical === 'EVENT' && existing.referenceId) {
        await this.recomputeEventBookingProfit(existing.tenantId, existing.referenceId);
      }
    }
    return { deleted: true };
  }

  private async recomputeEventBookingProfit(tenantId: string, bookingId: string) {
    const booking = await this.prisma.eventBooking.findUnique({ where: { id: bookingId } });
    if (!booking) return;
    const agg = await this.prisma.expense.aggregate({
      where: { tenantId, vertical: 'EVENT', referenceId: bookingId },
      _sum: { amount: true },
    });
    const expensesTotal = Number(agg._sum.amount || 0);
    const totalAmount = Number(booking.totalAmount || 0);
    await this.prisma.eventBooking.update({
      where: { id: bookingId },
      data: { expensesTotal, netProfit: totalAmount - expensesTotal },
    });
  }

  async getCrossVerticalPnl(tenantId: string) {
    const cacheKey = `accounts:cross-pnl:${tenantId}`;
    const cached = await this.cache.get<any>(cacheKey);
    if (cached) return cached;

    const [
      parlourBills,
      studentPayments,
      eventAgg,
      plotAgg,
      rentAgg,
      bijliAgg,
      softwareAgg,
      elecAgg,
      constAgg,
      photoAgg,
      carAgg,
      expenseByVertical,
    ] = await Promise.all([
      this.prisma.bill.aggregate({ where: { tenantId }, _sum: { grandTotal: true, paidAmount: true }, _count: { id: true } }),
      this.prisma.studentPayment.aggregate({ where: { tenantId }, _sum: { finalAmount: true }, _count: { id: true } }),
      this.prisma.eventBooking.aggregate({ where: { tenantId }, _sum: { totalAmount: true, advancePaid: true, expensesTotal: true }, _count: { id: true } }),
      this.prisma.plotBooking.aggregate({ where: { tenantId }, _sum: { totalPrice: true, tokenPaid: true }, _count: { id: true } }),
      this.prisma.rentalLease.aggregate({ where: { tenantId, status: 'ACTIVE' }, _sum: { monthlyRent: true }, _count: { id: true } }),
      this.prisma.electricityBill.aggregate({ where: { tenantId }, _sum: { totalAmount: true }, _count: { id: true } }),
      this.prisma.softwareProject.aggregate({ where: { tenantId }, _sum: { price: true, amcFee: true }, _count: { id: true } }),
      this.prisma.electronicsOrder.aggregate({ where: { tenantId, orderStatus: { not: 'CANCELLED' } }, _sum: { grandTotal: true, paidAmount: true }, _count: { id: true } }),
      this.prisma.constructionProject.aggregate({ where: { tenantId }, _sum: { quotedAmount: true, paidAmount: true }, _count: { id: true } }),
      this.prisma.photographyBooking.aggregate({ where: { tenantId }, _sum: { totalAmount: true, advancePaid: true, totalExpenses: true }, _count: { id: true } }),
      this.prisma.vehicleBooking.aggregate({ where: { tenantId }, _sum: { totalAmount: true, advancePaid: true, fuelAndTollExpenses: true, driverPaymentTotal: true, ownerPaymentTotal: true }, _count: { id: true } }),
      this.prisma.expense.groupBy({ by: ['vertical'], where: { tenantId }, _sum: { amount: true } }),
    ]);

    const expMap = new Map(expenseByVertical.map((e) => [e.vertical, Number(e._sum.amount || 0)]));

    const carExpenses =
      Number(carAgg._sum.fuelAndTollExpenses || 0) +
      Number(carAgg._sum.driverPaymentTotal || 0) +
      Number(carAgg._sum.ownerPaymentTotal || 0) +
      (expMap.get('CAR_BOOKING') || 0);

    const eventExpenses = Math.max(Number(eventAgg._sum.expensesTotal || 0), expMap.get('EVENT') || 0);
    const photoExpenses = Math.max(Number(photoAgg._sum.totalExpenses || 0), expMap.get('VIDEOGRAPHY') || 0);

    const verticals = [
      {
        vertical: 'PARLOUR',
        label: 'Golden Beauty Parlour & Academy',
        bookingsOrOrders: (parlourBills._count.id || 0) + (studentPayments._count?.id || 0),
        revenue: Number(parlourBills._sum.grandTotal || 0) + Number(studentPayments._sum?.finalAmount || 0),
        collected: Number(parlourBills._sum.paidAmount || 0) + Number(studentPayments._sum?.finalAmount || 0),
        expenses: expMap.get('PARLOUR') || 0,
      },
      {
        vertical: 'RENT',
        label: 'House, Office Rent & Bijli',
        bookingsOrOrders: (rentAgg._count.id || 0) + (bijliAgg._count.id || 0),
        revenue: Number(rentAgg._sum.monthlyRent || 0) + Number(bijliAgg._sum.totalAmount || 0),
        collected: Number(rentAgg._sum.monthlyRent || 0),
        expenses: expMap.get('RENT') || 0,
      },
      {
        vertical: 'PLOTTING',
        label: 'Plotting & Colonies (KashiPlot)',
        bookingsOrOrders: plotAgg._count.id || 0,
        revenue: Number(plotAgg._sum.totalPrice || 0),
        collected: Number(plotAgg._sum.tokenPaid || 0),
        expenses: expMap.get('PLOTTING') || 0,
      },
      {
        vertical: 'EVENT',
        label: 'Bridal Entry & Stage Decoration',
        bookingsOrOrders: eventAgg._count.id || 0,
        revenue: Number(eventAgg._sum.totalAmount || 0),
        collected: Number(eventAgg._sum.advancePaid || 0),
        expenses: eventExpenses,
      },
      {
        vertical: 'SOFTWARE',
        label: 'Software & Computer Institute',
        bookingsOrOrders: softwareAgg._count.id || 0,
        revenue: Number(softwareAgg._sum.price || 0) + Number(softwareAgg._sum.amcFee || 0),
        collected: Number(softwareAgg._sum.price || 0),
        expenses: expMap.get('SOFTWARE') || 0,
      },
      {
        vertical: 'ELECTRONICS',
        label: 'Electronics, Electrical & Solar',
        bookingsOrOrders: elecAgg._count.id || 0,
        revenue: Number(elecAgg._sum.grandTotal || 0),
        collected: Number(elecAgg._sum.paidAmount || 0),
        expenses: expMap.get('ELECTRONICS') || 0,
      },
      {
        vertical: 'CONSTRUCTION',
        label: 'Building Construction Consultancy',
        bookingsOrOrders: constAgg._count.id || 0,
        revenue: Number(constAgg._sum.quotedAmount || 0),
        collected: Number(constAgg._sum.paidAmount || 0),
        expenses: expMap.get('CONSTRUCTION') || 0,
      },
      {
        vertical: 'VIDEOGRAPHY',
        label: 'Photography & Videography',
        bookingsOrOrders: photoAgg._count.id || 0,
        revenue: Number(photoAgg._sum.totalAmount || 0),
        collected: Number(photoAgg._sum.advancePaid || 0),
        expenses: photoExpenses,
      },
      {
        vertical: 'CAR_BOOKING',
        label: 'Car Booking & Vehicle Fleet',
        bookingsOrOrders: carAgg._count.id || 0,
        revenue: Number(carAgg._sum.totalAmount || 0),
        collected: Number(carAgg._sum.advancePaid || 0),
        expenses: carExpenses,
      },
    ].map((row) => ({
      ...row,
      netProfit: row.revenue - row.expenses,
    }));

    const totals = verticals.reduce(
      (acc, v) => ({
        totalRevenue: acc.totalRevenue + v.revenue,
        totalCollected: acc.totalCollected + v.collected,
        totalExpenses: acc.totalExpenses + v.expenses,
        totalNetProfit: acc.totalNetProfit + v.netProfit,
      }),
      { totalRevenue: 0, totalCollected: 0, totalExpenses: 0, totalNetProfit: 0 },
    );

    const result = { verticals, totals };
    await this.cache.set(cacheKey, result, 45);
    return result;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. FULL CRUD COMPLETION ACROSS ELECTRONICS / CONSTRUCTION / VIDEO / CAR
  // ═══════════════════════════════════════════════════════════════════════════

  async updateElectronicsCategory(id: string, body: Record<string, any>) {
    const updated = await this.prisma.electronicsCategory.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.verticalTag !== undefined ? { verticalTag: String(body.verticalTag).toUpperCase() } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async deleteElectronicsOrder(id: string) {
    await this.prisma.electronicsOrder.delete({ where: { id } });
    return { deleted: true };
  }

  async deleteRepairJob(id: string) {
    await this.prisma.repairJobCard.delete({ where: { id } });
    return { deleted: true };
  }

  async deleteSolarProject(id: string) {
    await this.prisma.solarProject.delete({ where: { id } });
    return { deleted: true };
  }

  async deleteConstructionProject(id: string) {
    await this.prisma.constructionProject.delete({ where: { id } });
    return { deleted: true };
  }

  async updateMaterialRate(id: string, body: Record<string, any>) {
    const updated = await this.prisma.constructionMaterialRate.update({
      where: { id },
      data: {
        ...(body.materialName !== undefined ? { materialName: body.materialName } : {}),
        ...(body.brand !== undefined ? { brand: body.brand } : {}),
        ...(body.supplierName !== undefined ? { supplierName: body.supplierName } : {}),
        ...(body.marketRate !== undefined ? { marketRate: Number(body.marketRate) } : {}),
        ...(body.ourRate !== undefined ? { ourRate: Number(body.ourRate) } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async deleteMaterialRate(id: string) {
    await this.prisma.constructionMaterialRate.delete({ where: { id } });
    return { deleted: true };
  }

  async deleteSiteVisit(id: string) {
    await this.prisma.siteVisitRequest.delete({ where: { id } });
    return { deleted: true };
  }

  async updateContractor(id: string, body: Record<string, any>) {
    const updated = await this.prisma.constructionContractor.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        ...(body.trade !== undefined ? { trade: String(body.trade).toUpperCase() } : {}),
        ...(body.baseRate !== undefined ? { baseRate: Number(body.baseRate) } : {}),
        ...(body.totalPayable !== undefined ? { totalPayable: Number(body.totalPayable) } : {}),
        ...(body.totalPaid !== undefined ? { totalPaid: Number(body.totalPaid) } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async deleteContractor(id: string) {
    await this.prisma.constructionContractor.delete({ where: { id } });
    return { deleted: true };
  }

  async updatePhotographyPackage(id: string, body: Record<string, any>) {
    const updated = await this.prisma.photographyPackage.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.category !== undefined ? { category: String(body.category).toUpperCase() } : {}),
        ...(body.tier !== undefined ? { tier: String(body.tier).toUpperCase() } : {}),
        ...(body.basePrice !== undefined ? { basePrice: Number(body.basePrice) } : {}),
        ...(body.discount !== undefined ? { discount: Number(body.discount) } : {}),
        ...(body.finalPrice !== undefined ? { finalPrice: Number(body.finalPrice) } : {}),
        ...(body.teamSize !== undefined ? { teamSize: body.teamSize } : {}),
        ...(body.deliverables !== undefined ? { deliverables: Array.isArray(body.deliverables) ? body.deliverables : [] } : {}),
        ...(body.albumDetails !== undefined ? { albumDetails: body.albumDetails } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl } : {}),
        ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async deletePhotographyPackage(id: string) {
    await this.prisma.photographyPackage.delete({ where: { id } });
    return { deleted: true };
  }

  async deletePhotographyBooking(id: string) {
    await this.prisma.photographyBooking.delete({ where: { id } });
    return { deleted: true };
  }

  async updateCameraEquipment(id: string, body: Record<string, any>) {
    const updated = await this.prisma.cameraEquipment.update({
      where: { id },
      data: {
        ...(body.condition !== undefined ? { condition: String(body.condition).toUpperCase() } : {}),
        ...(body.availabilityStatus !== undefined ? { availabilityStatus: String(body.availabilityStatus).toUpperCase() } : {}),
        ...(body.assignedToCrew !== undefined ? { assignedToCrew: body.assignedToCrew } : {}),
        ...(body.assignedToBookingId !== undefined ? { assignedToBookingId: body.assignedToBookingId } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async deleteCameraEquipment(id: string) {
    await this.prisma.cameraEquipment.delete({ where: { id } });
    return { deleted: true };
  }

  async updateVehicleCategory(id: string, body: Record<string, any>) {
    const updated = await this.prisma.vehicleCategory.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.baseEventRate !== undefined ? { baseEventRate: Number(body.baseEventRate) } : {}),
        ...(body.perDayRate !== undefined ? { perDayRate: Number(body.perDayRate) } : {}),
        ...(body.perKmRate !== undefined ? { perKmRate: Number(body.perKmRate) } : {}),
        ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async deleteVehicleCategory(id: string) {
    await this.prisma.vehicleCategory.delete({ where: { id } });
    return { deleted: true };
  }

  async updateVehicle(id: string, body: Record<string, any>) {
    const updated = await this.prisma.vehicleMaster.update({
      where: { id },
      data: {
        ...(body.vehicleName !== undefined ? { vehicleName: body.vehicleName } : {}),
        ...(body.driverName !== undefined ? { driverName: body.driverName } : {}),
        ...(body.driverPhone !== undefined ? { driverPhone: body.driverPhone } : {}),
        ...(body.ratePerEvent !== undefined ? { ratePerEvent: Number(body.ratePerEvent) } : {}),
        ...(body.ratePerDay !== undefined ? { ratePerDay: Number(body.ratePerDay) } : {}),
        ...(body.insuranceExpiry !== undefined ? { insuranceExpiry: body.insuranceExpiry } : {}),
        ...(body.pucExpiry !== undefined ? { pucExpiry: body.pucExpiry } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl } : {}),
        ...(body.features !== undefined ? { features: Array.isArray(body.features) ? body.features : [] } : {}),
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async deleteVehicle(id: string) {
    await this.prisma.vehicleMaster.delete({ where: { id } });
    return { deleted: true };
  }

  async deleteVehicleBooking(id: string) {
    await this.prisma.vehicleBooking.delete({ where: { id } });
    return { deleted: true };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. SUPPLIERS & STOCK PURCHASES (parolor.md + electronic.md)
  // ═══════════════════════════════════════════════════════════════════════════

  async listSuppliers(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['name', 'createdAt'], 'name');
    const where: Record<string, any> = { tenantId };
    const searchOr = buildSearchOr(parsed.search, ['name', 'contactPerson', 'phone', 'gstNumber']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.supplier, where, parsed);
  }

  async createSupplier(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.supplier.create({
      data: {
        tenantId,
        name: body.name,
        contactPerson: body.contactPerson || '',
        phone: body.phone || '',
        email: body.email || '',
        address: body.address || '',
        gstNumber: body.gstNumber || '',
      },
    });
    return withLegacyId(created);
  }

  async deleteSupplier(id: string) {
    await this.prisma.supplier.delete({ where: { id } });
    return { deleted: true };
  }

  async listPurchases(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['invoiceDate', 'totalAmount', 'createdAt'], 'invoiceDate');
    const where: Record<string, any> = { tenantId };
    const searchOr = buildSearchOr(parsed.search, ['purchaseNumber', 'invoiceNumber', 'paymentStatus']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.purchase, where, parsed, undefined, { supplier: true });
  }

  async createPurchase(tenantId: string, body: Record<string, any>) {
    let branchId = body.branchId;
    if (!branchId) {
      const defBranch = await this.prisma.branch.findFirst({ where: { tenantId } });
      branchId = defBranch?.id;
    }
    if (!branchId || !body.supplierId) {
      throw new BadRequestException('supplierId and branchId are required');
    }
    const items = Array.isArray(body.items) ? body.items : [];
    const totalAmount = Number(body.totalAmount ?? 0);
    const paidAmount = Number(body.paidAmount ?? 0);

    const created = await this.prisma.$transaction(async (tx) => {
      const p = await tx.purchase.create({
        data: {
          tenantId,
          purchaseNumber: `PUR-${Date.now().toString().slice(-6)}`,
          supplierId: body.supplierId,
          branchId,
          items,
          totalAmount,
          paidAmount,
          paymentStatus: paidAmount >= totalAmount ? 'paid' : paidAmount > 0 ? 'partial' : 'unpaid',
          invoiceNumber: body.invoiceNumber || '',
          invoiceDate: body.invoiceDate ? new Date(body.invoiceDate) : new Date(),
        },
      });
      for (const item of items) {
        if (item?.productId && Number(item?.qty || 0) > 0) {
          await tx.product.updateMany({
            where: { id: String(item.productId), tenantId },
            data: { stockQuantity: { increment: Number(item.qty) } },
          });
        }
        if (item?.electronicsProductId && Number(item?.qty || 0) > 0) {
          await tx.electronicsProduct.updateMany({
            where: { id: String(item.electronicsProductId), tenantId },
            data: { stockQty: { increment: Number(item.qty) } },
          });
        }
      }
      return p;
    });
    return withLegacyId(created);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. RENT RECORDS, COMPLAINTS & OWNER REPORTS (houseRant.md)
  // ═══════════════════════════════════════════════════════════════════════════

  async listRentRecords(tenantId: string, query: StandardListQuery & { month?: string } = {}) {
    const parsed = parseListQuery(query, ['month', 'dueDate', 'rentAmount', 'createdAt'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.month ? { month: query.month } : {}),
      ...(query.status ? { status: query.status } : {}),
    };
    return executePagedQuery(this.prisma.rentRecord, where, parsed, undefined, { branch: true });
  }

  async createRentRecord(tenantId: string, body: Record<string, any>) {
    let branchId = body.branchId;
    if (!branchId) {
      const b = await this.prisma.branch.findFirst({ where: { tenantId } });
      branchId = b?.id;
    }
    if (!branchId) throw new BadRequestException('Branch is required for rent record');
    const created = await this.prisma.rentRecord.create({
      data: {
        tenantId,
        branchId,
        month: body.month || new Date().toISOString().slice(0, 7),
        rentAmount: Number(body.rentAmount ?? 0),
        dueDate: body.dueDate ? new Date(body.dueDate) : new Date(),
        paidDate: body.status === 'paid' ? new Date() : null,
        lateFee: Number(body.lateFee ?? 0),
        status: body.status || 'pending',
        paymentMethod: body.paymentMethod || 'UPI',
      },
    });
    return withLegacyId(created);
  }

  async updateRentRecord(id: string, body: Record<string, any>) {
    const updated = await this.prisma.rentRecord.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.status === 'paid' ? { paidDate: new Date() } : {}),
        ...(body.lateFee !== undefined ? { lateFee: Number(body.lateFee) } : {}),
        ...(body.paymentMethod !== undefined ? { paymentMethod: body.paymentMethod } : {}),
      },
    });
    return withLegacyId(updated);
  }

  async listRentComplaints(tenantId: string, query: StandardListQuery = {}) {
    const parsed = parseListQuery(query, ['createdAt', 'cost', 'status'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: query.status } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['item', 'problem', 'vendor']);
    if (searchOr) where.OR = searchOr;
    return executePagedQuery(this.prisma.maintenance, where, parsed);
  }

  async createRentComplaint(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.maintenance.create({
      data: {
        tenantId,
        item: body.item || body.unitName || 'Rental Unit',
        problem: body.problem || 'Plumbing / Electrical complaint',
        vendor: body.vendor || '',
        cost: Number(body.cost ?? 0),
        status: body.status || 'pending',
        notes: body.notes || '',
      },
    });
    return withLegacyId(created);
  }

  async updateRentComplaint(id: string, body: Record<string, any>) {
    const updated = await this.prisma.maintenance.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.cost !== undefined ? { cost: Number(body.cost) } : {}),
        ...(body.vendor !== undefined ? { vendor: body.vendor } : {}),
      },
    });
    return withLegacyId(updated);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. EVENT CREW, MATERIAL USAGE & PLOTTING EMI / SOFTWARE TESTS
  // ═══════════════════════════════════════════════════════════════════════════

  async updateEventBookingOps(id: string, body: Record<string, any>) {
    const existing = await this.prisma.eventBooking.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Event booking not found');

    const totalAmount = body.totalAmount !== undefined ? Number(body.totalAmount) : Number(existing.totalAmount);
    const advancePaid = body.advancePaid !== undefined ? Number(body.advancePaid) : Number(existing.advancePaid);
    const nextCrew = body.crewAssignments !== undefined
      ? (Array.isArray(body.crewAssignments) ? body.crewAssignments : [])
      : (Array.isArray(existing.crewAssignments) ? (existing.crewAssignments as any[]) : []);
    const nextMat = body.materialUsage !== undefined
      ? (Array.isArray(body.materialUsage) ? body.materialUsage : [])
      : (Array.isArray(existing.materialUsage) ? (existing.materialUsage as any[]) : []);

    const computedCrewTotal = nextCrew.reduce((s: number, c: any) => s + Number(c?.amountPaid || c?.wage || 0), 0);
    const computedMatTotal = nextMat.reduce((s: number, m: any) => s + Number(m?.amount || m?.cost || 0), 0);
    const autoExpenses = computedCrewTotal + computedMatTotal;
    const expensesTotal = body.expensesTotal !== undefined
      ? Number(body.expensesTotal)
      : (body.crewAssignments !== undefined || body.materialUsage !== undefined)
        ? autoExpenses
        : Number(existing.expensesTotal);

    const updated = await this.prisma.eventBooking.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status).toUpperCase() } : {}),
        ...(body.crewAssignments !== undefined ? { crewAssignments: nextCrew } : {}),
        ...(body.materialUsage !== undefined ? { materialUsage: nextMat } : {}),
        ...(body.addOnCharges !== undefined ? { addOnCharges: body.addOnCharges } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
        totalAmount,
        advancePaid,
        balanceAmount: Math.max(0, totalAmount - advancePaid),
        expensesTotal,
        netProfit: totalAmount - expensesTotal,
      },
    });
    return withLegacyId(updated);
  }

  async recordPlotInstallment(id: string, amount: number) {
    const existing = await this.prisma.plotBooking.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Plot booking not found');
    const nextTokenPaid = Number(existing.tokenPaid) + Number(amount || 0);
    const totalPrice = Number(existing.totalPrice);
    const balanceAmount = Math.max(0, totalPrice - nextTokenPaid);
    const nextStatus = balanceAmount <= 0 ? 'SOLD' : existing.status;

    const updated = await this.prisma.plotBooking.update({
      where: { id },
      data: { tokenPaid: nextTokenPaid, balanceAmount, status: nextStatus },
    });
    if (balanceAmount <= 0) {
      await this.prisma.plot.update({ where: { id: existing.plotId }, data: { status: 'SOLD' } });
    }
    return withLegacyId(updated);
  }

  async listSoftwareInternships(tenantId: string) {
    const [programs, contracts] = await Promise.all([
      this.prisma.internshipProgram.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }),
      this.prisma.internContract.findMany({ where: { tenantId }, include: { program: true }, orderBy: { createdAt: 'desc' } }),
    ]);
    return { programs: programs.map(withLegacyId), contracts: contracts.map(withLegacyId) };
  }

  async createInternshipProgram(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.internshipProgram.create({
      data: {
        tenantId,
        title: body.title,
        trackType: body.trackType || '6-Month Industrial Training',
        techStack: Array.isArray(body.techStack) ? body.techStack : ['React', 'Next.js', 'NestJS'],
        pricingModel: body.pricingModel || 'Free Training',
        feeOrStipend: Number(body.feeOrStipend ?? 0),
        durationLabel: body.durationLabel || '6 Months',
        description: body.description || '',
      },
    });
    return withLegacyId(created);
  }

  async createInternContract(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.internContract.create({
      data: {
        tenantId,
        programId: body.programId || null,
        internName: body.internName,
        phone: body.phone || '',
        email: body.email || '',
        college: body.college || '',
        degree: body.degree || '',
        stipendOrFee: Number(body.stipendOrFee ?? 0),
        status: String(body.status || 'ACTIVE').toUpperCase(),
      },
    });
    return withLegacyId(created);
  }

  async listAcademyTests(tenantId: string) {
    const tests = await this.prisma.test.findMany({
      where: { tenantId },
      include: { course: { select: { name: true } }, attempts: true },
      orderBy: { createdAt: 'desc' },
    });
    return tests.map(withLegacyId);
  }

  async createAcademyTest(tenantId: string, body: Record<string, any>) {
    const created = await this.prisma.test.create({
      data: {
        tenantId,
        courseId: body.courseId,
        title: body.title,
        type: body.type || 'module_test',
        durationMinutes: Number(body.durationMinutes ?? 60),
        totalMarks: Number(body.totalMarks ?? 100),
        passingMarks: Number(body.passingMarks ?? 40),
      },
    });
    return withLegacyId(created);
  }

  async submitTestAttempt(tenantId: string, testId: string, body: Record<string, any>) {
    const test = await this.prisma.test.findUnique({ where: { id: testId } });
    if (!test) throw new NotFoundException('Test not found');
    const obtainedMarks = Number(body.obtainedMarks ?? 0);
    const totalMarks = Number(test.totalMarks || 100);
    const percentage = Math.round((obtainedMarks / totalMarks) * 100);
    const isPassed = obtainedMarks >= test.passingMarks;
    const grade = percentage >= 85 ? 'A+' : percentage >= 70 ? 'A' : percentage >= 55 ? 'B' : isPassed ? 'C' : 'F';

    const attempt = await this.prisma.testAttempt.create({
      data: {
        tenantId,
        testId,
        studentId: body.studentId,
        courseId: test.courseId,
        obtainedMarks,
        totalMarks,
        percentage,
        grade,
        isPassed,
        submittedAt: new Date(),
        feedback: body.feedback || '',
      },
    });
    return withLegacyId(attempt);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. ENVIRONMENT & INTEGRATION CREDENTIALS VAULT (ADMIN FORM -> POSTGRESQL)
  // ═══════════════════════════════════════════════════════════════════════════

  private maskSecret(value?: string | null): string {
    const raw = String(value || '').trim();
    if (!raw) return '';
    return raw.length <= 4 ? '••••' : `••••${raw.slice(-4)}`;
  }

  private resolveSecretUpdate(incoming: unknown, existing: string | undefined): string {
    const val = typeof incoming === 'string' ? incoming.trim() : '';
    if (!val) return existing || '';
    if (val.startsWith('••••')) return existing || '';
    return val;
  }

  async getIntegrationCredentials(tenantId: string) {
    const settings = await this.prisma.tenantSettings.findUnique({
      where: { tenantId },
      select: {
        cloudStorageConfig: true,
        paymentGatewayConfig: true,
        smsWhatsappConfig: true,
        databaseConfig: true,
      },
    });

    const cloud = (settings?.cloudStorageConfig || {}) as Record<string, any>;
    const pay = (settings?.paymentGatewayConfig || {}) as Record<string, any>;
    const sms = (settings?.smsWhatsappConfig || {}) as Record<string, any>;
    const env = (settings?.databaseConfig || {}) as Record<string, any>;

    const cfToken = cloud.cloudflareApiToken || process.env.CLOUDFLARE_API_TOKEN || '';
    const cfUrl = cloud.cloudflareApiUrl || process.env.CLOUDFLARE_API_URL || '';
    const googleClientId = env.googleClientId || process.env.GOOGLE_CLIENT_ID || '';
    const googleClientSecret = env.googleClientSecret || process.env.GOOGLE_CLIENT_SECRET || '';
    const razorpayKeyId = pay.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '';
    const razorpayKeySecret = pay.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '';
    const razorpayWebhookSecret = pay.razorpayWebhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET || '';
    const smtpPass = env.smtpPass || process.env.SMTP_PASS || '';
    const msg91Key = sms.smsApiKey || process.env.MSG91_AUTH_KEY || '';
    const whatsappToken = sms.whatsappToken || process.env.WHATSAPP_TOKEN || '';
    const cloudinarySecret = cloud.cloudinaryApiSecret || process.env.CLOUDINARY_API_SECRET || '';

    return {
      // App & Runtime Env
      appUrl: env.appUrl || process.env.APP_URL || 'http://localhost:5000',
      frontendUrl: env.frontendUrl || process.env.FRONTEND_URL || 'http://localhost:4000',
      corsAllowedOrigins: env.corsAllowedOrigins || process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:4000,http://localhost:3000',
      redisEnabled: env.redisEnabled !== undefined ? Boolean(env.redisEnabled) : process.env.REDIS_ENABLED === 'true',
      redisHost: env.redisHost || process.env.REDIS_HOST || '127.0.0.1',
      redisPort: String(env.redisPort || process.env.REDIS_PORT || '6379'),
      // Google OAuth
      googleClientId,
      googleClientSecret: this.maskSecret(googleClientSecret),
      hasGoogleSecret: Boolean(googleClientSecret),
      // Cloudflare & Cloudinary
      cloudflareApiUrl: cfUrl,
      cloudflareApiToken: this.maskSecret(cfToken),
      hasCloudflareToken: Boolean(cfToken),
      cloudinaryCloudName: cloud.cloudinaryCloudName || process.env.CLOUDINARY_CLOUD_NAME || '',
      cloudinaryApiKey: cloud.cloudinaryApiKey || process.env.CLOUDINARY_API_KEY || '',
      cloudinaryApiSecret: this.maskSecret(cloudinarySecret),
      hasCloudinarySecret: Boolean(cloudinarySecret),
      // Payment Gateways
      razorpayKeyId,
      razorpayKeySecret: this.maskSecret(razorpayKeySecret),
      razorpayWebhookSecret: this.maskSecret(razorpayWebhookSecret),
      hasRazorpaySecret: Boolean(razorpayKeySecret),
      razorpayIsLive: Boolean(pay.razorpayIsLive),
      // SMTP Email
      smtpHost: env.smtpHost || process.env.SMTP_HOST || '',
      smtpPort: String(env.smtpPort || process.env.SMTP_PORT || '587'),
      smtpUser: env.smtpUser || process.env.SMTP_USER || '',
      smtpPass: this.maskSecret(smtpPass),
      hasSmtpPass: Boolean(smtpPass),
      smtpFrom: env.smtpFrom || process.env.SMTP_FROM || '',
      // SMS & WhatsApp
      smsProvider: sms.smsProvider || 'MSG91',
      smsSenderId: sms.smsSenderId || 'KASHIS',
      msg91AuthKey: this.maskSecret(msg91Key),
      hasMsg91Key: Boolean(msg91Key),
      whatsappApiUrl: sms.whatsappApiUrl || '',
      whatsappPhoneId: sms.whatsappPhoneId || process.env.WHATSAPP_PHONE_ID || '',
      whatsappToken: this.maskSecret(whatsappToken),
      hasWhatsappToken: Boolean(whatsappToken),
      storedInDb: Boolean(settings),
      updatedAt: new Date().toISOString(),
    };
  }

  async saveIntegrationCredentials(tenantId: string, body: Record<string, any>) {
    const existing = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });
    const prevCloud = (existing?.cloudStorageConfig || {}) as Record<string, any>;
    const prevPay = (existing?.paymentGatewayConfig || {}) as Record<string, any>;
    const prevSms = (existing?.smsWhatsappConfig || {}) as Record<string, any>;
    const prevEnv = (existing?.databaseConfig || {}) as Record<string, any>;

    const nextCloud = {
      ...prevCloud,
      ...(body.cloudflareApiUrl !== undefined ? { cloudflareApiUrl: String(body.cloudflareApiUrl).trim() } : {}),
      cloudflareApiToken: this.resolveSecretUpdate(body.cloudflareApiToken, prevCloud.cloudflareApiToken),
      ...(body.cloudinaryCloudName !== undefined ? { cloudinaryCloudName: String(body.cloudinaryCloudName).trim() } : {}),
      ...(body.cloudinaryApiKey !== undefined ? { cloudinaryApiKey: String(body.cloudinaryApiKey).trim() } : {}),
      cloudinaryApiSecret: this.resolveSecretUpdate(body.cloudinaryApiSecret, prevCloud.cloudinaryApiSecret),
    };

    const nextPay = {
      ...prevPay,
      ...(body.razorpayKeyId !== undefined ? { razorpayKeyId: String(body.razorpayKeyId).trim() } : {}),
      razorpayKeySecret: this.resolveSecretUpdate(body.razorpayKeySecret, prevPay.razorpayKeySecret),
      razorpayWebhookSecret: this.resolveSecretUpdate(body.razorpayWebhookSecret, prevPay.razorpayWebhookSecret),
      ...(body.razorpayIsLive !== undefined ? { razorpayIsLive: Boolean(body.razorpayIsLive) } : {}),
    };

    const nextSms = {
      ...prevSms,
      ...(body.smsProvider !== undefined ? { smsProvider: String(body.smsProvider) } : {}),
      ...(body.smsSenderId !== undefined ? { smsSenderId: String(body.smsSenderId) } : {}),
      smsApiKey: this.resolveSecretUpdate(body.msg91AuthKey ?? body.smsApiKey, prevSms.smsApiKey),
      ...(body.whatsappApiUrl !== undefined ? { whatsappApiUrl: String(body.whatsappApiUrl).trim() } : {}),
      ...(body.whatsappPhoneId !== undefined ? { whatsappPhoneId: String(body.whatsappPhoneId).trim() } : {}),
      whatsappToken: this.resolveSecretUpdate(body.whatsappToken, prevSms.whatsappToken),
    };

    const nextEnv = {
      ...prevEnv,
      ...(body.appUrl !== undefined ? { appUrl: String(body.appUrl).trim() } : {}),
      ...(body.frontendUrl !== undefined ? { frontendUrl: String(body.frontendUrl).trim() } : {}),
      ...(body.corsAllowedOrigins !== undefined ? { corsAllowedOrigins: String(body.corsAllowedOrigins).trim() } : {}),
      ...(body.redisEnabled !== undefined ? { redisEnabled: Boolean(body.redisEnabled) } : {}),
      ...(body.redisHost !== undefined ? { redisHost: String(body.redisHost).trim() } : {}),
      ...(body.redisPort !== undefined ? { redisPort: String(body.redisPort).trim() } : {}),
      ...(body.googleClientId !== undefined ? { googleClientId: String(body.googleClientId).trim() } : {}),
      googleClientSecret: this.resolveSecretUpdate(body.googleClientSecret, prevEnv.googleClientSecret),
      ...(body.smtpHost !== undefined ? { smtpHost: String(body.smtpHost).trim() } : {}),
      ...(body.smtpPort !== undefined ? { smtpPort: String(body.smtpPort).trim() } : {}),
      ...(body.smtpUser !== undefined ? { smtpUser: String(body.smtpUser).trim() } : {}),
      smtpPass: this.resolveSecretUpdate(body.smtpPass, prevEnv.smtpPass),
      ...(body.smtpFrom !== undefined ? { smtpFrom: String(body.smtpFrom).trim() } : {}),
    };

    await this.prisma.$transaction(async (tx) => {
      await tx.tenantSettings.upsert({
        where: { tenantId },
        update: {
          cloudStorageConfig: nextCloud,
          paymentGatewayConfig: nextPay,
          smsWhatsappConfig: nextSms,
          databaseConfig: nextEnv,
        },
        create: {
          tenantId,
          businessName: 'Kashi Service',
          cloudStorageConfig: nextCloud,
          paymentGatewayConfig: nextPay,
          smsWhatsappConfig: nextSms,
          databaseConfig: nextEnv,
        },
      });

      if (nextPay.razorpayKeyId) {
        const existingGw = await tx.paymentGateway.findFirst({ where: { tenantId, provider: 'razorpay' } });
        if (existingGw) {
          await tx.paymentGateway.update({
            where: { id: existingGw.id },
            data: {
              keyId: nextPay.razorpayKeyId,
              keySecret: nextPay.razorpayKeySecret || existingGw.keySecret,
              webhookSecret: nextPay.razorpayWebhookSecret || existingGw.webhookSecret,
              isLive: Boolean(nextPay.razorpayIsLive),
              isActive: true,
            },
          });
        } else {
          await tx.paymentGateway.create({
            data: {
              tenantId,
              provider: 'razorpay',
              name: 'Razorpay PG',
              keyId: nextPay.razorpayKeyId,
              keySecret: nextPay.razorpayKeySecret || '',
              webhookSecret: nextPay.razorpayWebhookSecret || '',
              isLive: Boolean(nextPay.razorpayIsLive),
              isActive: true,
            },
          });
        }
      }
    });

    return this.getIntegrationCredentials(tenantId);
  }

  async getPublicClientConfig(tenantId: string) {
    const settings = await this.prisma.tenantSettings.findUnique({
      where: { tenantId },
      select: { databaseConfig: true },
    });
    const env = (settings?.databaseConfig || {}) as Record<string, any>;
    return {
      googleClientId: env.googleClientId || process.env.GOOGLE_CLIENT_ID || '',
      frontendUrl: env.frontendUrl || process.env.FRONTEND_URL || 'http://localhost:4000',
    };
  }
}
