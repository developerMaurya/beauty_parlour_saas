import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../database/prisma.service';
import { AdminService } from './admin.service';

@Roles('ADMIN', 'TENANT_ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER', 'RECEPTIONIST', 'STAFF')
@Controller('admin')
export class AdminCoreController {
  constructor(
    private readonly adminService: AdminService,
    private readonly prisma: PrismaService,
  ) {}

  // ── Dashboards & Live Queue ──────────────────────────────────────────────
  @Get(['dashboard', 'dashboard/overview', 'dashboard/business-overview'])
  async getDashboard(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.adminService.getDashboardOverview(tenantId) };
  }

  @Get(['dashboard/operations-queue', 'dashboard/live-queue'])
  async getOperationsQueue(@CurrentTenantId() tenantId: string) {
    const today = new Date().toISOString().split('T')[0];
    const items = await this.prisma.appointment.findMany({
      where: { tenantId, date: today, status: { notIn: ['cancelled', 'no_show'] } },
      include: { customer: true, staff: true, branch: true },
      orderBy: [{ tokenNumber: 'asc' }, { scheduledStartTime: 'asc' }],
    });
    return { success: true, data: items.map((a) => ({ ...a, _id: a.id })) };
  }

  // ── Organization: Branches, Departments, Designations, Skills, Roles, Users
  @Get('branches')
  @Post('branches/filter')
  async getBranches(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.branch.findMany({ where: { tenantId }, orderBy: { createdAt: 'asc' } });
    return { success: true, data: data.map((b) => ({ ...b, _id: b.id })) };
  }

  @Post('branches')
  async createBranch(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const b = await this.prisma.branch.create({
      data: {
        tenantId,
        name: body.name,
        code: body.code || `BR-${Date.now().toString().slice(-4)}`,
        phone: body.phone || '',
        email: body.email || '',
        address: body.address || {},
        isDefault: Boolean(body.isDefault),
        openingTime: body.openingTime || '09:00',
        closingTime: body.closingTime || '20:00',
      },
    });
    return { success: true, data: { ...b, _id: b.id } };
  }

  @Patch('branches/:id')
  async updateBranch(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.branch.update({ where: { id }, data: body }) };
  }

  @Delete('branches/:id')
  async deleteBranch(@Param('id') id: string) {
    await this.prisma.branch.delete({ where: { id } });
    return { success: true };
  }

  @Get('departments')
  @Post('departments/filter')
  async getDepartments(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.department.findMany({ where: { tenantId } });
    return { success: true, data: data.map((d) => ({ ...d, _id: d.id })) };
  }

  @Post('departments')
  async createDepartment(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.department.create({ data: { tenantId, name: body.name, description: body.description || '' } }) };
  }

  @Get('designations')
  @Post('designations/filter')
  async getDesignations(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.designation.findMany({ where: { tenantId } });
    return { success: true, data: data.map((d) => ({ ...d, _id: d.id })) };
  }

  @Post('designations')
  async createDesignation(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.designation.create({ data: { tenantId, name: body.name, description: body.description || '' } }) };
  }

  @Get('skills')
  @Post('skills/filter')
  async getSkills(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.skill.findMany({ where: { tenantId } }) };
  }

  @Post('skills')
  async createSkill(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.skill.create({ data: { tenantId, name: body.name, category: body.category || 'General' } }) };
  }

  @Get(['permissions', 'permissions/grouped'])
  async getPermissions() {
    const perms = await this.prisma.permission.findMany();
    return { success: true, data: perms };
  }

  @Get('roles')
  @Post('roles/filter')
  async getRoles(@CurrentTenantId() tenantId: string) {
    const data = await this.prisma.role.findMany({ where: { tenantId } });
    return { success: true, data: data.map((r) => ({ ...r, _id: r.id })) };
  }

  @Post('roles')
  async createRole(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.role.create({
        data: {
          tenantId,
          name: body.name,
          code: (body.code || body.name).toUpperCase().replace(/\s+/g, '_'),
          targetBusiness: (body.targetBusiness || 'ALL').toUpperCase(),
          description: body.description || '',
          permissions: body.permissions || [],
        },
      }),
    };
  }

  @Patch('roles/:id')
  @Put('roles/:id/permissions')
  async updateRole(@Param('id') id: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.prisma.role.update({ where: { id }, data: body }) };
  }

  @Delete('roles/:id')
  async deleteRole(@Param('id') id: string) {
    await this.prisma.role.delete({ where: { id } });
    return { success: true };
  }

  @Get('user-types')
  @Post('user-types/filter')
  async getUserTypes(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.userType.findMany({ where: { tenantId } }) };
  }

  @Get('business-targets')
  @Post('business-targets/filter')
  async getBusinessTargets(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.businessTarget.findMany({ where: { tenantId } }) };
  }

  @Get('users')
  @Post('users/filter')
  async getUsers(@CurrentTenantId() tenantId: string) {
    const users = await this.prisma.tenantUser.findMany({
      where: { tenantId },
      select: {
        id: true, name: true, email: true, phone: true, username: true,
        role: true, userType: true, targetBusiness: true, status: true, lastLoginAt: true, createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: users.map((u) => ({ ...u, _id: u.id })) };
  }

  @Post('users')
  async createUser(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createStaffMember(tenantId, body) };
  }

  // ── Staff HR, Attendance, Leaves, Holidays & Payroll ─────────────────────
  @Get('staff')
  @Post('staff/filter')
  async getStaffList(@CurrentTenantId() tenantId: string, @Query('vertical') vertical?: string) {
    const list = await this.prisma.staff.findMany({
      where: { tenantId, ...(vertical ? { businessVertical: vertical.toUpperCase() } : {}) },
      include: { branch: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: list.map((s) => ({ ...s, _id: s.id })) };
  }

  @Post('staff')
  async createStaff(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    return { success: true, data: await this.adminService.createStaffMember(tenantId, body) };
  }

  @Get('staff/:id')
  async getStaffById(@Param('id') id: string) {
    const s = await this.prisma.staff.findUnique({ where: { id }, include: { branch: true, documents: true, certificates: true } });
    return { success: true, data: s ? { ...s, _id: s.id } : null };
  }

  @Patch('staff/:id')
  async updateStaff(@Param('id') id: string, @Body() body: Record<string, any>) {
    const { id: _i, _id: _mi, ...safe } = body;
    return { success: true, data: await this.prisma.staff.update({ where: { id }, data: safe }) };
  }

  @Delete('staff/:id')
  async deleteStaff(@Param('id') id: string) {
    await this.prisma.staff.delete({ where: { id } });
    return { success: true };
  }

  @Get('attendance')
  async getAttendance(@CurrentTenantId() tenantId: string, @Query('date') date?: string) {
    const list = await this.prisma.attendance.findMany({
      where: { tenantId, ...(date ? { date } : {}) },
      include: { staff: { select: { id: true, name: true, designation: true, employeeId: true } } },
      orderBy: { date: 'desc' },
      take: 100,
    });
    return { success: true, data: list.map((a) => ({ ...a, _id: a.id })) };
  }

  @Post('attendance/check-in')
  @Post('dashboard/attendance/punch')
  async punchAttendance(@CurrentTenantId() tenantId: string, @CurrentUser() user: Record<string, any>, @Body() body: Record<string, any>) {
    const staffId = body.staffId || user?.staffId;
    const today = new Date().toISOString().split('T')[0];
    const staff = staffId
      ? await this.prisma.staff.findUnique({ where: { id: staffId } })
      : await this.prisma.staff.findFirst({ where: { tenantId } });
    if (!staff) return { success: false, message: 'Staff record not found' };

    const record = await this.prisma.attendance.upsert({
      where: { tenantId_staffId_date: { tenantId, staffId: staff.id, date: today } },
      update: { checkOut: body.action === 'check_out' ? new Date() : undefined, notes: body.notes || '' },
      create: { tenantId, staffId: staff.id, branchId: staff.branchId, date: today, checkIn: new Date(), status: 'present' },
    });
    return { success: true, data: record };
  }

  @Get('leaves')
  async getLeaves(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.leave.findMany({
      where: { tenantId },
      include: { staff: { select: { id: true, name: true, designation: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: list.map((l) => ({ ...l, _id: l.id })) };
  }

  @Post('leaves/:id/approve')
  async approveLeave(@Param('id') id: string, @CurrentUser() user: Record<string, any>) {
    return {
      success: true,
      data: await this.prisma.leave.update({
        where: { id },
        data: { status: 'approved', reviewedBy: String(user?.sub || ''), reviewedAt: new Date() },
      }),
    };
  }

  @Post('leaves/:id/reject')
  async rejectLeave(@Param('id') id: string, @Body() body: { reviewNotes?: string }) {
    return {
      success: true,
      data: await this.prisma.leave.update({
        where: { id },
        data: { status: 'rejected', reviewNotes: body.reviewNotes || '', reviewedAt: new Date() },
      }),
    };
  }

  @Get('holidays')
  async getHolidays(@CurrentTenantId() tenantId: string) {
    return { success: true, data: await this.prisma.holiday.findMany({ where: { tenantId } }) };
  }

  @Get('salaries')
  async getSalaries(@CurrentTenantId() tenantId: string) {
    const list = await this.prisma.payslip.findMany({
      where: { tenantId },
      include: { staff: { select: { id: true, name: true, designation: true } } },
      orderBy: { paidDate: 'desc' },
    });
    return { success: true, data: list.map((p) => ({ ...p, _id: p.id })) };
  }

  @Post('salaries')
  async createSalary(@CurrentTenantId() tenantId: string, @Body() body: Record<string, any>) {
    const staff = await this.prisma.staff.findUnique({ where: { id: body.staffId } });
    const payslip = await this.prisma.payslip.create({
      data: {
        tenantId,
        staffId: body.staffId,
        staffName: staff?.name || body.staffName || '',
        month: body.month || new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
        year: Number(body.year || new Date().getFullYear()),
        baseSalary: Number(body.baseSalary || 0),
        commissionAmount: Number(body.commissionAmount || 0),
        bonus: Number(body.bonus || 0),
        deductions: Number(body.deductions || 0),
        netAmount: Number(body.netAmount || body.amountPaid || body.baseSalary || 0),
        amountPaid: Number(body.amountPaid || body.netAmount || 0),
        paymentMethod: body.paymentMethod || 'Bank Transfer',
        transactionRef: body.transactionRef || '',
        notes: body.notes || '',
      },
    });
    return { success: true, data: { ...payslip, _id: payslip.id } };
  }

  @Get(['calendar/birthdays', 'calendar/important-dates'])
  async getBirthdays(@CurrentTenantId() tenantId: string) {
    const staff = await this.prisma.staff.findMany({
      where: { tenantId, status: 'active' },
      select: { id: true, name: true, dateOfBirth: true, joiningDate: true, designation: true, photo: true },
    });
    return { success: true, data: staff };
  }
}

