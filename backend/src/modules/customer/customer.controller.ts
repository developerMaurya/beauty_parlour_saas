import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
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
      const [eOrders, pubInq, evBooks, carBooks, photoBooks] = await Promise.all([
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
      ]);
      electronicsOrders = eOrders;
      inquiries = pubInq;
      verticalBookings = [
        ...evBooks.map((e) => ({ id: e.id, division: 'EVENTS', ref: e.bookingNumber, title: e.itemName, date: e.eventDate, amount: Number(e.totalAmount || 0), status: e.status })),
        ...carBooks.map((c) => ({ id: c.id, division: 'CAR_FLEET', ref: c.bookingNumber, title: `${c.pickupLocation} → ${c.dropLocation}`, date: c.eventDate, amount: Number(c.totalAmount || 0), status: c.status })),
        ...photoBooks.map((p) => ({ id: p.id, division: 'VIDEOGRAPHY', ref: p.bookingNumber, title: p.packageName || 'Cinema Shoot', date: p.primaryEventDate, amount: Number(p.totalAmount || 0), status: p.deliveryStatus })),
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
    return { success: true, data: await this.prisma.customer.update({ where: { id: customerId }, data: body }) };
  }

  @Get('addresses')
  async getAddresses(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.customerAddress.findMany({ where: { tenantId, customerId } }) };
  }

  @Post('addresses')
  async addAddress(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const customerId = await this.resolveCustomerId(tenantId, user);
    return { success: true, data: await this.prisma.customerAddress.create({ data: { tenantId, customerId, ...body } }) };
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

