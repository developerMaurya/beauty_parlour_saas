import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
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

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ELECTRONICS, ELECTRICAL & SOLAR SHOP
  // ═══════════════════════════════════════════════════════════════════════════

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

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/electronics/summary')
  async adminElectronicsSummary(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.ops.getElectronicsSummary(tenantId) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/electronics/categories')
  async listElectronicsCategories(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listElectronicsCategories(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/electronics/categories')
  async createElectronicsCategory(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createElectronicsCategory(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/electronics/categories/:id')
  async deleteElectronicsCategory(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteElectronicsCategory(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/electronics/products')
  async adminListElectronicsProducts(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listElectronicsProducts(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/electronics/products')
  async adminCreateElectronicsProduct(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createElectronicsProduct(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/electronics/products/:id')
  async adminUpdateElectronicsProduct(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateElectronicsProduct(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/electronics/products/:id')
  async adminDeleteElectronicsProduct(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteElectronicsProduct(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/electronics/orders')
  async adminListElectronicsOrders(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listElectronicsOrders(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/electronics/orders')
  async adminCreateElectronicsOrder(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createElectronicsOrder(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/electronics/orders/:id')
  async adminUpdateElectronicsOrder(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateElectronicsOrderStatus(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/electronics/repairs')
  async adminListRepairJobs(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listRepairJobCards(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/electronics/repairs')
  async adminCreateRepairJob(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createRepairJobCard(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/electronics/repairs/:id')
  async adminUpdateRepairJob(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateRepairJobCard(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/electronics/solar')
  async adminListSolarProjects(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listSolarProjects(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/electronics/solar')
  async adminCreateSolarProject(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createSolarProject(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/electronics/solar/:id')
  async adminUpdateSolarProject(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateSolarProject(id, body) };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. BUILDING CONSTRUCTION CONSULTANCY
  // ═══════════════════════════════════════════════════════════════════════════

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

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/construction/projects')
  async adminListConstructionProjects(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listConstructionProjects(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/construction/projects')
  async adminCreateConstructionProject(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createConstructionProject(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/construction/projects/:id')
  async adminUpdateConstructionProject(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateConstructionProject(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/construction/material-rates')
  async adminListMaterialRates(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listMaterialRates(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/construction/material-rates')
  async adminCreateMaterialRate(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createMaterialRate(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/construction/site-visits')
  async adminListSiteVisits(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listSiteVisits(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/construction/site-visits')
  async adminCreateSiteVisit(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createSiteVisit(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/construction/site-visits/:id')
  async adminUpdateSiteVisit(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateSiteVisit(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/construction/contractors')
  async adminListContractors(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listContractors(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/construction/contractors')
  async adminCreateContractor(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createContractor(tenantId, body) };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. PHOTOGRAPHY & VIDEOGRAPHY BOOKING
  // ═══════════════════════════════════════════════════════════════════════════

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
  @Get(['public/videography/availability', 'admin/videography/availability'])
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

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/videography/packages')
  async adminListPhotographyPackages(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listPhotographyPackages(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/videography/packages')
  async adminCreatePhotographyPackage(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createPhotographyPackage(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/videography/bookings')
  async adminListPhotographyBookings(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listPhotographyBookings(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/videography/bookings')
  async adminCreatePhotographyBooking(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createPhotographyBooking(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/videography/bookings/:id')
  async adminUpdatePhotographyBooking(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updatePhotographyBooking(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/videography/equipment')
  async adminListCameraEquipments(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listCameraEquipments(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/videography/equipment')
  async adminCreateCameraEquipment(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createCameraEquipment(tenantId, body) };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. CAR BOOKING & VEHICLE FLEET
  // ═══════════════════════════════════════════════════════════════════════════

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
  @Get(['public/car-booking/availability', 'admin/car-booking/availability'])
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

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/car-booking/categories')
  async adminListVehicleCategories(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.ops.listVehicleCategories(tenantId) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/car-booking/categories')
  async adminCreateVehicleCategory(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createVehicleCategory(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/car-booking/vehicles')
  async adminListVehicles(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listVehicles(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/car-booking/vehicles')
  async adminCreateVehicle(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createVehicle(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/car-booking/bookings')
  async adminListVehicleBookings(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listVehicleBookings(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/car-booking/bookings')
  async adminCreateVehicleBooking(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createVehicleBooking(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/car-booking/bookings/:id')
  async adminUpdateVehicleBooking(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateVehicleBooking(id, body) };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. UNIFIED CROSS-VERTICAL ACCOUNTS, EXPENSES & P&L REPORTS
  // ═══════════════════════════════════════════════════════════════════════════

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/accounts/pnl')
  async getCrossVerticalPnl(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.ops.getCrossVerticalPnl(tenantId) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/accounts/expenses')
  async listExpenses(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listExpenses(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/accounts/expenses')
  async createExpense(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createExpense(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/accounts/expenses/:id')
  async deleteExpense(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteExpense(id) };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. COMPLETE CRUD & VERTICAL WORKFLOW APIS (ALL 9 .MD FILES)
  // ═══════════════════════════════════════════════════════════════════════════

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/electronics/categories/:id')
  async updateElectronicsCategory(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateElectronicsCategory(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/electronics/orders/:id')
  async deleteElectronicsOrder(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteElectronicsOrder(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/electronics/repairs/:id')
  async deleteRepairJob(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteRepairJob(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/electronics/solar/:id')
  async deleteSolarProject(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteSolarProject(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/construction/projects/:id')
  async deleteConstructionProject(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteConstructionProject(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/construction/material-rates/:id')
  async updateMaterialRate(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateMaterialRate(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/construction/material-rates/:id')
  async deleteMaterialRate(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteMaterialRate(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/construction/site-visits/:id')
  async deleteSiteVisit(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteSiteVisit(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/construction/contractors/:id')
  async updateContractor(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateContractor(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/construction/contractors/:id')
  async deleteContractor(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteContractor(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/videography/packages/:id')
  async updatePhotographyPackage(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updatePhotographyPackage(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/videography/packages/:id')
  async deletePhotographyPackage(@Param('id') id: string) {
    return { success: true, data: await this.ops.deletePhotographyPackage(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/videography/bookings/:id')
  async deletePhotographyBooking(@Param('id') id: string) {
    return { success: true, data: await this.ops.deletePhotographyBooking(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/videography/equipment/:id')
  async updateCameraEquipment(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateCameraEquipment(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/videography/equipment/:id')
  async deleteCameraEquipment(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteCameraEquipment(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/car-booking/categories/:id')
  async updateVehicleCategory(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateVehicleCategory(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/car-booking/categories/:id')
  async deleteVehicleCategory(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteVehicleCategory(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/car-booking/vehicles/:id')
  async updateVehicle(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateVehicle(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/car-booking/vehicles/:id')
  async deleteVehicle(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteVehicle(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/car-booking/bookings/:id')
  async deleteVehicleBooking(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteVehicleBooking(id) };
  }

  // Suppliers & Purchases (Parlour + Electronics)
  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/suppliers')
  async listSuppliers(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listSuppliers(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/suppliers')
  async createSupplier(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createSupplier(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Delete('admin/suppliers/:id')
  async deleteSupplier(@Param('id') id: string) {
    return { success: true, data: await this.ops.deleteSupplier(id) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/purchases')
  async listPurchases(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listPurchases(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/purchases')
  async createPurchase(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createPurchase(tenantId, body) };
  }

  // House Rent Ledgers & Complaints (houseRant.md)
  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/rent/records')
  async listRentRecords(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listRentRecords(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/rent/records')
  async createRentRecord(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createRentRecord(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/rent/records/:id')
  async updateRentRecord(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateRentRecord(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/rent/complaints')
  async listRentComplaints(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const res = await this.ops.listRentComplaints(tenantId, query);
    return { success: true, ...res, data: res.items };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/rent/complaints')
  async createRentComplaint(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createRentComplaint(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/rent/complaints/:id')
  async updateRentComplaint(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateRentComplaint(id, body) };
  }

  // Event Ops (Crew Salary, Material Issue/Return, Add-ons, P&L) & Plotting EMI
  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/events/bookings/:id/ops')
  async updateEventBookingOps(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.updateEventBookingOps(id, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/plotting/bookings/:id/installment')
  async recordPlotInstallment(@Param('id') id: string, @Body() body: { amount: number }) {
    return { success: true, data: await this.ops.recordPlotInstallment(id, body.amount) };
  }

  // Software Internships, Contracts & Institute Tests (software.md)
  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/software/internships')
  async listSoftwareInternships(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.ops.listSoftwareInternships(tenantId) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/software/internships')
  async createInternshipProgram(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createInternshipProgram(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/software/contracts')
  async createInternContract(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createInternContract(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/academy/tests')
  async listAcademyTests(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.ops.listAcademyTests(tenantId) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/academy/tests')
  async createAcademyTest(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.ops.createAcademyTest(tenantId, body) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/academy/tests/:id/attempt')
  async submitTestAttempt(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    return { success: true, data: await this.ops.submitTestAttempt(tenantId, id, body) };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. ENV & INTEGRATION CREDENTIALS VAULT (POSTGRESQL-BACKED)
  // ═══════════════════════════════════════════════════════════════════════════

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Get('admin/integrations/credentials')
  async getIntegrationCredentials(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.ops.getIntegrationCredentials(tenantId) };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Post('admin/integrations/credentials')
  async saveIntegrationCredentialsPost(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      message: 'Environment & integration credentials persisted in PostgreSQL',
      data: await this.ops.saveIntegrationCredentials(tenantId, body),
    };
  }

  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER')
  @Patch('admin/integrations/credentials')
  async saveIntegrationCredentialsPatch(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      message: 'Environment & integration credentials persisted in PostgreSQL',
      data: await this.ops.saveIntegrationCredentials(tenantId, body),
    };
  }

  @Public()
  @Get('public/integrations/client-config')
  async getPublicIntegrationClientConfig(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.ops.getPublicClientConfig(tenantId) };
  }
}
