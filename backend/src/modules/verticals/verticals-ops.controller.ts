import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { dispatchAdminWhatsApp } from '../../common/whatsapp-notify.util';
import { PrismaService } from '../../database/prisma.service';
import { VerticalsOpsService } from './verticals-ops.service';

@Controller()
export class VerticalsOpsController {
  constructor(
    private readonly ops: VerticalsOpsService,
    private readonly prisma: PrismaService,
  ) {}

  // ── Electronics Public Storefront ──────────────────────────────────────────
  @Public()
  @Get(['public/electronics/overview', 'electronics/overview'])
  async publicElectronicsOverview(
    @CurrentTenantId() tenantId: string,
    @Query() query: Record<string, any>,
  ) {
    const [categories, products, summary] = await Promise.all([
      this.ops.listElectronicsCategories(tenantId, { limit: 100 }),
      this.ops.listElectronicsProducts(tenantId, { limit: query.limit || 100, ...query, status: 'ACTIVE' }),
      this.ops.getElectronicsSummary(tenantId),
    ]);
    return {
      success: true,
      data: {
        categories: categories.items,
        products: products.items,
        meta: products.meta,
        summary,
      },
    };
  }

  @Public()
  @Get('public/electronics/products')
  async publicElectronicsProducts(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const data = await this.ops.listElectronicsProducts(tenantId, { limit: query.limit || 100, ...query, status: 'ACTIVE' });
    return { success: true, ...data, data: data.items };
  }

  @Public()
  @Post('public/electronics/orders')
  async createPublicElectronicsOrder(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const data: any = await this.ops.createElectronicsOrder(tenantId, { ...body, orderSource: 'ONLINE' });
    const waMeta = await dispatchAdminWhatsApp(this.prisma, tenantId, {
      typeLabel: 'Electronics Order',
      referenceNo: data.orderNumber,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      amount: Number(data.grandTotal || 0),
      address: data.shippingAddress,
      notes: body.notes || '',
    });
    return { success: true, message: 'Electronics order placed successfully', data: { ...data, ...waMeta }, ...waMeta };
  }

  @Public()
  @Post('public/electronics/repairs')
  async createPublicRepairRequest(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const data: any = await this.ops.createRepairJobCard(tenantId, body);
    const waMeta = await dispatchAdminWhatsApp(this.prisma, tenantId, {
      typeLabel: 'Appliance Repair Request',
      referenceNo: data.jobNumber,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      title: `${data.brand || ''} ${data.productType || 'Appliance'}`.trim(),
      notes: data.issueDescription,
    });
    return { success: true, message: 'Repair job card registered', data: { ...data, ...waMeta }, ...waMeta };
  }

  @Public()
  @Post('public/electronics/solar-survey')
  async createPublicSolarSurvey(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const data: any = await this.ops.createSolarProject(tenantId, body);
    const waMeta = await dispatchAdminWhatsApp(this.prisma, tenantId, {
      typeLabel: 'Solar Site Survey Request',
      referenceNo: data.projectNumber,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      title: `${data.systemSizeKw || 3}kW Solar Survey`,
      address: data.siteAddress,
    });
    return { success: true, message: 'Solar site survey scheduled', data: { ...data, ...waMeta }, ...waMeta };
  }

  // ── Building Construction Public ───────────────────────────────────────────
  @Public()
  @Get(['public/construction/overview', 'construction/overview'])
  async publicConstructionOverview(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const [projects, materialRates, contractors] = await Promise.all([
      this.ops.listConstructionProjects(tenantId, query),
      this.ops.listMaterialRates(tenantId, { limit: 100 }),
      this.ops.listContractors(tenantId, { status: 'ACTIVE', limit: 50 }),
    ]);
    return {
      success: true,
      data: {
        projects: projects.items,
        meta: projects.meta,
        materialRates: materialRates.items,
        contractors: contractors.items,
      },
    };
  }

