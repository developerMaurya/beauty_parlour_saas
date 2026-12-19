import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../database/prisma.service';
import { AppCacheService } from '../../common/cache/cache.service';
import { AdminService } from './admin.service';
import { buildSearchOr, executePagedQuery, parseListQuery } from '../../common/utils/query-builder';

@Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER', 'RECEPTIONIST', 'STAFF')
@Controller('admin')
export class AdminOpsController {
  constructor(
    private readonly adminService: AdminService,
    private readonly prisma: PrismaService,
    private readonly cache: AppCacheService,
  ) {}

  // ── Customers CRM ────────────────────────────────────────────────────────
  @Get('customers')
  @Post('customers/filter')
  async getCustomers(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['createdAt', 'name', 'totalSpent'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'phone', 'email']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.customer, where, parsed);
    return { success: true, ...res, data: res.items };
  }

  @Post('customers')
  async createCustomer(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createCustomerQuick(tenantId, body) };
  }

  @Patch('customers/:id')
  async updateCustomer(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, _id: _mi, ...safe } = body;
    if (safe.dateOfBirth !== undefined) {
      safe.dateOfBirth = safe.dateOfBirth ? new Date(safe.dateOfBirth) : null;
    }
    return { success: true, data: await this.prisma.customer.update({ where: { id }, data: safe }) };
  }

  @Get('customers/:id/history')
  async getCustomerHistory(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const [customer, appointments, bills] = await Promise.all([
      this.prisma.customer.findUnique({ where: { id } }),
      this.prisma.appointment.findMany({
        where: { tenantId, customerId: id },
        include: { staff: true, branch: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.bill.findMany({
        where: { tenantId, customerId: id },
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return { success: true, data: { customer, appointments, bills } };
  }

  @Delete('customers/:id')
  async deleteCustomer(@Param('id') id: string) {
    await this.prisma.customer.delete({ where: { id } });
    return { success: true };
  }

  // ── Students & Academy LMS ───────────────────────────────────────────────
  @Get('students')
  @Post('students/filter')
  async getStudents(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['createdAt', 'name'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.vertical ? { vertical: String(query.vertical).toUpperCase() } : {}),
      ...(query.status ? { status: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'phone', 'email', 'rollNumber']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.student, where, parsed, undefined, { plan: true });
    return { success: true, ...res, data: res.items };
  }

  @Post('students')
  async createStudent(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createStudentRecord(tenantId, body) };
  }

  @Patch('students/:id')
  async updateStudent(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    const student = await this.prisma.student.findFirst({
      where: { id, tenantId },
      select: { id: true, userId: true },
    });
    if (!student) throw new NotFoundException('Student record not found.');
    const { id: _i, _id: _mi, ...safe } = body;
    if (safe.dateOfBirth !== undefined) {
      safe.dateOfBirth = safe.dateOfBirth ? String(safe.dateOfBirth).slice(0, 10) : null;
    }
    const updated = await this.prisma.$transaction(async (tx) => {
      const record = await tx.student.update({ where: { id: student.id }, data: safe });
      if (typeof safe.status === 'string') {
        await tx.tenantUser.updateMany({
          where: { id: student.userId, tenantId },
          data: { status: safe.status },
        });
      }
      return record;
    });
    return { success: true, data: updated };
  }

  @Delete('students/:id')
  async deleteStudent(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const student = await this.prisma.student.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!student) throw new NotFoundException('Student record not found.');
    await this.prisma.student.delete({ where: { id: student.id } });
    return { success: true };
  }

  // Admin: Student Course/Plan Assignment, Unlimited Practical Tracking, Products, Fees, Certificates, Check-In/Out
  @Post('students/:id/assign-plan')
  async assignStudentPlan(
    @Param('id') id: string,
    @Body() body: { planId?: string; planName?: string; totalAmount?: number; services?: Array<{ serviceName: string; totalLimit: number }> },
  ) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) return { success: false, message: 'Student not found' };

    let planName = body.planName || '';
    let planFee = body.totalAmount;
    let serviceItems: Array<{ serviceName: string; totalLimit: number }> = Array.isArray(body.services) ? body.services : [];

    if (body.planId) {
      const plan = await this.prisma.parlourPlan.findUnique({ where: { id: body.planId } });
      if (plan) {
        planName = plan.name;
        if (planFee === undefined) planFee = Number(plan.price || 0);
        const planServices = Array.isArray(plan.includedServices) ? (plan.includedServices as any[]) : [];
        if (serviceItems.length === 0 && planServices.length > 0) {
          serviceItems = planServices.map((s: any) => ({
            serviceName: s.serviceName || s.name || String(s),
            totalLimit: Number(s.limit ?? s.totalLimit ?? 5),
          }));
        }
      }
    }

    const quotas = serviceItems.map((s) => ({
      serviceName: s.serviceName,
      totalLimit: Number(s.totalLimit || 1),
      usedCount: 0,
      remainingLimit: Number(s.totalLimit || 1),
      extraPracticalCount: 0,
    }));

    const updated = await this.prisma.student.update({
      where: { id },
      data: {
        planId: body.planId || null,
        planName,
        course: planName || student.course,
        ...(planFee !== undefined ? { totalAmount: Number(planFee), tuitionFee: Number(planFee) } : {}),
        serviceQuotas: quotas,
        enrolledPlanDetails: { planName, assignedAt: new Date().toISOString(), totalServices: quotas.length },
      },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Post('students/:id/deduct-service')
  async deductStudentService(
    @CurrentUser() user: Record<string, any>,
    @Param('id') id: string,
    @Body() body: { serviceName: string; note?: string },
  ) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) return { success: false, message: 'Student not found' };
    const quotas = Array.isArray(student.serviceQuotas) ? [...(student.serviceQuotas as any[])] : [];
    const logs = Array.isArray(student.liveClassLogs) ? [...(student.liveClassLogs as any[])] : [];

    let idx = quotas.findIndex((q) => String(q.serviceName).toLowerCase() === String(body.serviceName).toLowerCase());
    if (idx === -1) {
      quotas.push({ serviceName: body.serviceName, totalLimit: 0, usedCount: 0, remainingLimit: 0, extraPracticalCount: 0 });
      idx = quotas.length - 1;
    }

    const curUsed = Number(quotas[idx].usedCount || 0);
    const isExtra = Number(quotas[idx].remainingLimit || 0) <= 0;
    quotas[idx] = {
      ...quotas[idx],
      usedCount: curUsed + 1,
      remainingLimit: Math.max(0, Number(quotas[idx].remainingLimit || 0) - 1),
      extraPracticalCount: Number(quotas[idx].extraPracticalCount || 0) + (isExtra ? 1 : 0),
    };

    const nextLog = {
      id: `LOG-${Date.now().toString().slice(-5)}`,
      serviceName: quotas[idx].serviceName,
      trainerName: user?.name || 'Admin / Trainer',
      note: body.note || (isExtra ? 'Extra over-limit practical completed' : 'Practical training session completed'),
      isExtraPractical: isExtra,
      remainingAfter: quotas[idx].remainingLimit,
      loggedAt: new Date().toISOString(),
    };

    const updated = await this.prisma.student.update({
      where: { id },
      data: { serviceQuotas: quotas, liveClassLogs: [nextLog, ...logs].slice(0, 80) },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Post('students/:id/assign-product')
  async assignProductToStudent(
    @Param('id') id: string,
    @Body() body: { productId?: string; productName: string; qty?: number; unitCost?: number; notes?: string },
  ) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) return { success: false, message: 'Student not found' };
    const qty = Math.max(1, Number(body.qty || 1));
    let productName = body.productName;
    let unitCost = Number(body.unitCost || 0);

    if (body.productId) {
      const prod = await this.prisma.product.findUnique({ where: { id: body.productId } });
      if (prod) {
        productName = prod.name;
        if (!unitCost) unitCost = Number(prod.sellingPrice || prod.costPrice || 0);
        await this.prisma.product.update({
          where: { id: prod.id },
          data: { stockQuantity: Math.max(0, prod.stockQuantity - qty) },
        });
      }
    }

    const existing = Array.isArray(student.assignedProducts) ? [...(student.assignedProducts as any[])] : [];
    const entry = {
      id: `SPRD-${Date.now().toString().slice(-5)}`,
      productId: body.productId || null,
      productName,
      qty,
      unitCost,
      totalValue: unitCost * qty,
      notes: body.notes || 'Training Kit Issue',
      assignedAt: new Date().toISOString(),
    };

    const updated = await this.prisma.student.update({
      where: { id },
      data: { assignedProducts: [entry, ...existing] },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Get('students/:id/payments')
  async getStudentPayments(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const payments = await this.prisma.studentPayment.findMany({
      where: { tenantId, studentId: id },
      orderBy: { paymentDate: 'desc' },
    });
    return { success: true, data: payments };
  }

  @Post('students/:id/payments')
  async recordStudentPayment(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) return { success: false, message: 'Student not found' };
    const amt = Math.max(0, Number(body.amount || 0));

    const result = await this.prisma.$transaction(async (tx) => {
      const payment = await tx.studentPayment.create({
        data: {
          tenantId,
          studentId: student.id,
          branchId: student.branchId,
          invoiceNumber: `FEE-${Date.now().toString().slice(-6)}`,
          courseName: student.course || '',
          planName: student.planName || '',
          amount: amt,
          finalAmount: amt,
          paymentMethod: body.paymentMethod || 'upi',
          paymentStatus: 'paid',
          notes: body.notes || 'Fee / Advance Installment',
        },
      });
      const nextPaid = Number(student.paidAmount || 0) + amt;
      const updatedStudent = await tx.student.update({
        where: { id: student.id },
        data: { paidAmount: nextPaid, paidFee: nextPaid },
      });
      return { payment, student: updatedStudent };
    });
    return { success: true, data: result };
  }

  @Get('certificates')
  async getAllCertificates(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.studentCertificate.findMany({
      where: { tenantId },
      orderBy: { issueDate: 'desc' },
    });
    return { success: true, data: list };
  }

  @Post('students/:id/certificates')
  async issueCertificate(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) return { success: false, message: 'Student not found' };
    const cert = await this.prisma.studentCertificate.create({
      data: {
        tenantId,
        studentId: student.id,
        certificateNumber: body.certificateNumber || `CERT-${Date.now().toString().slice(-6)}`,
        courseName: body.courseName || student.course || 'Beauty Parlour Pro Certification',
        planName: student.planName || '',
        studentName: student.name,
        grade: body.grade || 'A+',
        status: 'issued',
        completionDate: new Date(body.completionDate || new Date()),
      },
    });
    return { success: true, data: cert };
  }

  @Delete('certificates/:id')
  async deleteCertificate(@Param('id') id: string) {
    await this.prisma.studentCertificate.delete({ where: { id } });
    return { success: true };
  }

  @Get('student-attendance')
  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER')
  async getStudentAttendances(@CurrentTenantId() tenantId: string, @Query('date') date?: string) {
    const list = await this.prisma.studentAttendance.findMany({
      where: { tenantId, ...(date ? { date } : {}) },
      include: { student: { select: { id: true, name: true, course: true, studentId: true } } },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      take: 150,
    });
    return { success: true, data: list };
  }

  @Post('student-attendance/status')
  @Roles('ADMIN', 'TENANT_ADMIN', 'OWNER')
  async setStudentAttendanceStatus(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const studentId = String(body.studentId || '').trim();
    const date = String(body.date || new Date().toISOString().slice(0, 10));
    const status = String(body.status || '').toLowerCase();
    if (!studentId || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !['present', 'absent'].includes(status)) {
      throw new BadRequestException('A student, valid date, and present/absent status are required.');
    }

    const student = await this.prisma.student.findFirst({ where: { id: studentId, tenantId } });
    if (!student) throw new NotFoundException('Student not found.');
    const branch = student.branchId
      ? await this.prisma.branch.findFirst({ where: { id: student.branchId, tenantId } })
      : await this.prisma.branch.findFirst({ where: { tenantId } });
    if (!branch) throw new BadRequestException('A branch is required to record student attendance.');

    const existing = await this.prisma.studentAttendance.findFirst({
      where: { tenantId, studentId, date },
    });
    const data = {
      status,
      checkIn: null,
      checkOut: null,
      hoursAttended: 0,
      ...(body.notes !== undefined ? { notes: String(body.notes) } : {}),
    };
    const record = existing
      ? await this.prisma.studentAttendance.update({ where: { id: existing.id }, data })
      : await this.prisma.studentAttendance.create({
          data: {
            tenantId,
            studentId,
            branchId: branch.id,
            date,
            ...data,
            notes: String(body.notes || ''),
          },
        });
    return { success: true, data: record };
  }

  @Get('student-leaves')
  async getStudentLeaves(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.studentLeave.findMany({
      where: { tenantId },
      include: { student: { select: { id: true, name: true, course: true, vertical: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: list };
  }

  @Post('student-leaves')
  async createStudentLeave(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const student = body.studentId
      ? await this.prisma.student.findFirst({ where: { id: String(body.studentId), tenantId } })
      : null;
    if (!student) throw new BadRequestException('A student from this tenant is required');

    const fromDate = new Date(body.fromDate || new Date());
    const toDate = new Date(body.toDate || body.fromDate || fromDate);
    if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime()) || toDate < fromDate) {
      throw new BadRequestException('A valid leave date range is required');
    }

    return {
      success: true,
      data: await this.prisma.studentLeave.create({
        data: {
          tenantId,
          studentId: student.id,
          branchId: student.branchId,
          leaveType: body.leaveType || 'personal',
          fromDate,
          toDate,
          reason: body.reason || 'Requested via Admin',
          status: 'recorded',
        },
      }),
    };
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
    const cat = await this.prisma.serviceCategory.create({
      data: {
        tenantId,
        name: body.name,
        slug: (body.slug || body.name).toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        icon: body.icon || 'Sparkles',
        description: body.description || '',
      },
    });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true, data: cat };
  }

  @Patch('service-categories/:id')
  async updateServiceCategory(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.serviceCategory.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Service category not found.');
    const { id: _id, tenantId: _tenantId, slug: _slug, subcategories: _subcategories, services: _services, ...safe } = body;
    const updated = await this.prisma.serviceCategory.update({
      where: { id: existing.id },
      data: {
        ...safe,
        ...(body.slug || body.name
          ? { slug: String(body.slug || body.name).toLowerCase().replace(/[^a-z0-9-]/g, '-') }
          : {}),
      },
    });
    return { success: true, data: updated };
  }

  @Delete('service-categories/:id')
  async deleteServiceCategory(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.serviceCategory.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Service category not found.');
    await this.prisma.serviceCategory.delete({ where: { id: existing.id } });
    return { success: true };
  }

  @Get('services')
  @Post('services/filter')
  async getServices(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['createdAt', 'name', 'price'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'description']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.service, where, parsed, undefined, { category: true, options: true, addons: true });
    return { success: true, ...res, data: res.items };
  }

  private async resolveServiceCategory(tenantId: string, categoryId?: string, categoryName?: string) {
    if (categoryId) {
      const existing = await this.prisma.serviceCategory.findUnique({ where: { id: categoryId } });
      if (existing) return existing;
    }
    const cleanName = String(categoryName || '').trim();
    if (cleanName) {
      const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'general';
      const bySlug = await this.prisma.serviceCategory.findFirst({ where: { tenantId, slug } });
      if (bySlug) return bySlug;
      return this.prisma.serviceCategory.create({
        data: {
          tenantId,
          name: cleanName,
          slug,
          icon: 'Sparkles',
          description: `${cleanName} studio treatments`,
        },
      });
    }
    return this.prisma.serviceCategory.findFirst({ where: { tenantId } });
  }

  @Post('services')
  async createService(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const cat = await this.resolveServiceCategory(tenantId, body.categoryId, body.categoryName);
    const s = await this.prisma.service.create({
      data: {
        tenantId,
        categoryId: cat?.id || body.categoryId,
        name: body.name,
        description: body.description || '',
        highlights: body.highlights || '',
        productsUsed: body.productsUsed || '',
        features: Array.isArray(body.features) ? body.features : [],
        price: Number(body.price || 0),
        discountPrice: Number(body.discountPrice || 0),
        durationMinutes: Number(body.durationMinutes || 30),
        homeServiceAllowed: body.homeServiceAllowed !== undefined ? Boolean(body.homeServiceAllowed) : true,
        imageUrl: body.imageUrl || '',
        gallery: Array.isArray(body.gallery) ? body.gallery : [],
        subserviceIds: Array.isArray(body.subserviceIds) ? body.subserviceIds.filter(Boolean) : [],
      },
      include: { category: true },
    });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true, data: { ...s, _id: s.id } };
  }

  @Patch('services/:id')
  async updateService(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const { categoryName, id: _id, _id: _mi, category: _cat, options: _opt, addons: _add, ...rest } = body;
    let resolvedCategoryId = rest.categoryId;
    if (categoryName && !resolvedCategoryId) {
      const cat = await this.resolveServiceCategory(tenantId, undefined, categoryName);
      if (cat) resolvedCategoryId = cat.id;
    }
    const updated = await this.prisma.service.update({
      where: { id },
      data: {
        ...rest,
        ...(rest.price !== undefined ? { price: Number(rest.price) } : {}),
        ...(rest.discountPrice !== undefined ? { discountPrice: Number(rest.discountPrice) } : {}),
        ...(rest.durationMinutes !== undefined ? { durationMinutes: Number(rest.durationMinutes) } : {}),
        ...(rest.features !== undefined ? { features: Array.isArray(rest.features) ? rest.features : [] } : {}),
        ...(rest.gallery !== undefined ? { gallery: Array.isArray(rest.gallery) ? rest.gallery : [] } : {}),
        ...(resolvedCategoryId ? { categoryId: resolvedCategoryId } : {}),
      },
      include: { category: true },
    });
    await this.cache.del(`public:website:${updated.tenantId}`);
    return { success: true, data: updated };
  }

  @Delete('services/:id')
  async deleteService(@Param('id') id: string) {
    const deleted = await this.prisma.service.delete({ where: { id } });
    await this.cache.del(`public:website:${deleted.tenantId}`);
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
        imageUrl: body.imageUrl || '',
        price: Number(body.price || 0),
        originalPrice: Number(body.originalPrice || body.price || 0),
        discountPrice: Number(body.discountPrice || 0),
        durationMinutes: Number(body.durationMinutes || 120),
        validityDays: Number(body.validityDays || 90),
        options: Array.isArray(body.options) ? body.options : [],
        products: Array.isArray(body.products) ? body.products : [],
        customText: Array.isArray(body.customText) ? body.customText : [],
        terms: body.terms || '',
        homeServiceAllowed: Boolean(body.homeServiceAllowed),
      },
    });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true, data: { ...pkg, _id: pkg.id } };
  }

  @Patch('packages/:id')
  async updatePackage(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, _id: _mi, services: _s, ...rest } = body;
    const pkg = await this.prisma.package.update({
      where: { id },
      data: {
        ...rest,
        ...(rest.price !== undefined ? { price: Number(rest.price) } : {}),
        ...(rest.originalPrice !== undefined ? { originalPrice: Number(rest.originalPrice) } : {}),
        ...(rest.discountPrice !== undefined ? { discountPrice: Number(rest.discountPrice) } : {}),
        ...(rest.durationMinutes !== undefined ? { durationMinutes: Number(rest.durationMinutes) } : {}),
      },
    });
    await this.cache.del(`public:website:${pkg.tenantId}`);
    return { success: true, data: pkg };
  }

  @Delete('packages/:id')
  async deletePackage(@Param('id') id: string) {
    const pkg = await this.prisma.package.delete({ where: { id } });
    await this.cache.del(`public:website:${pkg.tenantId}`);
    return { success: true };
  }

  @Get('offers')
  @Post('offers/filter')
  async getOffers(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.offer.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } });
    return { success: true, data: list.map((o) => ({ ...o, _id: o.id })) };
  }

  @Post('offers')
  async createOffer(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const offer = await this.prisma.offer.create({
      data: {
        tenantId,
        name: body.name,
        description: body.description || '',
        discountType: body.discountType || 'percentage',
        discountValue: Number(body.discountValue || 10),
        minimumAmount: Number(body.minimumAmount || 0),
        maximumDiscount: Number(body.maximumDiscount || 0),
        customerType: body.customerType || 'all',
        ...(body.validUntil ? { validUntil: new Date(body.validUntil) } : {}),
      },
    });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true, data: offer };
  }

  @Patch('offers/:id')
  async updateOffer(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    const existing = await this.prisma.offer.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Offer not found.');
    const offer = await this.prisma.offer.update({ where: { id: existing.id }, data: body });
    await this.cache.del(`public:website:${offer.tenantId}`);
    return { success: true, data: offer };
  }

  @Delete('offers/:id')
  async deleteOffer(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.offer.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Offer not found.');
    const offer = await this.prisma.offer.delete({ where: { id: existing.id } });
    await this.cache.del(`public:website:${offer.tenantId}`);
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
    const coupon = await this.prisma.coupon.create({
      data: {
        tenantId,
        code: String(body.code || '').toUpperCase(),
        description: body.description || '',
        discountType: body.discountType || 'percentage',
        discountValue: Number(body.discountValue || 10),
        minimumAmount: Number(body.minimumAmount || 0),
        maximumDiscount: Number(body.maximumDiscount || 0),
        status: body.status || 'active',
      },
    });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true, data: coupon };
  }

  @Patch('coupons/:id')
  async updateCoupon(
    @CurrentTenantId() tenantId: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
  ) {
    const existing = await this.prisma.coupon.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Coupon not found.');

    const data: Record<string, any> = {};
    for (const field of ['code', 'description', 'discountType', 'status']) {
      if (body[field] !== undefined) data[field] = field === 'code' ? String(body[field]).toUpperCase() : body[field];
    }
    for (const field of ['discountValue', 'minimumAmount', 'maximumDiscount']) {
      if (body[field] !== undefined) {
        const value = Number(body[field]);
        if (!Number.isFinite(value) || value < 0) {
          throw new BadRequestException(`${field} must be a non-negative number.`);
        }
        data[field] = value;
      }
    }

    const coupon = await this.prisma.coupon.update({ where: { id: existing.id }, data });
    await this.cache.del(`public:website:${tenantId}`);
    return { success: true, data: coupon };
  }

  @Delete('coupons/:id')
  async deleteCoupon(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.coupon.findFirst({ where: { id, tenantId }, select: { id: true } });
    if (!existing) throw new NotFoundException('Coupon not found.');
    const coupon = await this.prisma.coupon.delete({ where: { id: existing.id } });
    await this.cache.del(`public:website:${coupon.tenantId}`);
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

  @Patch('sub-services/:id')
  async updateSubService(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.subService.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Sub-service not found.');
    const { id: _id, tenantId: _tenantId, ...safe } = body;
    const updated = await this.prisma.subService.update({ where: { id: existing.id }, data: safe });
    return { success: true, data: updated };
  }

  @Delete('sub-services/:id')
  async deleteSubService(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.subService.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Sub-service not found.');
    await this.prisma.subService.delete({ where: { id: existing.id } });
    return { success: true };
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
          imageUrl: body.imageUrl || '',
          features: Array.isArray(body.features) ? body.features : [],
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
  async updateParlourPlan(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.parlourPlan.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Parlour plan not found.');
    const { id: _i, tenantId: _tenantId, ...safe } = body;
    if (safe.price !== undefined) safe.price = Number(safe.price);
    if (safe.durationMonths !== undefined) safe.durationMonths = Number(safe.durationMonths);
    if (safe.includedServices === undefined && (safe.services || safe.quotasText)) {
      safe.includedServices = safe.services || safe.includedServices || [];
    }
    return { success: true, data: await this.prisma.parlourPlan.update({ where: { id }, data: safe }) };
  }

  @Delete('parlour-plans/:id')
  async deleteParlourPlan(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.parlourPlan.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Parlour plan not found.');
    await this.prisma.parlourPlan.delete({ where: { id: existing.id } });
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
          imageUrl: body.imageUrl || '',
          skills: Array.isArray(body.skills) ? body.skills : [],
          serviceIds: Array.isArray(body.serviceIds) ? body.serviceIds.filter(Boolean) : [],
          vertical: (body.vertical || 'PARLOUR').toUpperCase(),
          status: 'active',
        },
      }),
    };
  }

  @Patch('courses/:id')
  async updateCourse(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.course.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Course not found.');
    const { id: _i, tenantId: _tenantId, ...safe } = body;
    if (safe.fee !== undefined) safe.fee = Number(safe.fee);
    if (safe.duration !== undefined) safe.duration = Number(safe.duration);
    if (safe.totalClasses !== undefined) safe.totalClasses = Number(safe.totalClasses);
    if (safe.serviceIds !== undefined) safe.serviceIds = Array.isArray(safe.serviceIds) ? safe.serviceIds.filter(Boolean) : [];
    return { success: true, data: await this.prisma.course.update({ where: { id }, data: safe }) };
  }

  @Delete('courses/:id')
  async deleteCourse(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.course.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Course not found.');
    await this.prisma.course.delete({ where: { id: existing.id } });
    return { success: true };
  }

  // ── Appointments & 13-Stage Lifecycle ────────────────────────────────────
  @Get('appointments')
  @Post('appointments/filter')
  async getAppointments(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['date', 'createdAt', 'status'], 'date');
    const where: Record<string, any> = {
      tenantId,
      ...(query.date ? { date: String(query.date) } : {}),
      ...(query.status ? { status: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['appointmentNumber', 'notes']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.appointment, where, parsed, undefined, { customer: true, staff: true, branch: true });
    return { success: true, ...res, data: res.items };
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

  @Patch('appointments/:id/assign-staff')
  async assignStaffToAppt(@Param('id') id: string, @Body() body: { staffId?: string; chairOrStation?: string; scheduledStartTime?: string }) {
    const updated = await this.prisma.appointment.update({
      where: { id },
      data: {
        ...(body.staffId !== undefined ? { staffId: body.staffId || null } : {}),
        ...(body.chairOrStation ? { chairOrStation: body.chairOrStation } : {}),
        ...(body.scheduledStartTime ? { scheduledStartTime: body.scheduledStartTime } : {}),
      },
      include: { customer: true, staff: true, branch: true },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Post('appointments')
  async createWalkInAppt(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const date = body.date || new Date().toISOString().split('T')[0];
    const [branch, existingCount] = await Promise.all([
      body.branchId
        ? this.prisma.branch.findUnique({ where: { id: body.branchId } })
        : this.prisma.branch.findFirst({ where: { tenantId } }),
      this.prisma.appointment.count({ where: { tenantId, date } }),
    ]);
    let customer = body.customerId ? await this.prisma.customer.findUnique({ where: { id: body.customerId } }) : null;
    if (!customer && body.customerPhone) {
      customer = await this.prisma.customer.findFirst({ where: { tenantId, phone: body.customerPhone } });
    }
    if (!customer) {
      customer = await this.adminService.createCustomerQuick(tenantId, {
        name: body.customerName || 'Walk-in Guest',
        phone: body.customerPhone || '0000000000',
        email: body.customerEmail || '',
      });
    }
    const tokenNumber = 101 + existingCount;
    const tokenDisplay = `B-${tokenNumber}`;
    const startTime = body.scheduledStartTime || '11:00';
    const created = await this.prisma.appointment.create({
      data: {
        tenantId,
        appointmentNumber: `APT-${Date.now().toString().slice(-6)}`,
        customerId: customer.id,
        branchId: branch?.id || '',
        staffId: body.staffId || null,
        serviceMode: body.serviceMode || 'IN_STORE',
        servicesJson: Array.isArray(body.services) ? body.services : [],
        productsJson: Array.isArray(body.products) ? body.products : [],
        date,
        scheduledStartTime: startTime,
        scheduledEndTime: body.scheduledEndTime || startTime,
        durationMinutes: Number(body.durationMinutes || 45),
        tokenNumber,
        tokenDisplay,
        chairOrStation: body.chairOrStation || 'Station 1',
        queueStatus: 'WAITING',
        status: 'confirmed',
        totalAmount: Number(body.totalAmount || 0),
        subtotal: Number(body.totalAmount || 0),
        notes: body.notes || '',
      },
      include: { customer: true, staff: true, branch: true },
    });
    return { success: true, data: { ...created, _id: created.id } };
  }

  @Patch('appointments/:id')
  async updateAppointment(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.appointment.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Appointment not found.');
    const { id: _id, tenantId: _tenantId, customer: _customer, staff: _staff, branch: _branch, statusHistory: _history, ...safe } = body;
    if (safe.services !== undefined) safe.servicesJson = Array.isArray(safe.services) ? safe.services : [];
    if (safe.products !== undefined) safe.productsJson = Array.isArray(safe.products) ? safe.products : [];
    delete safe.services;
    delete safe.products;
    if (safe.totalAmount !== undefined) safe.totalAmount = Number(safe.totalAmount);
    if (safe.subtotal !== undefined) safe.subtotal = Number(safe.subtotal);
    if (safe.paidAmount !== undefined) safe.paidAmount = Number(safe.paidAmount);
    const updated = await this.prisma.appointment.update({
      where: { id: existing.id },
      data: safe,
      include: { customer: true, staff: true, branch: true },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Delete('appointments/:id')
  async deleteAppointment(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.appointment.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Appointment not found.');
    await this.prisma.appointment.delete({ where: { id: existing.id } });
    return { success: true };
  }

  @Get('slots')
  async getSlotsMaster(@CurrentTenantId() tenantId: string) {
    const settings = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });
    const notify = (settings?.notifications || {}) as Record<string, any>;
    const slotConfig = notify.slotConfig || {
      slotDurationMinutes: 45,
      openingTime: settings?.openingTime || '09:00',
      closingTime: settings?.closingTime || '20:30',
      slots: ['09:30 AM', '10:30 AM', '11:30 AM', '12:30 PM', '02:00 PM', '03:30 PM', '05:00 PM', '06:30 PM', '07:30 PM'],
      stations: ['Station 1', 'Station 2', 'Station 3', 'Bridal Suite 1'],
    };
    return { success: true, data: slotConfig };
  }

  @Patch('slots')
  async saveSlotsMaster(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const settings = await this.prisma.tenantSettings.findUnique({ where: { tenantId } });
    const notify = (settings?.notifications || {}) as Record<string, any>;
    const slotConfig = {
      slotDurationMinutes: Number(body.slotDurationMinutes || 45),
      openingTime: body.openingTime || '09:00',
      closingTime: body.closingTime || '20:30',
      slots: Array.isArray(body.slots) ? body.slots : [],
      stations: Array.isArray(body.stations) ? body.stations : ['Station 1', 'Station 2', 'Bridal Suite 1'],
    };
    await this.prisma.tenantSettings.upsert({
      where: { tenantId },
      update: {
        openingTime: slotConfig.openingTime,
        closingTime: slotConfig.closingTime,
        notifications: { ...notify, slotConfig },
      },
      create: {
        tenantId,
        openingTime: slotConfig.openingTime,
        closingTime: slotConfig.closingTime,
        notifications: { ...notify, slotConfig },
      },
    });
    return { success: true, data: slotConfig };
  }

  // ── Inquiries ────────────────────────────────────────────────────────────
  @Get('inquiries')
  @Post('inquiries/filter')
  async getInquiries(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['createdAt', 'status'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { status: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['inquiryNumber', 'customerName', 'customerPhone', 'serviceName']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.inquiry, where, parsed);
    return { success: true, ...res, data: res.items };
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
  async getBills(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['createdAt', 'grandTotal'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.status ? { paymentStatus: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['billNumber']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.bill, where, parsed, undefined, { items: true, customer: true });
    return { success: true, ...res, data: res.items };
  }

  @Post('bills')
  async createBill(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createBillWithItems(tenantId, body) };
  }

  @Patch('bills/:id')
  async updateBill(@CurrentTenantId() tenantId: string, @Param('id') id: string, @Body() body: Record<string, any>) {
    const existing = await this.prisma.bill.findFirst({ where: { id, tenantId }, include: { items: true } });
    if (!existing) throw new NotFoundException('Bill not found.');
    const { id: _id, tenantId: _tenantId, items: _items, customer: _customer, payments: _payments, ...safe } = body;
    for (const field of ['subtotal', 'discountTotal', 'taxTotal', 'grandTotal', 'paidAmount', 'balanceAmount', 'refundedAmount']) {
      if (safe[field] !== undefined) safe[field] = Number(safe[field]);
    }
    if (safe.grandTotal !== undefined || safe.paidAmount !== undefined) {
      const grandTotal = safe.grandTotal !== undefined ? Number(safe.grandTotal) : Number(existing.grandTotal);
      const paidAmount = safe.paidAmount !== undefined ? Number(safe.paidAmount) : Number(existing.paidAmount);
      safe.balanceAmount = Math.max(0, grandTotal - paidAmount);
      safe.paymentStatus = paidAmount >= grandTotal ? 'paid' : paidAmount > 0 ? 'partially_paid' : 'unpaid';
    }
    const updated = await this.prisma.bill.update({ where: { id: existing.id }, data: safe, include: { items: true, customer: true, payments: true } });
    return { success: true, data: updated };
  }

  @Delete('bills/:id')
  async deleteBill(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    const existing = await this.prisma.bill.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Bill not found.');
    await this.prisma.bill.delete({ where: { id: existing.id } });
    return { success: true };
  }

  @Get('payments')
  async getPayments(@CurrentTenantId() tenantId: string) {
    const payments = await this.prisma.payment.findMany({
      where: { tenantId },
      orderBy: { paidAt: 'desc' },
      include: { bill: true, customer: true },
    });
    return { success: true, data: payments };
  }

  @Post('payments')
  async recordPayment(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const amount = Number(body.amount || 0);
    if (!Number.isFinite(amount) || amount <= 0) throw new BadRequestException('Payment amount must be greater than zero.');
    const payment = await this.prisma.payment.create({
      data: {
        tenantId,
        billId: body.billId || null,
        branchId: body.branchId || null,
        customerId: body.customerId || null,
        appointmentId: body.appointmentId || null,
        amount,
        totalAmount: Number(body.totalAmount || amount),
        paymentType: body.paymentType || 'SERVICE_PAYMENT',
        paymentMethod: body.paymentMethod || 'Cash',
        transactionId: body.transactionId || '',
        invoiceNumber: body.invoiceNumber || '',
        status: body.status || 'success',
        notes: body.notes || '',
      },
    });
    if (body.billId) {
      const bill = await this.prisma.bill.findFirst({ where: { id: body.billId, tenantId } });
      if (bill) {
        const paidAmount = Number(bill.paidAmount) + amount;
        const grandTotal = Number(bill.grandTotal);
        await this.prisma.bill.update({
          where: { id: bill.id },
          data: {
            paidAmount,
            balanceAmount: Math.max(0, grandTotal - paidAmount),
            paymentStatus: paidAmount >= grandTotal ? 'paid' : 'partially_paid',
          },
        });
      }
    }
    await this.cache.del(`admin:dashboard:${tenantId}`);
    return { success: true, data: payment };
  }

  @Get('products')
  @Post('products/filter')
  async getProducts(@CurrentTenantId() tenantId: string, @Query() query: Record<string, any>) {
    const parsed = parseListQuery(query, ['createdAt', 'name', 'sellingPrice', 'stockQuantity'], 'createdAt');
    const where: Record<string, any> = {
      tenantId,
      ...(query.category ? { category: String(query.category) } : {}),
      ...(query.status ? { status: String(query.status) } : {}),
    };
    const searchOr = buildSearchOr(parsed.search, ['name', 'sku', 'brand', 'category']);
    if (searchOr) where.OR = searchOr;
    const res = await executePagedQuery(this.prisma.product, where, parsed);
    return { success: true, ...res, data: res.items };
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
    const qty = Math.max(1, Number(body.qty || 1));
    let productName = body.productName || 'Product';
    let staffName = body.staffName || 'Stylist';

    if (body.staffId) {
      const st = await this.prisma.staff.findUnique({ where: { id: body.staffId } });
      if (st) staffName = st.name;
    }

    let unitCost = Number(body.unitCost || 0);
    if (body.productId) {
      const prod = await this.prisma.product.findUnique({ where: { id: body.productId } });
      if (prod) {
        productName = prod.name;
        if (!unitCost) unitCost = Number(prod.sellingPrice || prod.costPrice || 0);
        await this.prisma.product.update({
          where: { id: prod.id },
          data: { stockQuantity: Math.max(0, prod.stockQuantity - qty) },
        });
      }
    }

    const created = await this.prisma.productAssignment.create({
      data: {
        tenantId,
        staffId: body.staffId || null,
        staffName,
        productId: body.productId || '',
        productName,
        qty,
        date: body.date || new Date().toISOString().split('T')[0],
        purpose: `${body.purpose || 'Salon Client Service'} • Val ₹${unitCost * qty}`,
      },
    });
    return { success: true, data: created };
  }

  @Delete('dashboard/assigned-products/:id')
  async deleteAssignedProduct(@Param('id') id: string) {
    const existing = await this.prisma.productAssignment.findUnique({ where: { id } });
    if (existing?.productId) {
      const prod = await this.prisma.product.findUnique({ where: { id: existing.productId } });
      if (prod) {
        await this.prisma.product.update({
          where: { id: prod.id },
          data: { stockQuantity: prod.stockQuantity + Number(existing.qty || 0) },
        });
      }
    }
    await this.prisma.productAssignment.delete({ where: { id } });
    return { success: true };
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

