import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { PrismaService } from '../../database/prisma.service';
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
  @Patch(['events/catalog/:id', 'platform/events/catalog/:id', 'kashi/events/catalog/:id'])
  async updateEventCatalogItem(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.verticals.updateEventCatalogItem(id, body) };
  }

  @Patch(['events/catalog/:id/status', 'platform/events/catalog/:id/status', 'kashi/events/catalog/:id/status'])
  async toggleEventCatalogStatus(@Param('id') id: string, @Body() body: { status?: string }) {
    const cur = await this.prisma.eventCatalogItem.findUnique({ where: { id } });
    const nextStatus = body.status || (cur?.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
    return { success: true, data: await this.prisma.eventCatalogItem.update({ where: { id }, data: { status: nextStatus } }) };
  }

  @Delete(['events/catalog/:id', 'platform/events/catalog/:id', 'kashi/events/catalog/:id'])
  async deleteEventCatalogItem(@Param('id') id: string) {
    await this.prisma.eventCatalogItem.delete({ where: { id } });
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
    return { success: true, data: await this.verticals.createEventBooking(tenantId, body) };
  }

  // =========================================================================
  // 2. REAL ESTATE PLOTTING / KASHIPLOT
  // =========================================================================
  @Public()
  @Get(['plotting/colonies', 'platform/plotting/colonies', 'kashi/plotting/colonies'])
  async listColonies(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.verticals.listColoniesWithPlots(tenantId) };
  }

  @Post(['plotting/colonies', 'platform/plotting/colonies', 'kashi/plotting/colonies'])
  async createColony(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.colony.create({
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
      }),
    };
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
    const colony = body.colonyId
      ? await this.prisma.colony.findUnique({ where: { id: body.colonyId } })
      : await this.prisma.colony.findFirst({ where: { tenantId } });
    const plot = await this.prisma.plot.create({
      data: {
        tenantId,
        colonyId: colony?.id || body.colonyId,
        number: body.number,
        colonyName: colony?.name || body.colonyName || '',
        location: colony?.location || body.location || '',
        biswa: Number(body.biswa || 1),
        sizeSqFt: Number(body.sizeSqFt || 1000),
        ratePerBiswa: Number(body.ratePerBiswa || 0),
        grossPrice: Number(body.grossPrice || body.price || 0),
        discount: Number(body.discount || 0),
        price: Number(body.price || 0),
        roadWidth: body.roadWidth || '30 Ft',
        dimensions: body.dimensions || '',
        facing: body.facing || 'East',
        amenities: body.amenities || [],
        images: body.images || [],
        tokenAmount: Number(body.tokenAmount || 51000),
      },
    });
    return { success: true, data: { ...plot, _id: plot.id } };
  }

  @Put(['plotting/plots/:id', 'platform/plotting/plots/:id', 'kashi/plotting/plots/:id'])
  async updatePlot(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.plot.update({ where: { id }, data: body }) };
  }

  @Delete(['plotting/plots/:id', 'platform/plotting/plots/:id', 'kashi/plotting/plots/:id'])
  async deletePlot(@Param('id') id: string) {
    await this.prisma.plot.delete({ where: { id } });
    return { success: true };
  }

  @Public()
  @Post(['plotting/book', 'platform/plotting/book', 'kashi/plotting/book'])
  async bookPlot(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.verticals.createPlotBooking(tenantId, body) };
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

  // =========================================================================
  // 3. OFFICE & COMMERCIAL RENT + ELECTRICITY METER
  // =========================================================================
  @Public()
  @Get(['rent/floors', 'platform/rent/floors', 'kashi/rent/floors'])
  async listFloors(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.rentalFloor.findMany({ where: { tenantId }, include: { halls: true } }) };
  }

  @Post(['rent/floors', 'platform/rent/floors', 'kashi/rent/floors'])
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
        },
      }),
    };
  }

  @Public()
  @Get(['rent/assets', 'rent/leases', 'platform/rent/assets', 'platform/rent/leases', 'kashi/rent/assets', 'kashi/rent/leases'])
  async listRentalLeases(@CurrentTenantId() tenantId: string, @Query('propertyType') propertyType?: string) {
    const leases = await this.prisma.rentalLease.findMany({
      where: { tenantId, ...(propertyType ? { propertyType } : {}) },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: { total: leases.length, assets: leases, leases } };
  }

  @Post(['rent/leases', 'platform/rent/leases', 'kashi/rent/leases'])
  async createLease(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const lease = await this.prisma.rentalLease.create({
      data: {
        tenantId,
        houseName: body.houseName || body.name,
        propertyType: body.propertyType || 'HOUSE',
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
        electricityBillingCycle: body.electricityBillingCycle || { previousReading: 0, currentReading: 0, unitsConsumed: 0 },
        features: body.features || [],
        status: body.status || 'ACTIVE_LEASE',
      },
    });
    return { success: true, data: lease };
  }

  @Post(['rent/leases/:id/electricity', 'platform/rent/leases/:id/electricity', 'kashi/rent/leases/:id/electricity'])
  async recordElectricity(
    @Param('id') id: string,
    @Body() body: { previousReading?: number; currentReading: number; ratePerUnit?: number },
  ) {
    return { success: true, data: await this.verticals.recordRentalElectricityReading(id, body) };
  }

  // =========================================================================
  // 4. RB SOFTWARE HUB, PROJECTS, INQUIRIES & INTERNSHIPS
  // =========================================================================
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
        data: { tenantId, name: body.name, priceRange: body.priceRange || '', description: body.description || '' },
      }),
    };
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

  @Post(['software/projects', 'platform/software/projects', 'kashi/software/projects'])
  async createSoftwareProject(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.softwareProject.create({
        data: {
          tenantId,
          name: body.name,
          categoryId: body.categoryId || null,
          categoryName: body.categoryName || 'SaaS Platform',
          services: body.services || [],
          description: body.description || '',
          features: body.features || [],
          licenseType: body.licenseType || 'SaaS Subscription',
          price: Number(body.price || 0),
          discount: Number(body.discount || 0),
          clientIndustry: body.clientIndustry || '',
          redirectUrl: body.redirectUrl || '',
        },
      }),
    };
  }

  @Put(['software/projects/:id', 'platform/software/projects/:id', 'kashi/software/projects/:id'])
  async updateSoftwareProject(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.softwareProject.update({ where: { id }, data: body }) };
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
          phone: body.phone || '',
          email: body.email || '',
          projectType: body.projectType || 'Web / SaaS Application',
          budget: body.budget || '',
          details: body.details || '',
        },
      }),
    };
  }

  @Patch(['software/inquiries/:id', 'platform/software/inquiries/:id', 'kashi/software/inquiries/:id'])
  async updateSoftwareInquiry(@Param('id') id: string, @Body() body: { status?: string }) {
    return {
      success: true,
      data: await this.prisma.softwareInquiry.update({ where: { id }, data: { status: body.status } }),
    };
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

