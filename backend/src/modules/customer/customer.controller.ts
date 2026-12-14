import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../database/prisma.service';
import { PublicGuestService } from '../public/public-guest.service';

@Roles('CUSTOMER', 'ADMIN', 'TENANT_ADMIN')
@Controller('customer')
export class CustomerController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly publicService: PublicGuestService,
  ) {}

  private async resolveCustomerId(tenantId: string, user: Record<string, any>) {
    if (user?.customerId) return String(user.customerId);
    const c = await this.prisma.customer.findFirst({ where: { tenantId } });
    return c?.id || String(user?.sub || '');
  }

  @Get(['dashboard', 'dashboard/overview'])
  async getDashboard(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    const [customer, appointments, packages, notifications, bills] = await Promise.all([
      this.prisma.customer.findUnique({ where: { id: customerId } }),
      this.prisma.appointment.findMany({
        where: { tenantId, customerId },
        include: { branch: true, staff: true },
        orderBy: { createdAt: 'desc' },
        take: 25,
      }),
      this.prisma.packagePurchase.findMany({ where: { tenantId, customerId }, include: { package: true } }),
      this.prisma.customerNotification.findMany({ where: { tenantId, customerId }, orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.bill.findMany({ where: { tenantId, customerId }, include: { items: true }, orderBy: { createdAt: 'desc' }, take: 25 }),
    ]);

    const phoneTail = String(customer?.phone || '').replace(/\D/g, '').slice(-10);
    let electronicsOrders: any[] = [];
    let inquiries: any[] = [];
    let verticalBookings: any[] = [];

    if (phoneTail.length >= 6) {
      const [eOrders, pubInq, swInq, evBooks, carBooks, photoBooks, plotBooks, leases, repairs, solarLeads, siteVisits] =
        await Promise.all([
          this.prisma.electronicsOrder.findMany({
            where: { tenantId, customerPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 15,
          }),
          this.prisma.inquiry.findMany({
            where: { tenantId, customerPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 20,
          }),
          this.prisma.softwareInquiry.findMany({
            where: { tenantId, phone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
          this.prisma.eventBooking.findMany({
            where: { tenantId, customerPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
          this.prisma.vehicleBooking.findMany({
            where: { tenantId, customerPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
          this.prisma.photographyBooking.findMany({
            where: { tenantId, customerPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
          this.prisma.plotBooking.findMany({
            where: { tenantId, buyerPhone: { contains: phoneTail } },
            include: { plot: true },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
          this.prisma.rentalLease.findMany({
            where: { tenantId, tenantPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
          this.prisma.repairJobCard.findMany({
            where: { tenantId, customerPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
          this.prisma.solarProject.findMany({
            where: { tenantId, customerPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
          this.prisma.siteVisitRequest.findMany({
            where: { tenantId, customerPhone: { contains: phoneTail } },
            orderBy: { createdAt: 'desc' },
            take: 10,
          }),
        ]);
      electronicsOrders = eOrders;
      inquiries = [
        ...pubInq,
        ...swInq.map((s) => ({
          id: s.id,
          inquiryNumber: s.inquiryCode,
          serviceType: 'software',
          serviceName: s.projectType || 'RB Software Inquiry',
          notes: s.details,
          status: s.status,
          createdAt: s.createdAt,
        })),
      ];
      verticalBookings = [
        ...evBooks.map((e) => ({
          id: e.id,
          division: 'EVENTS',
          ref: e.bookingNumber,
          title: e.itemName,
          date: e.eventDate,
          amount: Number(e.totalAmount || 0),
          paidAmount: Number(e.advancePaid || 0),
          dueAmount: Number(e.balanceAmount || 0),
          status: e.status,
          details: [e.venue, e.notes].filter(Boolean).join(' • '),
          paymentMode: e.paymentMode,
        })),
        ...carBooks.map((c) => ({
          id: c.id,
          division: 'CAR_FLEET',
          ref: c.bookingNumber,
          title: `${c.pickupLocation} → ${c.dropLocation}`,
          date: c.eventDate,
          endDate: c.returnDate,
          amount: Number(c.totalAmount || 0),
          paidAmount: Number(c.advancePaid || 0),
          dueAmount: Number(c.dueAmount || 0),
          status: c.status,
          details: c.bookingType,
        })),
        ...photoBooks.map((p) => ({
          id: p.id,
          division: 'VIDEOGRAPHY',
          ref: p.bookingNumber,
          title: p.packageName || 'Cinema Shoot',
          date: p.primaryEventDate,
          amount: Number(p.totalAmount || 0),
          paidAmount: Number(p.advancePaid || 0),
          dueAmount: Number(p.dueAmount || 0),
          status: p.deliveryStatus || p.status,
          details: p.venue,
          paymentMode: p.paymentMode,
        })),
        ...plotBooks.map((pl) => ({
          id: pl.id,
          division: 'PLOTTING',
          ref: `PLOT-${pl.plot?.number || 'UNIT'}`,
          title: `${pl.plot?.colonyName || 'Residential Colony'} — Plot #${pl.plot?.number || ''}`,
          date: String(pl.createdAt).slice(0, 10),
          amount: Number(pl.totalPrice || 0),
          paidAmount: Number(pl.tokenPaid || 0),
          dueAmount: Number(pl.balanceAmount || 0),
          status: pl.status,
          details: [pl.plot?.location, pl.emiMonths ? `${pl.emiMonths} month payment plan` : ''].filter(Boolean).join(' • '),
        })),
        ...leases.map((rl) => ({
          id: rl.id,
          division: 'RENT',
          ref: rl.propertyType,
          title: rl.houseName,
          date: rl.checkInDate || rl.bookingDate || String(rl.createdAt).slice(0, 10),
          amount: Number(rl.monthlyRent || 0),
          paidAmount: Number(rl.advancePaid || 0),
          dueAmount: null,
          amountLabel: 'Monthly rent',
          status: rl.status,
          details: [rl.location, rl.bookingMonth ? `Lease: ${rl.bookingMonth}` : ''].filter(Boolean).join(' • '),
        })),
        ...repairs.map((rp) => ({
          id: rp.id,
          division: 'REPAIR',
          ref: rp.jobNumber,
          title: `${rp.deviceType} — ${rp.problemReported}`,
          date: String(rp.createdAt).slice(0, 10),
          amount: Number(rp.totalEstimate || 0),
          paidAmount: Number(rp.paidAmount || 0),
          dueAmount: Math.max(0, Number(rp.totalEstimate || 0) - Number(rp.paidAmount || 0)),
          status: rp.status,
          details: [rp.brand, rp.technicianName ? `Technician: ${rp.technicianName}` : ''].filter(Boolean).join(' • '),
        })),
        ...solarLeads.map((sl) => ({
          id: sl.id,
          division: 'SOLAR',
          ref: sl.leadNumber,
          title: `${Number(sl.capacityKw || 3)} kW Rooftop Solar`,
          date: sl.surveyDate || String(sl.createdAt).slice(0, 10),
          amount: Number(sl.quotedAmount || 0),
          paidAmount: Number(sl.paidAmount || 0),
          dueAmount: Math.max(0, Number(sl.quotedAmount || 0) - Number(sl.paidAmount || 0)),
          status: sl.installationStatus,
          details: [sl.address, sl.systemType].filter(Boolean).join(' • '),
        })),
        ...siteVisits.map((sv) => ({
          id: sv.id,
          division: 'CONSTRUCTION',
          ref: sv.visitNumber,
          title: `${sv.visitType} — ${sv.siteLocation}`,
          date: sv.preferredDate,
          amount: Number(sv.visitFee || 0),
          paidAmount: null,
          dueAmount: null,
          status: sv.status,
          details: sv.assignedEngineer ? `Engineer: ${sv.assignedEngineer}` : '',
        })),
      ];
    }

    return {
      success: true,
      data: {
        customer,
        appointments,
        packages,
        notifications,
        bills,
        electronicsOrders,
        inquiries,
        verticalBookings,
      },
    };
  }

  @Get('profile')
  async getProfile(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.customer.findUnique({ where: { id: customerId } }) };
  }

  @Patch('profile')
  async updateProfile(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    const data: Record<string, any> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.email !== undefined) data.email = String(body.email).trim();
    if (body.phone !== undefined) data.phone = String(body.phone).trim();
    return { success: true, data: await this.prisma.customer.update({ where: { id: customerId }, data }) };
  }

  @Get('addresses')
  async getAddresses(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.customerAddress.findMany({ where: { tenantId, customerId } }) };
  }

  @Post('addresses')
  async addAddress(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return {
      success: true,
      data: await this.prisma.customerAddress.create({
        data: {
          tenantId,
          customerId,
          name: String(body.name || body.label || 'Home').trim(),
          houseFlat: String(body.houseFlat || '').trim(),
          street: String(body.street || '').trim(),
          area: String(body.area || '').trim(),
          city: String(body.city || 'Varanasi').trim(),
          state: String(body.state || 'Uttar Pradesh').trim(),
          pincode: String(body.pincode || '221007').trim(),
          landmark: String(body.landmark || '').trim(),
          instructions: String(body.instructions || '').trim(),
          isDefault: Boolean(body.isDefault),
        },
      }),
    };
  }

  @Delete('addresses/:id')
  async deleteAddress(@Param('id') id: string) {
    await this.prisma.customerAddress.delete({ where: { id } });
    return { success: true };
  }

  @Get('appointments')
  async getAppointments(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return {
      success: true,
      data: await this.prisma.appointment.findMany({
        where: { tenantId, customerId },
        include: { branch: true, staff: true },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Post('appointments')
  async bookAppointment(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    const customer = await this.prisma.customer.findUnique({ where: { id: customerId } });
    return {
      success: true,
      data: await this.publicService.createBooking(tenantId, {
        ...body,
        customerName: customer?.name || body.customerName,
        customerPhone: customer?.phone || body.customerPhone,
        customerEmail: customer?.email || body.customerEmail,
      }),
    };
  }

  @Get('packages')
  async getPackages(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.packagePurchase.findMany({ where: { tenantId, customerId }, include: { package: true } }) };
  }

  @Get(['payments', 'invoices'])
  async getPayments(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.payment.findMany({ where: { tenantId, customerId }, orderBy: { paidAt: 'desc' } }) };
  }

  @Get('reviews')
  async getReviews(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.customerReview.findMany({ where: { tenantId, customerId } }) };
  }

  @Get('requests')
  async getRequests(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.customerRequest.findMany({ where: { tenantId, customerId }, orderBy: { createdAt: 'desc' } }) };
  }

  @Get('wishlist')
  async getWishlist(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return {
      success: true,
      data: await this.prisma.customerWishlistItem.findMany({
        where: { tenantId, customerId },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Post('wishlist')
  async addWishlistItem(
    @CurrentTenantId() tenantId: string,
    @CurrentUser() user: Record<string, any>,
    @Body() body: Record<string, any>,
  ) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    const title = String(body.title || '').trim();
    if (!title) {
      throw new BadRequestException('A wishlist item name is required.');
    }
    return {
      success: true,
      data: await this.prisma.customerWishlistItem.create({
        data: {
          tenantId,
          customerId,
          itemType: String(body.itemType || 'SERVICE').trim(),
          title,
          description: String(body.description || '').trim(),
          url: String(body.url || '').trim(),
        },
      }),
    };
  }

  @Delete('wishlist/:id')
  async deleteWishlistItem(
    @Param('id') id: string,
    @CurrentTenantId() tenantId: string,
    @CurrentUser() user: Record<string, any>,
  ) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    const result = await this.prisma.customerWishlistItem.deleteMany({ where: { id, tenantId, customerId } });
    return { success: true, deleted: result.count > 0 };
  }

  @Post('requests')
  async createRequest(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return {
      success: true,
      data: await this.prisma.customerRequest.create({
        data: {
          tenantId,
          customerId,
          ticketNumber: `REQ-${Date.now().toString().slice(-5)}`,
          requestType: body.requestType || 'GENERAL_SUPPORT',
          subject: body.subject || 'Customer Inquiry',
          description: body.description || '',
        },
      }),
    };
  }

  @Get('notifications')
  async getNotifications(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.customerNotification.findMany({ where: { tenantId, customerId }, orderBy: { createdAt: 'desc' } }) };
  }
}

