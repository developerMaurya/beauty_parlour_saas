import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentTenantId } from '../../common/decorators/tenant.decorator';
import { AuthService } from './auth.service';
import {
  AdminRegisterDto,
  ChangePasswordDto,
  CustomerRegisterDto,
  GoogleLoginDto,
  LoginDto,
  RefreshTokenDto,
  UpdateAdminProfileDto,
} from './dto/auth.dto';
import { PrismaService } from '../../database/prisma.service';
import * as bcrypt from 'bcrypt';

@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  private setRefreshCookie(res: Response, cookieName: string, token: string) {
    res.cookie(cookieName, token, {
      httpOnly: true,
      secure: this.config.get<boolean>('cookie.secure'),
      sameSite: this.config.get<'lax' | 'strict' | 'none'>('cookie.sameSite') || 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  // ── Unified Auto-Detect Login (Admin / Staff / Student / Customer / SA) ─
  @Public()
  @Post('auth/login')
  async unifiedLogin(
    @CurrentTenantId() tenantId: string | null,
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const data = await this.authService.unifiedLogin(tenantId, dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    this.setRefreshCookie(res, 'tenant_refresh_token', data.refreshToken);
    return { success: true, message: 'Signed in successfully', data };
  }

  // ── SuperAdmin Auth ──────────────────────────────────────────────────────
  @Public()
  @Post('superadmin/auth/login')
  async superAdminLogin(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const data = await this.authService.superAdminLogin(dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    this.setRefreshCookie(res, 'sa_refresh_token', data.refreshToken);
    return { success: true, message: 'SuperAdmin login successful', data };
  }

  @Public()
  @Post('superadmin/auth/refresh')
  async superAdminRefresh(@Body() dto: RefreshTokenDto, @Req() req: Request) {
    const token = dto.refreshToken || req.cookies?.sa_refresh_token;
    const data = await this.authService.refreshToken(token);
    return { success: true, message: 'Token refreshed', data };
  }

  @Get('superadmin/auth/me')
  async superAdminMe(@CurrentUser() user: Record<string, unknown>) {
    return { success: true, data: await this.authService.getMe(user) };
  }

  @Post('superadmin/auth/logout')
  async superAdminLogout(@CurrentUser() user: Record<string, unknown>, @Res({ passthrough: true }) res: Response) {
    res.clearCookie('sa_refresh_token');
    return { success: true, data: await this.authService.revokeSession(user?.sessionId as string) };
  }

  // ── Tenant Admin Auth ────────────────────────────────────────────────────
  @Public()
  @Post('admin/auth/register')
  async adminRegister(
    @CurrentTenantId() tenantId: string | null,
    @Body() dto: AdminRegisterDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const data = await this.authService.tenantAdminRegister(tenantId, dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    this.setRefreshCookie(res, 'tenant_refresh_token', data.refreshToken);
    return { success: true, message: 'Admin account created successfully', data };
  }

  @Public()
  @Post('admin/auth/login')
  async adminLogin(
    @CurrentTenantId() tenantId: string | null,
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const data = await this.authService.tenantAdminLogin(tenantId, dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    this.setRefreshCookie(res, 'tenant_refresh_token', data.refreshToken);
    return { success: true, message: 'Admin logged in successfully', data };
  }

  @Public()
  @Post('admin/auth/refresh')
  async adminRefresh(@Body() dto: RefreshTokenDto, @Req() req: Request) {
    const token = dto.refreshToken || req.cookies?.tenant_refresh_token;
    const data = await this.authService.refreshToken(token);
    return { success: true, message: 'Token refreshed', data };
  }

  @Post('admin/auth/logout')
  async adminLogout(@CurrentUser() user: Record<string, unknown>, @Res({ passthrough: true }) res: Response) {
    res.clearCookie('tenant_refresh_token');
    return { success: true, data: await this.authService.revokeSession(user?.sessionId as string) };
  }

  @Get('admin/auth/me')
  async adminMe(@CurrentUser() user: Record<string, unknown>) {
    return { success: true, data: await this.authService.getMe(user) };
  }

  @Post('admin/auth/switch-branch')
  async switchBranch(@CurrentUser() user: Record<string, unknown>, @Body() body: { branchId: string }) {
    await this.prisma.tenantUser.update({
      where: { id: String(user.sub || user._id) },
      data: { branchId: body.branchId || null },
    });
    return { success: true, message: 'Active branch updated', data: { branchId: body.branchId } };
  }

  @Patch('admin/auth/profile')
  async updateAdminProfile(
    @CurrentUser() user: Record<string, unknown>,
    @Body() dto: UpdateAdminProfileDto,
  ) {
    const userType = String(user.userType || '').toUpperCase();
    const role = String(user.role || '').toUpperCase();
    if (
      userType !== 'ADMIN' &&
      !['ADMIN', 'TENANT_ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER'].includes(role)
    ) {
      throw new ForbiddenException('Administrator account required');
    }

    const updatedUser = await this.prisma.tenantUser.update({
      where: { id: String(user.sub || user._id) },
      data: {
        name: dto.name.trim(),
        ...(dto.email !== undefined ? { email: dto.email.trim().toLowerCase() } : {}),
      },
      select: { id: true, name: true, email: true, phone: true, username: true, role: true, userType: true },
    });
    return { success: true, data: updatedUser };
  }

  @Post('auth/change-password')
  async changePassword(
    @CurrentUser() user: Record<string, unknown>,
    @Body() dto: ChangePasswordDto,
  ) {
    const userType = String(user.userType || '').toUpperCase();
    const id = String(user.sub || user._id || '');
    const role = String(user.role || '').toUpperCase();
    const customerAccount = userType === 'CUSTOMER' || role === 'CUSTOMER';
    const adminAccount =
      userType === 'ADMIN' ||
      ['ADMIN', 'TENANT_ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER'].includes(role);
    const account = customerAccount
      ? await this.prisma.customer.findUnique({ where: { id } })
      : adminAccount
        ? await this.prisma.tenantUser.findUnique({ where: { id } })
        : null;

    if (!account) throw new ForbiddenException('Customer or administrator account required');
    if (!account.passwordHash) {
      throw new BadRequestException('This account does not have a password. Sign in with Google.');
    }
    if (!(await bcrypt.compare(dto.currentPassword, account.passwordHash))) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    if (customerAccount) {
      await this.prisma.customer.update({ where: { id }, data: { passwordHash } });
    } else {
      await this.prisma.tenantUser.update({ where: { id }, data: { passwordHash } });
    }
    return { success: true, message: 'Password changed successfully' };
  }

  // ── Student Auth ─────────────────────────────────────────────────────────
  @Public()
  @Post('student/auth/login')
  async studentLogin(
    @CurrentTenantId() tenantId: string | null,
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const data = await this.authService.studentLogin(tenantId, dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    this.setRefreshCookie(res, 'student_refresh_token', data.refreshToken);
    return { success: true, message: 'Student logged in successfully', data };
  }

  @Public()
  @Post('student/auth/refresh')
  async studentRefresh(@Body() dto: RefreshTokenDto, @Req() req: Request) {
    const token = dto.refreshToken || req.cookies?.student_refresh_token;
    return { success: true, message: 'Token refreshed', data: await this.authService.refreshToken(token) };
  }

  @Get('student/auth/me')
  async studentMe(@CurrentUser() user: Record<string, unknown>) {
    return { success: true, data: await this.authService.getMe(user) };
  }

  @Post('student/auth/logout')
  async studentLogout(@CurrentUser() user: Record<string, unknown>, @Res({ passthrough: true }) res: Response) {
    res.clearCookie('student_refresh_token');
    return { success: true, data: await this.authService.revokeSession(user?.sessionId as string) };
  }

  // ── Customer Auth ────────────────────────────────────────────────────────
  @Public()
  @Post('customer/auth/register')
  async customerRegister(
    @CurrentTenantId() tenantId: string,
    @Body() dto: CustomerRegisterDto,
    @Req() req: Request,
  ) {
    const data = await this.authService.customerRegister(tenantId, dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    return { success: true, message: 'Customer registration successful', data };
  }

  @Public()
  @Post('customer/auth/login')
  async customerLogin(
    @CurrentTenantId() tenantId: string | null,
    @Body() dto: LoginDto,
    @Req() req: Request,
  ) {
    const data = await this.authService.customerLogin(tenantId, dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    return { success: true, message: 'Customer login successful', data };
  }

  @Public()
  @Post(['customer/auth/google-login', 'customer/auth/google'])
  async customerGoogleLogin(
    @CurrentTenantId() tenantId: string,
    @Body() dto: GoogleLoginDto,
    @Req() req: Request,
  ) {
    const data = await this.authService.customerGoogleLogin(tenantId, dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    return { success: true, message: 'Google login successful', data };
  }

  @Public()
  @Post('customer/auth/refresh')
  async customerRefresh(@Body() dto: RefreshTokenDto) {
    return { success: true, message: 'Token refreshed', data: await this.authService.refreshToken(dto.refreshToken || '') };
  }

  @Get('customer/auth/me')
  async customerMe(@CurrentUser() user: Record<string, unknown>) {
    return { success: true, data: await this.authService.getMe(user) };
  }

  @Post('customer/auth/logout')
  async customerLogout(@CurrentUser() user: Record<string, unknown>) {
    return { success: true, data: await this.authService.revokeSession(user?.sessionId as string) };
  }
}