  @Public()
  @Get('public/construction/estimate')
  async publicEstimateMaterials(
    @Query('builtUpAreaSqFt') builtUpAreaSqFt?: string,
    @Query('floorsCount') floorsCount?: string,
  ) {
    return {
      success: true,
      data: this.ops.estimateConstructionQuantities(Number(builtUpAreaSqFt || 1200), Number(floorsCount || 1)),
    };
  }

  @Public()
  @Post('public/construction/site-visit')
  async createPublicSiteVisit(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      message: 'Site visit consultation booked',
      data: await this.ops.createSiteVisit(tenantId, body),
    };
  }

  // ── Videography Public ─────────────────────────────────────────────────────
  @Public()
  @Get(['public/videography/overview', 'videography/overview'])
  async publicVideographyOverview(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const packages = await this.ops.listPhotographyPackages(tenantId, { limit: query.limit || 100, ...query });
    return {
      success: true,
      data: {
        packages: packages.items,
        meta: packages.meta,
      },
    };
  }

  @Public()
  @Get('public/videography/availability')
  async checkVideographyAvailability(
    @CurrentTenantId() tenantId: string,
    @Query('eventDate') eventDate: string,
  ) {
    return {
      success: true,
      data: await this.ops.checkPhotographyAvailability(tenantId, eventDate || new Date().toISOString().split('T')[0]),
    };
  }

  @Public()
  @Post('public/videography/bookings')
  async createPublicVideographyBooking(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const data: any = await this.ops.createPhotographyBooking(tenantId, body);
    const waMeta = await dispatchAdminWhatsApp(this.prisma, tenantId, {
      typeLabel: 'Photo & Videography Booking',
      referenceNo: data.bookingNumber,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      title: data.eventType || 'Shoot Package',
      date: data.eventDate,
      amount: Number(data.totalAmount || 0),
      address: data.venue,
    });
    return { success: true, message: 'Photography & videography booking confirmed', data: { ...data, ...waMeta }, ...waMeta };
  }

  // ── Car Booking Public ─────────────────────────────────────────────────────
  @Public()
  @Get(['public/car-booking/overview', 'car-booking/overview'])
  async publicCarBookingOverview(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const [categories, vehicles] = await Promise.all([
      this.ops.listVehicleCategories(tenantId),
      this.ops.listVehicles(tenantId, { limit: query.limit || 100, ...query }),
    ]);
    return {
      success: true,
      data: {
        categories,
        vehicles: vehicles.items,
        meta: vehicles.meta,
      },
    };
  }

  @Public()
  @Get('public/car-booking/availability')
  async checkVehicleAvailability(
    @CurrentTenantId() tenantId: string,
    @Query('eventDate') eventDate: string,
    @Query('vehicleIds') vehicleIds?: string,
  ) {
    const ids = vehicleIds ? vehicleIds.split(',').map((s) => s.trim()).filter(Boolean) : [];
    return {
      success: true,
      data: await this.ops.checkVehicleAvailability(
        tenantId,
        eventDate || new Date().toISOString().split('T')[0],
        ids,
      ),
    };
  }

  @Public()
  @Post('public/car-booking/bookings')
  async createPublicVehicleBooking(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const data: any = await this.ops.createVehicleBooking(tenantId, { ...body, bookingSource: 'ONLINE' });
    const waMeta = await dispatchAdminWhatsApp(this.prisma, tenantId, {
      typeLabel: 'Car & Fleet Booking',
      referenceNo: data.bookingNumber,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      date: data.eventDate,
      amount: Number(data.totalAmount || 0),
      address: `${data.pickupLocation || ''} → ${data.dropLocation || ''}`.trim(),
      notes: data.notes,
    });
    return { success: true, message: 'Vehicle fleet booking confirmed', data: { ...data, ...waMeta }, ...waMeta };
  }

  @Public()
  @Get('public/integrations/client-config')
  async getPublicIntegrationClientConfig(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.ops.getPublicClientConfig(tenantId) };
  }
}
