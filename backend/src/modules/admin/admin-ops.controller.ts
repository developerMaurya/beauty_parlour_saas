import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { PrismaService } from '../../database/prisma.service';
import { AdminService } from './admin.service';

@Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER', 'RECEPTIONIST', 'STAFF')
@Controller('admin')
export class AdminOpsController {
  constructor(
    private readonly adminService: AdminService,
    private readonly prisma: PrismaService,
  ) {}

  // ── Customers CRM ────────────────────────────────────────────────────────
  @Get('customers')
  @Post('customers/filter')
  async getCustomers(@CurrentTenantId() tenantId: string, @Query('search') search?: string) {
    const data = await this.prisma.customer.findMany({
      where: {
        tenantId,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return { success: true, data: data.map((c) => ({ ...c, _id: c.id })) };
  }

  @Post('customers')
  async createCustomer(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createCustomerQuick(tenantId, body) };
  }

  @Patch('customers/:id')
  async updateCustomer(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.customer.update({ where: { id }, data: body }) };
  }

  @Delete('customers/:id')
  async deleteCustomer(@Param('id') id: string) {
    await this.prisma.customer.delete({ where: { id } });
    return { success: true };
  }

  // ── Students & Academy LMS ───────────────────────────────────────────────
  @Get('students')
  @Post('students/filter')
  async getStudents(@CurrentTenantId() tenantId: string, @Query('vertical') vertical?: string) {
    const data = await this.prisma.student.findMany({
      where: { tenantId, ...(vertical ? { vertical: vertical.toUpperCase() } : {}) },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: data.map((s) => ({ ...s, _id: s.id })) };
  }

  @Post('students')
  async createStudent(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createStudentRecord(tenantId, body) };
  }

  @Patch('students/:id')
  async updateStudent(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.student.update({ where: { id }, data: body }) };
  }

  @Delete('students/:id')
  async deleteStudent(@Param('id') id: string) {
    await this.prisma.student.delete({ where: { id } });
    return { success: true };
  }

  @Get('student-plans')
  @Post('student-plans/filter')
  async getStudentPlans(@CurrentTenantId() tenantId: string) {
    const plans = await this.prisma.studentPlan.findMany({ where: { tenantId } });
    return { success: true, data: plans.map((p) => ({ ...p, _id: p.id })) };
  }

