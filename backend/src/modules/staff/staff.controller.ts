import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import * as crypto from 'crypto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../database/prisma.service';
import { AdminService } from '../admin/admin.service';

@Roles('STAFF', 'ADMIN', 'TENANT_ADMIN', 'OWNER')
@Controller('staff')
export class StaffController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly adminService: AdminService,
  ) {}

  private async resolveStaff(tenantId: string, user: Record<string, any>) {
    if (user?.staffId) {
      const s = await this.prisma.staff.findUnique({ where: { id: String(user.staffId) } });
      if (s) return s;
    }
    return this.prisma.staff.findFirst({ where: { tenantId, userId: String(user?.sub || user?._id || '') } });
  }

  // ── Dashboards (Parlour & Software Verticals) ────────────────────────────
  @Get('dashboard/overview')
  async getOverview(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    const today = new Date().toISOString().split('T')[0];
    const [apptsCount, tasksCount, pendingLeaves, earningsAgg] = await Promise.all([
      this.prisma.appointment.count({ where: { tenantId, date: today, ...(staff ? { staffId: staff.id } : {}) } }),
      this.prisma.task.count({ where: { tenantId, status: { not: 'completed' }, ...(staff ? { assignedTo: staff.id } : {}) } }),
      this.prisma.leave.count({ where: { tenantId, status: 'pending', ...(staff ? { staffId: staff.id } : {}) } }),
      this.prisma.commission.aggregate({
        where: { tenantId, ...(staff ? { staffId: staff.id } : {}) },
        _sum: { commissionAmount: true },
      }),
    ]);

    return {
      success: true,
      data: {
        todayAppointmentsCount: apptsCount,
        todayHomeServicesCount: 0,
        pendingTasksCount: tasksCount,
        pendingLeavesCount: pendingLeaves,
        monthCommission: earningsAgg._sum.commissionAmount || 0,
      },
    };
  }

  @Get('dashboard/today')
  async getToday(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    const today = new Date().toISOString().split('T')[0];
    const [appointments, tasks, announcements, birthdays] = await Promise.all([
      this.prisma.appointment.findMany({
        where: { tenantId, ...(staff ? { staffId: staff.id } : {}), date: today },
        include: { customer: true, staff: true },
        orderBy: { scheduledStartTime: 'asc' },
      }),
      this.prisma.task.findMany({
        where: { tenantId, ...(staff ? { assignedTo: staff.id } : {}) },
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.announcement.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 5 }),
      this.prisma.staff.findMany({
        where: { tenantId, status: 'active' },
        select: { id: true, name: true, dateOfBirth: true, designation: true, photo: true },
        take: 10,
      }),
    ]);

    return {
      success: true,
      data: {
        appointments: appointments.map((a) => ({ ...a, _id: a.id })),
        homeServices: appointments.filter((a) => a.serviceMode === 'HOME' || a.serviceMode === 'HOME_SERVICE'),
        tasks: tasks.map((t) => ({ ...t, _id: t.id })),
        announcements,
        birthdays,
      },
    };
  }

  @Get('dashboard/software')
  async getSoftwareDashboard(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    const tasks = await this.prisma.task.findMany({
      where: { tenantId, ...(staff ? { assignedTo: staff.id } : {}) },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    const internsCount = await this.prisma.student.count({ where: { tenantId, vertical: 'SOFTWARE' } });
    return {
      success: true,
      data: {
        sprintTasks: tasks.length
          ? tasks.map((t, i) => ({
              id: `RB-${410 + i}`,
              title: t.title,
              project: 'Core Platform SaaS',
              priority: t.priority.toUpperCase(),
              status: t.status.toUpperCase(),
              branch: `feature/task-${i + 1}`,
              points: 5,
              assignee: 'Self',
            }))
          : [
              {
                id: 'RB-412',
                title: 'Implement NestJS + Prisma Supabase Idempotency Layer',
                project: 'Core Billing Gateway',
                priority: 'HIGH',
                status: 'IN_PROGRESS',
                branch: 'feature/nestjs-prisma-migration',
                points: 5,
                assignee: 'Self',
              },
              {
                id: 'RB-418',
                title: 'Optimize PostgreSQL Composite Indexes & Query Latency',
                project: 'Platform Database Engine',
                priority: 'MEDIUM',
                status: 'CODE_REVIEW',
                branch: 'perf/pg-index-tuning',
                points: 3,
                assignee: 'Self',
              },
            ],
        clusterServices: [
          { name: 'NestJS REST API Cluster', uptime: '99.99%', latency: '24ms', status: 'HEALTHY' },
          { name: 'Supabase PostgreSQL 17', uptime: '100%', latency: '11ms', status: 'HEALTHY' },
          { name: 'Socket.IO Realtime Gateway', uptime: '99.95%', latency: '15ms', status: 'HEALTHY' },
          { name: 'Cloudflare Images CDN', uptime: '99.99%', latency: '32ms', status: 'HEALTHY' },
        ],
        devMetrics: [
          { label: 'Sprint Story Points', value: '28 / 32', color: '#38bdf8' },
          { label: 'Open PRs for Review', value: '3', color: '#facc15' },
          { label: 'Active Tech Interns', value: String(internsCount), color: '#4ade80' },
          { label: 'Test Coverage', value: '91.2%', color: '#c084fc' },
        ],
      },
    };
  }

  @Get('dashboard/software/interns')
  async getSoftwareInterns(@CurrentTenantId() tenantId: string) {
    const students = await this.prisma.student.findMany({
      where: { tenantId, vertical: 'SOFTWARE' },
      orderBy: { createdAt: 'desc' },
    });
    return {
      success: true,
      data: students.map((s) => ({
        id: s.studentId || s.id,
        _id: s.id,
        name: s.name,
        college: s.college || 'Engineering Institute',
        degree: s.degree || 'B.Tech CSE',
        phone: s.phone,
        email: s.email,
        type: 'Software Internship (6 Months)',
        track: s.course,
        mentor: 'Aman Verma',
        projectAssigned: s.projectAssigned || s.notes,
        githubRepo: s.githubRepo || 'https://github.com/example/project',
        joinDate: s.joiningDate.toISOString().split('T')[0],
        attendance: 92,
        progress: 78,
        status: s.status.toUpperCase(),
      })),
    };
  }

  @Post(['dashboard/software/interns', 'software/interns'])
  async createSoftwareIntern(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const created = await this.adminService.createStudentRecord(tenantId, {
      ...body,
      vertical: 'SOFTWARE',
      course: body.track || body.course || 'Full-Stack MERN & Next.js',
      notes: body.projectAssigned || body.notes || '',
    });
    return { success: true, data: created };
  }

  @Get('dashboard/software/courses')
  async getSoftwareCourses(@CurrentTenantId() tenantId: string) {
    const courses = await this.prisma.course.findMany({
      where: { tenantId, vertical: { in: ['SOFTWARE', 'COMPUTER'] }, status: 'active' },
      include: { modules: true },
      orderBy: { createdAt: 'asc' },
    });
    return {
      success: true,
      data: courses.map((c) => ({
        id: c.code || c.id,
        _id: c.id,
        title: c.name,
        track: c.category,
        duration: `${c.duration} ${c.durationUnit}`,
        totalTopics: c.totalClasses,
        completedTopics: Math.floor(c.totalClasses / 2),
        skills: c.skills,
        fee: c.fee,
        description: c.description,
        modules: c.modules.length ? c.modules : [{ week: 'Module 1', title: c.name, topics: c.skills, completed: true }],
      })),
    };
  }

  // ── Profile, Attendance, Leaves, Earnings, Notifications, Birthdays ──────
  @Get('profile')
  async getProfile(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    return { success: true, data: staff ? { ...staff, _id: staff.id } : null };
  }

  @Patch('profile')
  async updateProfile(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    if (!staff) return { success: false, message: 'Staff profile not found' };
    return { success: true, data: await this.prisma.staff.update({ where: { id: staff.id }, data: body }) };
  }

  @Get(['attendance', 'dashboard/attendance'])
  async getAttendance(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    const list = await this.prisma.attendance.findMany({
      where: { tenantId, ...(staff ? { staffId: staff.id } : {}) },
      orderBy: { date: 'desc' },
      take: 60,
    });
    return { success: true, data: list };
  }

  @Get('attendance/today')
  async getTodayAttendance(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    if (!staff) return { success: true, data: null };
    const today = new Date().toISOString().split('T')[0];
    const rec = await this.prisma.attendance.findUnique({
      where: { tenantId_staffId_date: { tenantId, staffId: staff.id, date: today } },
    });
    return { success: true, data: rec };
  }

  @Post('attendance/check-in')
  async checkIn(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: { notes?: string }) {
    const staff = await this.resolveStaff(tenantId, user);
    if (!staff) return { success: false, message: 'Staff profile missing' };
    const today = new Date().toISOString().split('T')[0];
    const rec = await this.prisma.attendance.upsert({
      where: { tenantId_staffId_date: { tenantId, staffId: staff.id, date: today } },
      update: { checkIn: new Date(), status: 'present', notes: body.notes || '' },
      create: { tenantId, staffId: staff.id, branchId: staff.branchId, date: today, checkIn: new Date(), status: 'present', notes: body.notes || '' },
    });
    return { success: true, data: rec };
  }

  @Post('attendance/check-out')
  async checkOut(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: { notes?: string }) {
    const staff = await this.resolveStaff(tenantId, user);
    if (!staff) return { success: false, message: 'Staff profile missing' };
    const today = new Date().toISOString().split('T')[0];
    const existing = await this.prisma.attendance.findUnique({
      where: { tenantId_staffId_date: { tenantId, staffId: staff.id, date: today } },
    });
    const now = new Date();
    const hours = existing?.checkIn ? Math.max(0, (now.getTime() - existing.checkIn.getTime()) / 3600000) : 0;
    const rec = await this.prisma.attendance.upsert({
      where: { tenantId_staffId_date: { tenantId, staffId: staff.id, date: today } },
      update: { checkOut: now, workingHours: Number(hours.toFixed(2)), notes: body.notes || '' },
      create: { tenantId, staffId: staff.id, branchId: staff.branchId, date: today, checkOut: now, status: 'present' },
    });
    return { success: true, data: rec };
  }

  @Get(['leaves', 'dashboard/leaves'])
  async getLeaves(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    return {
      success: true,
      data: await this.prisma.leave.findMany({
        where: { tenantId, ...(staff ? { staffId: staff.id } : {}) },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Post('leaves')
  async applyLeave(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    if (!staff) return { success: false, message: 'Staff profile missing' };
    const leave = await this.prisma.leave.create({
      data: {
        tenantId,
        staffId: staff.id,
        branchId: staff.branchId,
        leaveType: body.leaveType || 'casual',
        fromDate: new Date(body.fromDate),
        toDate: new Date(body.toDate),
        days: Number(body.days || 1),
        reason: body.reason || 'Personal',
      },
    });
    return { success: true, data: leave };
  }

  @Get(['appointments', 'appointments/today', 'appointments/upcoming', 'dashboard/appointments'])
  async getAppointments(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.appointment.findMany({
      where: { tenantId },
      include: { customer: true, staff: true, branch: true },
      orderBy: [{ date: 'desc' }, { scheduledStartTime: 'asc' }],
      take: 100,
    });
    return { success: true, data: list.map((a) => ({ ...a, _id: a.id })) };
  }

  @Patch('appointments/:id/assign')
  @Post('appointments/:id/assign')
  async assignStaff(@Param('id') id: string, @Body() body: { staffId: string }) {
    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { staffId: body.staffId, status: 'assigned' },
      include: { customer: true, staff: true },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Post('appointments/:id/check-in')
  async apptCheckIn(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.transitionAppointment(tenantId, id, 'checked_in', 'CALLED') };
  }

  @Post('appointments/:id/start')
  async apptStart(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.transitionAppointment(tenantId, id, 'working', 'IN_SERVICE') };
  }

  @Post('appointments/:id/complete')
  async apptComplete(@CurrentTenantId() tenantId: string, @Param('id') id: string) {
    return { success: true, data: await this.adminService.transitionAppointment(tenantId, id, 'completed', 'COMPLETED') };
  }

  // ── Customers, Products POS & Students for Parlour Staff ─────────────────
  @Get(['customers', 'dashboard/customers'])
  async getCustomers(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.customer.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 100 });
    return { success: true, data: list.map((c) => ({ ...c, _id: c.id })) };
  }

  @Post('customers')
  async createCustomer(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createCustomerQuick(tenantId, body) };
  }

  @Get('products')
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
          category: body.category || 'Beauty Products',
          brand: body.brand || '',
          costPrice: Number(body.costPrice || 0),
          sellingPrice: Number(body.sellingPrice || body.price || 0),
          stockQuantity: Number(body.stockQuantity || 10),
        },
      }),
    };
  }

  @Patch('products/:id')
  @Put('products/:id')
  async updateProduct(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.product.update({ where: { id }, data: body }) };
  }

  @Delete('products/:id')
  async deleteProduct(@Param('id') id: string) {
    await this.prisma.product.delete({ where: { id } });
    return { success: true };
  }

  @Get('pos-bills')
  async getPosBills(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.bill.findMany({ where: { tenantId, billType: 'PRODUCT' }, include: { items: true }, orderBy: { createdAt: 'desc' } }) };
  }

  @Post('pos-bills')
  async createPosBill(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createBillWithItems(tenantId, { ...body, billType: 'PRODUCT' }) };
  }

  @Get('students')
  async getStudents(
    @CurrentTenantId() tenantId: string,
    @Query('search') search?: string,
    @Query('vertical') vertical?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
  ) {
    const p = Math.max(1, Number(page) || 1);
    const l = Math.max(1, Math.min(100, Number(limit) || 50));
    const where: any = {
      tenantId,
      vertical: vertical ? vertical.toUpperCase() : 'PARLOUR',
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search } },
              { course: { contains: search, mode: 'insensitive' } },
              { planName: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [list, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
        skip: (p - 1) * l,
        take: l,
      }),
      this.prisma.student.count({ where }),
    ]);
    return {
      success: true,
      data: list.map((s) => ({ ...s, _id: s.id })),
      meta: { total, page: p, limit: l },
    };
  }

  @Get('parlour-plans')
  async getParlourPlans(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.parlourPlan.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }) };
  }

  @Post('students/:id/assign-plan')
  async assignPlanToStudent(
    @Param('id') id: string,
    @Body()
    body: {
      planId?: string;
      planName?: string;
      services?: Array<{ serviceName: string; totalLimit: number }>;
    },
  ) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) return { success: false, message: 'Student not found' };

    let planName = body.planName || '';
    let serviceItems: Array<{ serviceName: string; totalLimit: number }> = Array.isArray(body.services) ? body.services : [];

    if (body.planId) {
      const plan = await this.prisma.parlourPlan.findUnique({ where: { id: body.planId } });
      if (plan) {
        planName = plan.name;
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
    }));

    const updated = await this.prisma.student.update({
      where: { id },
      data: {
        planId: body.planId || null,
        planName,
        serviceQuotas: quotas,
        enrolledPlanDetails: {
          planName,
          assignedAt: new Date().toISOString(),
          totalServices: quotas.length,
        },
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

    const idx = quotas.findIndex((q) => String(q.serviceName).toLowerCase() === String(body.serviceName).toLowerCase());
    if (idx === -1) return { success: false, message: `Service "${body.serviceName}" not assigned to student` };

    const curUsed = Number(quotas[idx].usedCount || 0);
    const totalLimit = Number(quotas[idx].totalLimit || 1);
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
      trainerName: user?.name || 'Parlour Trainer',
      note: body.note || (isExtra ? 'Extra over-limit practical completed' : 'Practical training session completed'),
      isExtraPractical: isExtra,
      remainingAfter: quotas[idx].remainingLimit,
      loggedAt: new Date().toISOString(),
    };

    const updated = await this.prisma.student.update({
      where: { id },
      data: {
        serviceQuotas: quotas,
        liveClassLogs: [nextLog, ...logs].slice(0, 50),
      },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Post('students/:id/assign-product')
  async assignProductToStudent(
    @Param('id') id: string,
    @Body() body: { productId?: string; productName: string; qty?: number; notes?: string },
  ) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) return { success: false, message: 'Student not found' };
    const qty = Math.max(1, Number(body.qty || 1));
    let productName = body.productName;

    if (body.productId) {
      const prod = await this.prisma.product.findUnique({ where: { id: body.productId } });
      if (prod) {
        productName = prod.name;
        await this.prisma.product.update({
          where: { id: prod.id },
          data: { stockQuantity: Math.max(0, prod.stockQuantity - qty) },
        });
      }
    }

    const existing = Array.isArray(student.assignedProducts) ? [...(student.assignedProducts as any[])] : [];
    const entry = {
      id: `PRD-${Date.now().toString().slice(-5)}`,
      productId: body.productId || null,
      productName,
      qty,
      notes: body.notes || 'Training Kit Issue',
      assignedAt: new Date().toISOString(),
    };

    const updated = await this.prisma.student.update({
      where: { id },
      data: { assignedProducts: [entry, ...existing] },
    });
    return { success: true, data: { ...updated, _id: updated.id } };
  }

  @Post('students')
  async createStudent(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createStudentRecord(tenantId, { ...body, vertical: 'PARLOUR' }) };
  }

  @Patch('students/:id')
  @Put('students/:id')
  async updateStudent(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.student.update({ where: { id }, data: body }) };
  }

  @Delete('students/:id')
  async deleteStudent(@Param('id') id: string) {
    await this.prisma.student.delete({ where: { id } });
    return { success: true };
  }

  @Get('services')
  async getServices(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.service.findMany({ where: { tenantId, status: 'active' }, include: { category: true } }) };
  }

  @Get(['earnings', 'earnings/summary', 'commission', 'salary', 'payslips'])
  async getEarnings(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    const [payslips, commissions] = await Promise.all([
      this.prisma.payslip.findMany({ where: { tenantId, ...(staff ? { staffId: staff.id } : {}) }, orderBy: { paidDate: 'desc' } }),
      this.prisma.commission.findMany({ where: { tenantId, ...(staff ? { staffId: staff.id } : {}) }, orderBy: { createdAt: 'desc' } }),
    ]);
    return { success: true, data: { baseSalary: staff?.salary || 0, payslips, commissions } };
  }

  @Get(['notifications', 'dashboard/notifications'])
  async getNotifications(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    return {
      success: true,
      data: await this.prisma.staffNotification.findMany({
        where: { tenantId, ...(staff ? { staffId: staff.id } : {}) },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
    };
  }

  @Get(['birthdays', 'dashboard/birthdays', 'birthdays/upcoming'])
  async getBirthdays(@CurrentTenantId() tenantId: string) {
    return {
      success: true,
      data: await this.prisma.staff.findMany({
        where: { tenantId, status: 'active' },
        select: { id: true, name: true, designation: true, dateOfBirth: true, photo: true },
      }),
    };
  }

  @Get(['tasks', 'dashboard/tasks'])
  async getTasks(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    return {
      success: true,
      data: await this.prisma.task.findMany({
        where: { tenantId, ...(staff ? { assignedTo: staff.id } : {}) },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Get(['home-services', 'dashboard/home-services'])
  async getHomeServices(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.appointment.findMany({
      where: { tenantId, serviceMode: { in: ['HOME', 'HOME_SERVICE'] } },
      include: { customer: true, staff: true, homeTracking: true },
      orderBy: { date: 'desc' },
    });
    return { success: true, data: list };
  }

  @Get('dashboard/upcoming')
  async getUpcoming(@CurrentTenantId() tenantId: string) {
    const today = new Date().toISOString().split('T')[0];
    return {
      success: true,
      data: await this.prisma.appointment.findMany({
        where: { tenantId, date: { gte: today }, status: { notIn: ['cancelled', 'completed'] } },
        include: { customer: true, branch: true },
        orderBy: [{ date: 'asc' }, { scheduledStartTime: 'asc' }],
        take: 25,
      }),
    };
  }

  @Get(['requests', 'dashboard/pending-requests'])
  async getRequests(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    return {
      success: true,
      data: await this.prisma.staffRequest.findMany({
        where: { tenantId, ...(staff ? { staffId: staff.id } : {}) },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Post('requests')
  async createRequest(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    if (!staff) return { success: false, message: 'Staff profile missing' };
    return {
      success: true,
      data: await this.prisma.staffRequest.create({
        data: { tenantId, staffId: staff.id, type: body.type || 'general', subject: body.subject || body.title || 'Request', description: body.description || '' },
      }),
    };
  }

  @Get('documents')
  async getDocuments(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    return {
      success: true,
      data: staff ? await this.prisma.staffDocument.findMany({ where: { tenantId, staffId: staff.id } }) : [],
    };
  }

  @Get('certificates')
  async getCertificates(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const staff = await this.resolveStaff(tenantId, user);
    return {
      success: true,
      data: staff ? await this.prisma.staffCertificate.findMany({ where: { tenantId, staffId: staff.id } }) : [],
    };
  }

  @Get('announcements')
  async getAnnouncements(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.announcement.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 20 }) };
  }

  @Get('chats')
  async getChats(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.chat.findMany({ where: { tenantId }, orderBy: { updatedAt: 'desc' }, take: 20 }) };
  }

  @Post('tasks/:id/status')
  async updateTaskStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return { success: true, data: await this.prisma.task.update({ where: { id }, data: { status: body.status } }) };
  }
}

