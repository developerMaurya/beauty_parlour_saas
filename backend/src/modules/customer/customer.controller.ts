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
        take: 20,
      }),
      this.prisma.packagePurchase.findMany({ where: { tenantId, customerId } }),
      this.prisma.customerNotification.findMany({ where: { tenantId, customerId }, orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.bill.findMany({ where: { tenantId, customerId }, include: { items: true }, orderBy: { createdAt: 'desc' }, take: 20 }),
    ]);
    return { success: true, data: { customer, appointments, packages, notifications, bills } };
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