  @Post('student-plans')
  async createStudentPlan(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.studentPlan.create({
        data: { tenantId, name: body.name, price: Number(body.price || 0), description: body.description || '' },
      }),
    };
  }

  @Get('course-materials')
  @Post('course-materials/filter')
  async getCourseMaterials(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.courseMaterial.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }) };
  }

  @Post('course-materials')
  async createCourseMaterial(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.courseMaterial.create({
        data: {
          tenantId,
          title: body.title,
          category: body.category || 'Syllabus',
          type: body.type || 'pdf',
          fileUrl: body.fileUrl || '',
          fileName: body.fileName || '',
          description: body.description || '',
        },
      }),
    };
  }

  // ── Service Catalog, Packages, Offers, Coupons ───────────────────────────
  @Get('service-categories')
  @Post('service-categories/filter')
  async getServiceCategories(@CurrentTenantId() tenantId: string) {
    const cats = await this.prisma.serviceCategory.findMany({ where: { tenantId }, orderBy: { sortOrder: 'asc' } });
    return { success: true, data: cats.map((c) => ({ ...c, _id: c.id })) };
  }

  @Post('service-categories')
  async createServiceCategory(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.serviceCategory.create({
        data: {
          tenantId,
          name: body.name,
          slug: (body.slug || body.name).toLowerCase().replace(/[^a-z0-9-]/g, '-'),
          icon: body.icon || 'Sparkles',
          description: body.description || '',
        },
      }),
    };
  }

  @Get('services')
  @Post('services/filter')
  async getServices(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.service.findMany({
      where: { tenantId },
      include: { category: true, options: true, addons: true },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: data.map((s) => ({ ...s, _id: s.id })) };
  }

  @Post('services')
  async createService(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const cat = body.categoryId
      ? await this.prisma.serviceCategory.findUnique({ where: { id: body.categoryId } })
      : await this.prisma.serviceCategory.findFirst({ where: { tenantId } });
    const s = await this.prisma.service.create({
      data: {
        tenantId,
        categoryId: cat?.id || body.categoryId,
        name: body.name,
        description: body.description || '',
        price: Number(body.price || 0),
        discountPrice: Number(body.discountPrice || 0),
        durationMinutes: Number(body.durationMinutes || 30),
        imageUrl: body.imageUrl || '',
      },
    });
    return { success: true, data: { ...s, _id: s.id } };
  }

  @Patch('services/:id')
  async updateService(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.service.update({ where: { id }, data: body }) };
  }

  @Delete('services/:id')
  async deleteService(@Param('id') id: string) {
    await this.prisma.service.delete({ where: { id } });
    return { success: true };
  }

  @Get('packages')
  @Post('packages/filter')
  async getPackages(@CurrentTenantId() tenantId: string) {
    const pkgs = await this.prisma.package.findMany({
      where: { tenantId },
      include: { services: { include: { service: true } } },
    });
    return { success: true, data: pkgs.map((p) => ({ ...p, _id: p.id })) };
  }

  @Post('packages')
  async createPackage(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const pkg = await this.prisma.package.create({
      data: {
        tenantId,
        name: body.name,
        description: body.description || '',
        price: Number(body.price || 0),
        originalPrice: Number(body.originalPrice || body.price || 0),
        validityDays: Number(body.validityDays || 90),
      },
    });
    return { success: true, data: { ...pkg, _id: pkg.id } };
  }

  @Get('offers')
  @Post('offers/filter')
  async getOffers(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.offer.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
    return { success: true, data: list.map((o) => ({ ...o, _id: o.id })) };
  }

  @Post('offers')
  async createOffer(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.offer.create({
        data: {
          tenantId,
          name: body.name,
          description: body.description || '',
          discountType: body.discountType || 'percentage',
          discountValue: Number(body.discountValue || 10),
          minimumAmount: Number(body.minimumAmount || 0),
        },
      }),
    };
  }

  @Patch('offers/:id')
  async updateOffer(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.offer.update({ where: { id }, data: body }) };
  }

  @Delete('offers/:id')
  async deleteOffer(@Param('id') id: string) {
    await this.prisma.offer.delete({ where: { id } });
    return { success: true };
  }

  @Get('coupons')
  @Post('coupons/filter')
  async getCoupons(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.coupon.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
    return { success: true, data: list.map((c) => ({ ...c, _id: c.id })) };
  }

  @Post('coupons')
  async createCoupon(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.coupon.create({
        data: {
          tenantId,
          code: String(body.code || '').toUpperCase(),
          description: body.description || '',
          discountType: body.discountType || 'percentage',
          discountValue: Number(body.discountValue || 10),
          minimumAmount: Number(body.minimumAmount || 0),
          maximumDiscount: Number(body.maximumDiscount || 0),
        },
      }),
    };
  }

  @Delete('coupons/:id')
  async deleteCoupon(@Param('id') id: string) {
    await this.prisma.coupon.delete({ where: { id } });
    return { success: true };
  }

  @Get('sub-services')
  @Post('sub-services/filter')
  async getSubServices(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.subService.findMany({ where: { tenantId } }) };
  }

  @Post('sub-services')
  async createSubService(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.subService.create({
        data: { tenantId, name: body.name, description: body.description || '' },
      }),
    };
  }

  @Get('parlour-plans')
  @Post('parlour-plans/filter')
  async getParlourPlans(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.parlourPlan.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }) };
  }

  @Post('parlour-plans')
  async createParlourPlan(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.parlourPlan.create({
        data: {
          tenantId,
          name: body.name,
          tier: body.tier || 'Premium',
          description: body.description || '',
          price: Number(body.price || 0),
          durationMonths: Number(body.durationMonths || 6),
          includedServices: Array.isArray(body.includedServices || body.services)
            ? (body.includedServices || body.services)
            : [],
        },
      }),
    };
  }

  @Patch('parlour-plans/:id')
  async updateParlourPlan(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, ...safe } = body;
    return { success: true, data: await this.prisma.parlourPlan.update({ where: { id }, data: safe }) };
  }

  @Delete('parlour-plans/:id')
  async deleteParlourPlan(@Param('id') id: string) {
    await this.prisma.parlourPlan.delete({ where: { id } });
    return { success: true };
  }

  @Get('courses')
  async getCourses(@CurrentTenantId() tenantId: string, @Query('vertical') vertical?: string) {
    const data = await this.prisma.course.findMany({
      where: { tenantId, ...(vertical ? { vertical: vertical.toUpperCase() } : {}) },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data };
  }

  @Post('courses')
  async createCourse(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.course.create({
        data: {
          tenantId,
          name: body.name,
          code: body.code || `CRS-${Date.now().toString().slice(-4)}`,
          category: body.category || (body.vertical === 'COMPUTER' ? 'Computer Training' : body.vertical === 'SOFTWARE' ? 'Software Engineering' : 'Beauty Academy'),
          description: body.description || '',
          duration: Number(body.duration || 3),
          durationUnit: body.durationUnit || 'months',
          totalClasses: Number(body.totalClasses || 36),
          fee: Number(body.fee || 0),
          skills: Array.isArray(body.skills) ? body.skills : [],
          vertical: (body.vertical || 'PARLOUR').toUpperCase(),
          status: 'active',
        },
      }),
    };
  }

  @Patch('courses/:id')
  async updateCourse(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, ...safe } = body;
    return { success: true, data: await this.prisma.course.update({ where: { id }, data: safe }) };
  }

  @Delete('courses/:id')
  async deleteCourse(@Param('id') id: string) {
    await this.prisma.course.delete({ where: { id } });
    return { success: true };
  }

  // ── Appointments & 13-Stage Lifecycle ────────────────────────────────────
  @Get('appointments')
  @Post('appointments/filter')
  async getAppointments(@CurrentTenantId() tenantId: string, @Query('date') date?: string, @Query('status') status?: string) {
    const list = await this.prisma.appointment.findMany({
      where: { tenantId, ...(date ? { date } : {}), ...(status ? { status } : {}) },
      include: { customer: true, staff: true, branch: true },
      orderBy: [{ date: 'desc' }, { scheduledStartTime: 'asc' }],
      take: 100,
    });
    return { success: true, data: list.map((a) => ({ ...a, _id: a.id })) };
  }

  @Post('appointments/:id/confirm')
  async confirmAppt(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.transitionAppointment(tenantId, id, 'confirmed', 'WAITING') };
  }

  @Post('appointments/:id/check-in')
  async checkInAppt(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.transitionAppointment(tenantId, id, 'checked_in', 'CALLED') };
  }

  @Post('appointments/:id/start')
  async startAppt(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.transitionAppointment(tenantId, id, 'working', 'IN_SERVICE') };
  }

  @Post('appointments/:id/complete')
  async completeAppt(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.transitionAppointment(tenantId, id, 'completed', 'COMPLETED') };
  }

  @Post('appointments/:id/cancel')
  async cancelAppt(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.transitionAppointment(tenantId, id, 'cancelled', 'SKIPPED') };
  }

  // ── Inquiries ────────────────────────────────────────────────────────────
  @Get('inquiries')
  @Post('inquiries/filter')
  async getInquiries(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.inquiry.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
    return { success: true, data: list.map((i) => ({ ...i, _id: i.id })) };
  }

  @Post('inquiries')
  async createInquiry(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.inquiry.create({
        data: {
          tenantId,
          inquiryNumber: `INQ-${Date.now().toString().slice(-6)}`,
          customerName: body.customerName || body.name,
          customerPhone: body.customerPhone || body.phone || '',
          customerEmail: body.customerEmail || body.email || '',
          serviceType: body.serviceType || 'parlour',
          serviceName: body.serviceName || 'Salon Consultation',
          notes: body.notes || '',
        },
      }),
    };
  }

  @Patch('inquiries/:id')
  async updateInquiry(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.inquiry.update({ where: { id }, data: body }) };
  }

  @Delete('inquiries/:id')
  async deleteInquiry(@Param('id') id: string) {
    await this.prisma.inquiry.delete({ where: { id } });
    return { success: true };
  }

  // ── POS Billing, Products, Inventory & Facilities ────────────────────────
  @Get('bills')
  async getBills(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.bill.findMany({
      where: { tenantId },
      include: { items: true, customer: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return { success: true, data: list.map((b) => ({ ...b, _id: b.id })) };
  }

  @Post('bills')
  async createBill(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createBillWithItems(tenantId, body) };
  }

  @Get('products')
  @Post('products/filter')
  async getProducts(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.product.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
    return { success: true, data: list.map((p) => ({ ...p, _id: p.id })) };
  }

  @Post('products')
  async createProduct(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.product.create({
        data: {
          tenantId,
          name: body.name,
          sku: body.sku || `SKU-${Date.now().toString().slice(-4)}`,
          barcode: body.barcode || '',
          category: body.category || 'Beauty Products',
          brand: body.brand || '',
          costPrice: Number(body.costPrice || 0),
          sellingPrice: Number(body.sellingPrice || body.price || 0),
          stockQuantity: Number(body.stockQuantity || 0),
          minStockAlert: Number(body.minStockAlert || 5),
          imageUrl: body.imageUrl || '',
        },
      }),
    };
  }

  @Patch('products/:id')
  async updateProduct(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.product.update({ where: { id }, data: body }) };
  }

  @Delete('products/:id')
  async deleteProduct(@Param('id') id: string) {
    await this.prisma.product.delete({ where: { id } });
    return { success: true };
  }

  @Get(['dashboard/assigned-products', 'product-assignments'])
  @Post('dashboard/assigned-products/list')
  async getAssignedProducts(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.productAssignment.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }) };
  }

  @Post('dashboard/assign-product')
  async assignProduct(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.productAssignment.create({
        data: {
          tenantId,
          staffId: body.staffId || null,
          staffName: body.staffName || 'Stylist',
          productId: body.productId || '',
          productName: body.productName || 'Product',
          qty: Number(body.qty || 1),
          date: body.date || new Date().toISOString().split('T')[0],
          purpose: body.purpose || 'Salon Client Service',
        },
      }),
    };
  }

  @Get('utilities/electricity')
  async getElectricityBills(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.electricityBill.findMany({ where: { tenantId }, include: { branch: true } }) };
  }

  @Get('expenses')
  async getExpenses(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.expense.findMany({ where: { tenantId }, orderBy: { date: 'desc' } }) };
  }

  @Get('suppliers')
  async getSuppliers(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.supplier.findMany({ where: { tenantId } }) };
  }

  @Get('purchases')
  async getPurchases(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.purchase.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }) };
  }

  @Get('assets')
  async getAssets(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.asset.findMany({ where: { tenantId } }) };
  }

  @Get('maintenances')
  async getMaintenances(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.maintenance.findMany({ where: { tenantId } }) };
  }

  @Get('reports/overview')
  async getReportsOverview(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.getDashboardOverview(tenantId) };
  }

  @Get('audit-logs')
  async getAuditLogs(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.auditLog.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 50 }) };
  }

  // ── Website CMS & Settings ───────────────────────────────────────────────
  @Get('website')
  async getWebsite(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.websiteConfig.findUnique({ where: { tenantId } }) };
  }

  @Patch('website')
  async updateWebsite(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.websiteConfig.upsert({
        where: { tenantId },
        update: body,
        create: { tenantId, ...body },
      }),
    };
  }

  @Get(['settings', 'system-config'])
  async getSettings(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.tenantSettings.findUnique({ where: { tenantId } }) };
  }

  @Patch('settings')
  @Put(['system-config/database', 'system-config/communication', 'system-config/payment-gateways', 'system-config/cloud-storage'])
  async updateSettings(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.tenantSettings.upsert({
        where: { tenantId },
        update: body,
        create: { tenantId, ...body },
      }),
    };
  }
}

