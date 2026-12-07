import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { AdminRegisterDto, CustomerRegisterDto, GoogleLoginDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private signAccessToken(payload: Record<string, unknown>, sessionId: string): string {
    return this.jwtService.sign(
      { ...payload, sessionId },
      {
        secret: this.config.get<string>('jwt.accessSecret'),
        expiresIn: (this.config.get<string>('jwt.accessExpiresIn') || '15m') as any,
        issuer: this.config.get<string>('jwt.issuer'),
        audience: this.config.get<string>('jwt.audience'),
      },
    );
  }

  private signRefreshToken(payload: Record<string, unknown>, sessionId: string): string {
    return this.jwtService.sign(
      { ...payload, sessionId, tokenType: 'refresh' },
      {
        secret: this.config.get<string>('jwt.refreshSecret'),
        expiresIn: (this.config.get<string>('jwt.refreshExpiresIn') || '7d') as any,
        issuer: this.config.get<string>('jwt.issuer'),
        audience: this.config.get<string>('jwt.audience'),
      },
    );
  }

  private async persistSession(params: {
    userId: string;
    userModel: string;
    userRole: string;
    sessionId: string;
    refreshToken: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.prisma.session.create({
      data: {
        userId: params.userId,
        userModel: params.userModel,
        userRole: params.userRole,
        sessionId: params.sessionId,
        refreshTokenHash: this.hashToken(params.refreshToken),
        ipAddress: params.ipAddress || '',
        userAgent: params.userAgent || '',
        expiresAt,
      },
    });
  }

  async superAdminLogin(dto: LoginDto, meta: { ip?: string; userAgent?: string }) {
    const identifier = (dto.email || dto.username || dto.identifier || '').trim().toLowerCase();
    if (!identifier || !dto.password) {
      throw new UnauthorizedException('Email/username and password are required');
    }

    const admin = await this.prisma.superAdmin.findFirst({
      where: { OR: [{ email: identifier }, { username: identifier }] },
    });
    if (!admin) throw new UnauthorizedException('Invalid superadmin credentials');
    if (admin.status !== 'active') throw new ForbiddenException('Account is not active');
    if (admin.lockUntil && admin.lockUntil > new Date()) {
      throw new ForbiddenException('Account is temporarily locked');
    }

    const valid = await bcrypt.compare(dto.password, admin.passwordHash);
    if (!valid) {
      const attempts = admin.loginAttempts + 1;
      await this.prisma.superAdmin.update({
        where: { id: admin.id },
        data: {
          loginAttempts: attempts,
          lockUntil: attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      throw new UnauthorizedException('Invalid superadmin credentials');
    }

    await this.prisma.superAdmin.update({
      where: { id: admin.id },
      data: { loginAttempts: 0, lockUntil: null, lastLoginAt: new Date(), lastLoginIp: meta.ip || '' },
    });

    const sessionId = crypto.randomUUID();
    const payload = { _id: admin.id, sub: admin.id, role: 'SUPERADMIN', email: admin.email };
    const accessToken = this.signAccessToken(payload, sessionId);
    const refreshToken = this.signRefreshToken(payload, sessionId);

    await this.persistSession({
      userId: admin.id,
      userModel: 'SuperAdmin',
      userRole: 'SUPERADMIN',
      sessionId,
      refreshToken,
      ipAddress: meta.ip,
      userAgent: meta.userAgent,
    });

    const { passwordHash: _ph, ...safeAdmin } = admin;
    return { accessToken, refreshToken, user: safeAdmin };
  }

  async tenantAdminLogin(tenantId: string | null, dto: LoginDto, meta: { ip?: string; userAgent?: string }) {
    const identifier = (dto.identifier || dto.email || dto.username || dto.phone || '').trim();
    if (!identifier || !dto.password) {
      throw new UnauthorizedException('Email, phone, or username and password are required');
    }

    const norm = identifier.toLowerCase();
    const whereUser = tenantId
      ? { tenantId, OR: [{ email: norm }, { phone: identifier }, { username: norm }] }
      : { OR: [{ email: norm }, { phone: identifier }, { username: norm }] };

    const user = await this.prisma.tenantUser.findFirst({
      where: whereUser,
      include: { tenant: true, customRole: true },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials provided');
    if (
      user.userType !== 'ADMIN' &&
      !['ADMIN', 'TENANT_ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER'].includes(String(user.role).toUpperCase())
    ) {
      throw new ForbiddenException('Access denied: Administrator credentials required');
    }
    if (user.status === 'blocked' || user.isBlocked) {
      throw new ForbiddenException('Account blocked by administrator');
    }
    if (user.status === 'suspended' || user.status === 'inactive') {
      throw new ForbiddenException(`Account is ${user.status}`);
    }
    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new ForbiddenException('Account temporarily locked. Try again later.');
    }

    const isMatch = user.passwordHash ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!isMatch) {
      const nextAttempts = user.failedLoginAttempts + 1;
      await this.prisma.tenantUser.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: nextAttempts,
          lockUntil: nextAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      throw new UnauthorizedException('Invalid credentials provided');
    }

    const targetBranchId = dto.branchId || user.branchId || null;
    await this.prisma.tenantUser.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockUntil: null,
        lastLoginAt: new Date(),
        lastLoginIp: meta.ip || '',
      },
    });

    const sessionId = crypto.randomUUID();
    const permissions = Array.from(
      new Set([...(user.permissions || []), ...(user.customRole?.permissions || [])]),
    );
    const payload = {
      _id: user.id,
      sub: user.id,
      role: user.role,
      userType: user.userType,
      targetBusiness: user.targetBusiness,
      tenantId: user.tenantId,
      branchId: targetBranchId,
      permissions,
    };

    const accessToken = this.signAccessToken(payload, sessionId);
    const refreshToken = this.signRefreshToken(payload, sessionId);

    await this.persistSession({
      userId: user.id,
      userModel: 'TenantUser',
      userRole: user.role,
      sessionId,
      refreshToken,
      ipAddress: meta.ip,
      userAgent: meta.userAgent,
    });

    const { passwordHash: _ph, ...safeUser } = user;
    return {
      accessToken,
      refreshToken,
      user: { ...safeUser, _id: user.id, permissions },
      tenant: user.tenant
        ? {
            id: user.tenant.id,
            name: user.tenant.name,
            slug: user.tenant.slug,
            branding: user.tenant.branding,
            permissions: user.tenant.permissions,
          }
        : null,
    };
  }

  async tenantAdminRegister(tenantId: string | null, dto: AdminRegisterDto, meta: { ip?: string; userAgent?: string }) {
    const email = (dto.email || '').trim().toLowerCase();
    const name = (dto.name || '').trim();
    const phone = (dto.phone || '').trim();
    if (!name || !email || !dto.password) {
      throw new UnauthorizedException('Name, email, and password are required');
    }

    const tenant = tenantId
      ? await this.prisma.tenant.findUnique({ where: { id: tenantId } })
      : await this.prisma.tenant.findFirst({ where: { status: { in: ['active', 'trial'] } }, orderBy: { createdAt: 'asc' } });
    if (!tenant) {
      throw new NotFoundException('Active tenant workspace not found');
    }

    const existing = await this.prisma.tenantUser.findFirst({
      where: {
        tenantId: tenant.id,
        OR: [{ email }, ...(phone ? [{ phone }] : [])],
      },
    });
    if (existing) {
      throw new ConflictException('Account already exists with this email or mobile number. Please Sign In.');
    }

    const branch =
      (await this.prisma.branch.findFirst({ where: { tenantId: tenant.id, isDefault: true } })) ||
      (await this.prisma.branch.findFirst({ where: { tenantId: tenant.id } }));
    const ownerRole = await this.prisma.role.findFirst({
      where: { tenantId: tenant.id, code: { in: ['TENANT_ADMIN', 'OWNER', 'ADMIN'] } },
    });

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const usernameBase = email.split('@')[0].replace(/[^a-z0-9._-]/gi, '') || 'admin';
    const username = `${usernameBase}.${Date.now().toString().slice(-4)}`;

    const user = await this.prisma.tenantUser.create({
      data: {
        tenantId: tenant.id,
        name,
        email,
        username,
        phone,
        passwordHash,
        targetBusiness: 'ALL',
        userType: 'ADMIN',
        role: 'TENANT_ADMIN',
        customRoleId: ownerRole?.id || null,
        permissions: ['*'],
        branchId: branch?.id || null,
        status: 'active',
      },
      include: { tenant: true, customRole: true },
    });

    const sessionId = crypto.randomUUID();
    const permissions = Array.from(
      new Set([...(user.permissions || []), ...(user.customRole?.permissions || [])]),
    );
    const payload = {
      _id: user.id,
      sub: user.id,
      role: user.role,
      userType: user.userType,
      targetBusiness: user.targetBusiness,
      tenantId: user.tenantId,
      branchId: user.branchId,
      permissions,
    };

    const accessToken = this.signAccessToken(payload, sessionId);
    const refreshToken = this.signRefreshToken(payload, sessionId);

    await this.persistSession({
      userId: user.id,
      userModel: 'TenantUser',
      userRole: user.role,
      sessionId,
      refreshToken,
      ipAddress: meta.ip,
      userAgent: meta.userAgent,
    });

    const { passwordHash: _ph, ...safeUser } = user;
    return {
      accessToken,
      refreshToken,
      user: { ...safeUser, _id: user.id, permissions },
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        branding: tenant.branding,
        permissions: tenant.permissions,
      },
    };
  }

  async unifiedLogin(tenantId: string | null, dto: LoginDto, meta: { ip?: string; userAgent?: string }) {
    const identifier = (dto.identifier || dto.email || dto.username || dto.phone || '').trim();
    if (!identifier || !dto.password) {
      throw new UnauthorizedException('Email/mobile and password are required');
    }

    const norm = identifier.toLowerCase();
    const tenantUser = await this.prisma.tenantUser.findFirst({
      where: {
        ...(tenantId ? { tenantId } : {}),
        OR: [{ email: norm }, { phone: identifier }, { username: norm }],
      },
    });

    if (tenantUser) {
      const ut = String(tenantUser.userType || '').toUpperCase();
      const role = String(tenantUser.role || '').toUpperCase();
      if (ut === 'ADMIN' || ['ADMIN', 'TENANT_ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER'].includes(role)) {
        return this.tenantAdminLogin(tenantUser.tenantId, dto, meta);
      }
      if (ut === 'STAFF' || role === 'STAFF') {
        return this.staffLogin(tenantUser.tenantId, { ...dto, vertical: undefined }, meta);
      }
      if (ut === 'STUDENT' || role === 'STUDENT') {
        return this.studentLogin(tenantUser.tenantId, { ...dto, vertical: undefined }, meta);
      }
    }

    const customer = await this.prisma.customer.findFirst({
      where: {
        ...(tenantId ? { tenantId } : {}),
        OR: [{ phone: identifier }, { email: norm }],
      },
    });
    if (customer) {
      return this.customerLogin(customer.tenantId, dto, meta);
    }

    const superAdmin = await this.prisma.superAdmin.findFirst({
      where: { OR: [{ email: norm }, { username: norm }] },
    });
    if (superAdmin) {
      return this.superAdminLogin(dto, meta);
    }

    throw new UnauthorizedException('Invalid email/mobile or password');
  }

  async staffLogin(tenantId: string | null, dto: LoginDto, meta: { ip?: string; userAgent?: string }) {
    const rawId = (dto.email || dto.username || dto.phone || dto.identifier || '').trim();
    if (!rawId || !dto.password) {
      throw new UnauthorizedException('Email/phone and password are required');
    }

    const norm = rawId.toLowerCase();
    const user = await this.prisma.tenantUser.findFirst({
      where: {
        ...(tenantId ? { tenantId } : {}),
        OR: [{ email: norm }, { username: norm }, { phone: rawId }],
      },
      include: { tenant: true, staffProfile: true, customRole: true },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (user.userType !== 'STAFF' && user.role !== 'STAFF' && user.role !== 'ADMIN') {
      throw new ForbiddenException('Access denied: Staff credentials required');
    }
    if (user.status !== 'active' || user.isBlocked) {
      throw new ForbiddenException(`Staff account is ${user.isBlocked ? 'blocked' : user.status}`);
    }

    const isMatch = user.passwordHash ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!isMatch) {
      await this.prisma.tenantUser.update({
        where: { id: user.id },
        data: { failedLoginAttempts: { increment: 1 } },
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.tenantUser.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lastLoginAt: new Date(), lastLoginIp: meta.ip || '' },
    });

    const staffDoc = user.staffProfile;
    const rawVertical = String(staffDoc?.businessVertical || user.targetBusiness || 'PARLOUR').toUpperCase();
    const normalizedVertical = rawVertical === 'PARLOUR' ? 'BEAUTY' : rawVertical;
    if (!['BEAUTY', 'SOFTWARE'].includes(normalizedVertical)) {
      throw new ForbiddenException('Staff login is enabled only for Beauty Parlour and RB Software employees');
    }
    if (dto.vertical) {
      const reqV = dto.vertical.toUpperCase() === 'PARLOUR' ? 'BEAUTY' : dto.vertical.toUpperCase();
      if (reqV !== normalizedVertical) {
        throw new ForbiddenException(
          `This account belongs to ${normalizedVertical === 'SOFTWARE' ? 'RB Software' : 'Golden Beauty Parlour'}. Please switch tab.`,
        );
      }
    }

    const sessionId = crypto.randomUUID();
    const payload = {
      _id: user.id,
      sub: user.id,
      role: user.role,
      userType: user.userType,
      targetBusiness: normalizedVertical,
      tenantId: user.tenantId,
      branchId: staffDoc?.branchId || user.branchId || null,
      staffId: staffDoc?.id || null,
      permissions: user.permissions || [],
    };

    const accessToken = this.signAccessToken(payload, sessionId);
    const refreshToken = this.signRefreshToken(payload, sessionId);

    await this.persistSession({
      userId: user.id,
      userModel: 'TenantUser',
      userRole: user.role,
      sessionId,
      refreshToken,
      ipAddress: meta.ip,
      userAgent: meta.userAgent,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        _id: user.id,
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        userType: user.userType,
        targetBusiness: user.targetBusiness || 'PARLOUR',
        businessVertical: staffDoc?.businessVertical || user.targetBusiness || 'PARLOUR',
        verticalRole: staffDoc?.verticalRole || 'STAFF',
        staffId: staffDoc?.id || null,
        employeeId: staffDoc?.employeeId || '',
        designation: staffDoc?.designation || '',
      },
      staff: staffDoc ? { ...staffDoc, _id: staffDoc.id } : null,
      tenant: user.tenant
        ? {
            id: user.tenant.id,
            name: user.tenant.name,
            slug: user.tenant.slug,
            branding: user.tenant.branding,
          }
        : null,
    };
  }

  async studentLogin(tenantId: string | null, dto: LoginDto, meta: { ip?: string; userAgent?: string }) {
    const rawId = (dto.email || dto.username || dto.identifier || '').trim();
    if (!rawId || !dto.password) {
      throw new UnauthorizedException('Email/username and password are required');
    }
    const norm = rawId.toLowerCase();
    const user = await this.prisma.tenantUser.findFirst({
      where: {
        ...(tenantId ? { tenantId } : {}),
        OR: [{ email: norm }, { username: norm }, { phone: rawId }],
      },
      include: { studentProfile: true, tenant: true },
    });

    if (!user) throw new UnauthorizedException('Invalid student credentials');
    if (user.userType !== 'STUDENT' && user.role !== 'STUDENT' && user.role !== 'ADMIN') {
      throw new ForbiddenException('Access denied: Student credentials required');
    }
    if (user.status !== 'active' || user.isBlocked) {
      throw new ForbiddenException(`Student account is ${user.isBlocked ? 'blocked' : user.status}`);
    }

    const isMatch = user.passwordHash ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!isMatch) throw new UnauthorizedException('Invalid credentials or password');

    let studentDoc = user.studentProfile;
    if (!studentDoc && user.role === 'ADMIN') {
      studentDoc = await this.prisma.student.findFirst({ where: { tenantId: user.tenantId } });
    }
    if (!studentDoc && user.role === 'STUDENT') {
      throw new NotFoundException('Student profile record missing');
    }
    const studentVertical = String(studentDoc?.vertical || 'PARLOUR').toUpperCase();
    if (dto.vertical && dto.vertical.toUpperCase() !== studentVertical) {
      throw new ForbiddenException(
        `This account belongs to ${studentVertical === 'SOFTWARE' ? 'RB Software Internship' : 'Golden Beauty Academy'}. Please switch student portal tab.`,
      );
    }

    const sessionId = crypto.randomUUID();
    const payload = {
      _id: user.id,
      sub: user.id,
      tenantId: user.tenantId,
      userType: 'STUDENT',
      role: user.role || 'STUDENT',
      email: user.email,
      studentId: studentDoc?.id || null,
      vertical: studentVertical,
    };

    const accessToken = this.signAccessToken(payload, sessionId);
    const refreshToken = this.signRefreshToken(payload, sessionId);

    if (studentDoc) {
      await this.prisma.studentSession.create({
        data: {
          tenantId: user.tenantId,
          studentId: studentDoc.id,
          userId: user.id,
          refreshTokenHash: this.hashToken(refreshToken),
          device: { userAgent: meta.userAgent || 'Web' },
          ipAddress: meta.ip || '',
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
    }

    return {
      accessToken,
      refreshToken,
      user: {
        _id: user.id,
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role || 'STUDENT',
        userType: 'STUDENT',
        vertical: studentVertical,
        studentId: studentDoc?.id || null,
        course: studentDoc?.course || '',
      },
      student: studentDoc ? { ...studentDoc, _id: studentDoc.id } : null,
      tenant: user.tenant ? { id: user.tenant.id, name: user.tenant.name, slug: user.tenant.slug } : null,
    };
  }

  async customerRegister(tenantId: string, dto: CustomerRegisterDto, meta: { ip?: string; userAgent?: string }) {
    const existing = await this.prisma.customer.findFirst({
      where: {
        tenantId,
        OR: [{ phone: dto.phone }, ...(dto.email ? [{ email: dto.email.toLowerCase() }] : [])],
      },
    });
    if (existing) {
      throw new ConflictException('Customer account with this phone or email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const customerNumber = `CUST-${Math.floor(1000 + Math.random() * 9000)}`;
    const customer = await this.prisma.customer.create({
      data: {
        tenantId,
        customerId: crypto.randomUUID(),
        customerNumber,
        name: dto.name,
        phone: dto.phone,
        email: dto.email ? dto.email.toLowerCase() : '',
        passwordHash,
        gender: dto.gender || 'female',
        preferredBranch: dto.preferredBranch || null,
        targetBusiness: (dto.targetBusiness || 'ALL').toUpperCase(),
        registrationMethod: dto.registrationMethod || 'SELF_FORM',
        status: 'ACTIVE',
      },
    });

    const sessionId = crypto.randomUUID();
    const payload = {
      sub: customer.id,
      _id: customer.id,
      customerId: customer.id,
      role: 'CUSTOMER',
      userType: 'CUSTOMER',
      tenantId,
      name: customer.name,
      email: customer.email,
    };
    const accessToken = this.signAccessToken(payload, sessionId);
    const refreshToken = this.signRefreshToken(payload, sessionId);

    await this.prisma.customerSession.create({
      data: {
        tenantId,
        customerId: customer.id,
        token: refreshToken,
        userAgent: meta.userAgent || '',
        ipAddress: meta.ip || '',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const { passwordHash: _ph, ...safeCustomer } = customer;
    return {
      user: {
        _id: customer.id,
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: 'CUSTOMER',
        userType: 'CUSTOMER',
        customerId: customer.id,
        tenantId: customer.tenantId,
      },
      customer: { ...safeCustomer, _id: customer.id },
      accessToken,
      refreshToken,
    };
  }

  async customerLogin(tenantId: string | null, dto: LoginDto, meta: { ip?: string; userAgent?: string }) {
    const loginId = (dto.identifier || dto.phone || dto.email || '').trim();
    if (!loginId || !dto.password) {
      throw new UnauthorizedException('Phone/Email and password are required');
    }

    const customer = await this.prisma.customer.findFirst({
      where: {
        ...(tenantId ? { tenantId } : {}),
        OR: [{ phone: loginId }, { email: loginId.toLowerCase() }],
      },
    });
    if (!customer) throw new UnauthorizedException('Invalid credentials');
    if (customer.isBlocked || ['BLOCKED', 'SUSPENDED', 'DELETED'].includes(customer.status.toUpperCase())) {
      throw new ForbiddenException('Account is suspended or blocked');
    }

    const valid = customer.passwordHash ? await bcrypt.compare(dto.password, customer.passwordHash) : false;
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    await this.prisma.customer.update({
      where: { id: customer.id },
      data: { lastLoginAt: new Date() },
    });

    const sessionId = crypto.randomUUID();
    const payload = {
      sub: customer.id,
      _id: customer.id,
      customerId: customer.id,
      role: 'CUSTOMER',
      userType: 'CUSTOMER',
      tenantId: customer.tenantId,
      name: customer.name,
      email: customer.email,
    };
    const accessToken = this.signAccessToken(payload, sessionId);
    const refreshToken = this.signRefreshToken(payload, sessionId);

    await this.prisma.customerSession.create({
      data: {
        tenantId: customer.tenantId,
        customerId: customer.id,
        token: refreshToken,
        userAgent: meta.userAgent || '',
        ipAddress: meta.ip || '',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const { passwordHash: _ph2, ...safeCustomer } = customer;
    return {
      user: {
        _id: customer.id,
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: 'CUSTOMER',
        userType: 'CUSTOMER',
        customerId: customer.id,
        tenantId: customer.tenantId,
      },
      customer: { ...safeCustomer, _id: customer.id },
      accessToken,
      refreshToken,
    };
  }

  async customerGoogleLogin(tenantId: string, dto: GoogleLoginDto, meta: { ip?: string; userAgent?: string }) {
    let email = dto.email?.toLowerCase().trim() || '';
    let name = dto.name || '';
    let picture = dto.picture || '';

    const token = dto.credential || dto.idToken;
    if (token && !email) {
      const decoded = this.jwtService.decode(token) as Record<string, unknown> | null;
      if (decoded?.email) {
        email = String(decoded.email).toLowerCase().trim();
        name = name || String(decoded.name || email.split('@')[0]);
        picture = picture || String(decoded.picture || '');
      }
    }

    if (!email) throw new UnauthorizedException('Google email payload required');

    let customer = await this.prisma.customer.findFirst({
      where: { tenantId, email },
    });

    if (!customer) {
      customer = await this.prisma.customer.create({
        data: {
          tenantId,
          customerId: crypto.randomUUID(),
          customerNumber: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
          name: name || email.split('@')[0],
          phone: `G-${Date.now().toString().slice(-8)}`,
          email,
          profilePhoto: picture,
          targetBusiness: (dto.targetBusiness || 'ALL').toUpperCase(),
          registrationMethod: 'GOOGLE_AUTH',
          status: 'ACTIVE',
        },
      });
    }

    const sessionId = crypto.randomUUID();
    const payload = {
      sub: customer.id,
      _id: customer.id,
      customerId: customer.id,
      role: 'CUSTOMER',
      userType: 'CUSTOMER',
      tenantId: customer.tenantId,
      name: customer.name,
      email: customer.email,
    };
    const accessToken = this.signAccessToken(payload, sessionId);
    const refreshToken = this.signRefreshToken(payload, sessionId);

    await this.prisma.customerSession.create({
      data: {
        tenantId: customer.tenantId,
        customerId: customer.id,
        token: refreshToken,
        userAgent: meta.userAgent || '',
        ipAddress: meta.ip || '',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const { passwordHash: _ph, ...safeCustomer } = customer;
    return {
      user: {
        _id: customer.id,
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: 'CUSTOMER',
        userType: 'CUSTOMER',
        customerId: customer.id,
        tenantId: customer.tenantId,
      },
      customer: { ...safeCustomer, _id: customer.id },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    if (!refreshToken) throw new UnauthorizedException('Refresh token required');
    let decoded: Record<string, unknown>;
    try {
      decoded = this.jwtService.verify(refreshToken, {
        secret: this.config.get<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const sessionId = String(decoded.sessionId || crypto.randomUUID());
    const newAccessToken = this.signAccessToken(
      {
        _id: decoded._id || decoded.sub,
        sub: decoded.sub || decoded._id,
        role: decoded.role,
        userType: decoded.userType,
        targetBusiness: decoded.targetBusiness,
        tenantId: decoded.tenantId,
        branchId: decoded.branchId,
        staffId: decoded.staffId,
        studentId: decoded.studentId,
        customerId: decoded.customerId,
        permissions: decoded.permissions || [],
      },
      sessionId,
    );
    const newRefreshToken = this.signRefreshToken(decoded, sessionId);

    if (decoded.sessionId) {
      await this.prisma.session.updateMany({
        where: { sessionId: String(decoded.sessionId), revokedAt: null },
        data: {
          refreshTokenHash: this.hashToken(newRefreshToken),
          lastUsedAt: new Date(),
        },
      });
    }

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async revokeSession(sessionId?: string) {
    if (sessionId) {
      await this.prisma.session.updateMany({
        where: { sessionId },
        data: { revokedAt: new Date(), revokedReason: 'USER_LOGOUT' },
      });
    }
    return { loggedOut: true };
  }

  async getMe(user: Record<string, unknown>) {
    const id = String(user.sub || user._id || '');
    const role = String(user.role || '').toUpperCase();

    if (role === 'SUPERADMIN') {
      const admin = await this.prisma.superAdmin.findUnique({ where: { id } });
      if (!admin) throw new NotFoundException('SuperAdmin not found');
      const { passwordHash: _ph, ...safe } = admin;
      return { user: safe };
    }

    if (role === 'CUSTOMER') {
      const cust = await this.prisma.customer.findUnique({ where: { id } });
      if (!cust) throw new NotFoundException('Customer not found');
      const { passwordHash: _ph, ...safe } = cust;
      return { customer: { ...safe, _id: safe.id }, user: { ...safe, _id: safe.id } };
    }

    const tUser = await this.prisma.tenantUser.findUnique({
      where: { id },
      include: { tenant: true, staffProfile: true, studentProfile: true, customRole: true },
    });
    if (!tUser) throw new NotFoundException('User not found');
    const { passwordHash: _ph, ...safeUser } = tUser;
    return {
      user: { ...safeUser, _id: tUser.id },
      staff: tUser.staffProfile ? { ...tUser.staffProfile, _id: tUser.staffProfile.id } : null,
      student: tUser.studentProfile ? { ...tUser.studentProfile, _id: tUser.studentProfile.id } : null,
      tenant: tUser.tenant,
    };
  }
}

