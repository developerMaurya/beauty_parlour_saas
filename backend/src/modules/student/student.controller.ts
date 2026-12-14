import { BadRequestException, Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../database/prisma.service';

@Roles('STUDENT', 'ADMIN', 'TENANT_ADMIN')
@Controller('student')
export class StudentController {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveStudent(tenantId: string, user: Record<string, any>) {
    if (user?.studentId) {
      const s = await this.prisma.student.findUnique({ where: { id: String(user.studentId) } });
      if (s) return s;
    }
    return this.prisma.student.findFirst({ where: { tenantId, userId: String(user?.sub || user?._id || '') } });
  }

  private resolveVertical(student: any, user: Record<string, any>): string {
    const raw = String(student?.vertical || user?.targetBusiness || '').trim().toUpperCase();
    if (raw === 'PARLOUR' || raw === 'BEAUTY') return 'PARLOUR';
    if (raw === 'SOFTWARE' || raw === 'COMPUTER') return raw;
    return '';
  }

  @Get(['dashboard/overview', 'dashboard'])
  async getDashboard(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    const vertical = this.resolveVertical(student, user);
    const phoneTail = String(student?.phone || '').replace(/\D/g, '').slice(-8);

    const [coursesCount, materialsCount, enrollments, payments, assignments, announcements, internContracts] =
      await Promise.all([
        this.prisma.course.count({
          where: { tenantId, status: 'active', ...(vertical ? { vertical } : {}) },
        }),
        this.prisma.courseMaterial.count({
          where: { tenantId, ...(vertical ? { course: { vertical } } : {}) },
        }),
        student ? this.prisma.enrollment.findMany({ where: { studentId: student.id }, include: { plan: true } }) : [],
        student ? this.prisma.studentPayment.findMany({ where: { studentId: student.id }, orderBy: { paymentDate: 'desc' } }) : [],
        this.prisma.assignment.findMany({
          where: { tenantId, ...(vertical ? { course: { vertical } } : {}) },
          include: { course: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
        this.prisma.announcement.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 5 }),
        vertical === 'SOFTWARE' && phoneTail.length >= 6
          ? this.prisma.internContract.findMany({ where: { tenantId, phone: { contains: phoneTail } }, take: 5 })
          : [],
      ]);

    return {
      success: true,
      data: {
        student: student ? { ...student, _id: student.id } : null,
        vertical: vertical || 'PARLOUR',
        coursesCount,
        materialsCount,
        enrollments,
        recentPayments: payments.slice(0, 5),
        assignments,
        announcements,
        internContracts,
      },
    };
  }

  @Get('profile')
  async getProfile(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    return { success: true, data: student };
  }

  @Get('plans')
  async getPlans(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.studentPlan.findMany({ where: { tenantId, status: 'active' } }) };
  }

  @Get('courses')
  async getCourses(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    const vertical = this.resolveVertical(student, user);
    return {
      success: true,
      data: await this.prisma.course.findMany({
        where: { tenantId, status: 'active', ...(vertical ? { vertical } : {}) },
        include: { modules: true, materials: true },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Get('courses/:id')
  async getCourseDetail(@Param('id') id: string) {
    return {
      success: true,
      data: await this.prisma.course.findUnique({
        where: { id },
        include: { modules: true, materials: true, assignments: true, tests: true },
      }),
    };
  }

  @Get('materials')
  async getMaterials(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    const vertical = this.resolveVertical(student, user);
    return {
      success: true,
      data: await this.prisma.courseMaterial.findMany({
        where: { tenantId, ...(vertical ? { course: { vertical } } : {}) },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  @Get('enrollments')
  async getEnrollments(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    return {
      success: true,
      data: student
        ? await this.prisma.enrollment.findMany({ where: { studentId: student.id }, include: { plan: true, branch: true } })
        : [],
    };
  }

  @Get(['schedule', 'calendar'])
  async getSchedule(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    const vertical = this.resolveVertical(student, user);
    return {
      success: true,
      data: await this.prisma.classSchedule.findMany({
        where: { tenantId, ...(vertical ? { course: { vertical } } : {}) },
        include: { course: true, trainer: true },
      }),
    };
  }

  @Get('attendance')
  async getAttendance(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    return {
      success: true,
      data: student ? await this.prisma.studentAttendance.findMany({ where: { studentId: student.id }, orderBy: { date: 'desc' } }) : [],
    };
  }

  @Get('assignments')
  async getAssignments(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    const vertical = this.resolveVertical(student, user);
    return {
      success: true,
      data: await this.prisma.assignment.findMany({
        where: { tenantId, ...(vertical ? { course: { vertical } } : {}) },
        include: { course: true },
      }),
    };
  }

  @Get(['tests', 'exams'])
  async getTests(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    const vertical = this.resolveVertical(student, user);
    return {
      success: true,
      data: await this.prisma.test.findMany({
        where: { tenantId, ...(vertical ? { course: { vertical } } : {}) },
        include: { course: true },
      }),
    };
  }

  @Get(['payments', 'invoices', 'payments/invoices', 'installments'])
  async getPayments(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    const [payments, installments] = await Promise.all([
      student ? this.prisma.studentPayment.findMany({ where: { studentId: student.id }, orderBy: { paymentDate: 'desc' } }) : [],
      student ? this.prisma.studentPaymentInstallment.findMany({ where: { studentId: student.id }, orderBy: { installmentNumber: 'asc' } }) : [],
    ]);
    return { success: true, data: { payments, installments } };
  }

  @Get('certificates')
  async getCertificates(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    return {
      success: true,
      data: student ? await this.prisma.studentCertificate.findMany({ where: { studentId: student.id } }) : [],
    };
  }

  @Get('documents')
  async getDocuments(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    return {
      success: true,
      data: student ? await this.prisma.studentDocument.findMany({ where: { studentId: student.id } }) : [],
    };
  }

  @Get('leaves')
  async getLeaves(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    return {
      success: true,
      data: student ? await this.prisma.studentLeave.findMany({ where: { studentId: student.id } }) : [],
    };
  }

  @Post('leaves')
  async applyLeave(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    if (!student) return { success: false, message: 'Student profile not found' };
    const fromDate = new Date(body.fromDate);
    const toDate = new Date(body.toDate);
    if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime()) || toDate < fromDate) {
      throw new BadRequestException('A valid leave date range is required');
    }
    return {
      success: true,
      data: await this.prisma.studentLeave.create({
        data: {
          tenantId,
          studentId: student.id,
          leaveType: body.leaveType || 'personal',
          fromDate,
          toDate,
          reason: body.reason || 'Personal',
          status: 'recorded',
        },
      }),
    };
  }

  @Get('requests')
  async getRequests(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    return {
      success: true,
      data: student ? await this.prisma.studentRequest.findMany({ where: { studentId: student.id } }) : [],
    };
  }

  @Post('requests')
  async createRequest(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    if (!student) return { success: false, message: 'Student profile not found' };
    return {
      success: true,
      data: await this.prisma.studentRequest.create({
        data: {
          tenantId,
          studentId: student.id,
          requestType: body.requestType || 'GENERAL_REQUEST',
          subject: body.subject || 'Student Request',
          details: body.details || '',
        },
      }),
    };
  }

  @Get('announcements')
  async getAnnouncements(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.announcement.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' } }) };
  }

  @Get('settings')
  async getSettings(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    return {
      success: true,
      data: student ? await this.prisma.studentSettings.findUnique({ where: { studentId: student.id } }) : null,
    };
  }

  @Patch('settings')
  async updateSettings(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const student = await this.resolveStudent(tenantId, user);
    if (!student) return { success: false, message: 'Student profile not found' };
    return {
      success: true,
      data: await this.prisma.studentSettings.upsert({
        where: { studentId: student.id },
        update: body,
        create: { tenantId, studentId: student.id, ...body },
      }),
    };
  }
}

