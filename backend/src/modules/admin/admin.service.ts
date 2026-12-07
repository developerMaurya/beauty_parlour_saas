import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { AppCacheService } from '../../common/cache/cache.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: AppCacheService,
    private readonly realtime: RealtimeGateway,
  ) {}

  async getDashboardOverview(tenantId: string) {
    const cacheKey = `admin:dashboard:${tenantId}`;
    const cached = await this.cache.get<Record<string, unknown>>(cacheKey);
    if (cached) return cached;

    const today = new Date().toISOString().split('T')[0];
    const branchesCount = await this.prisma.branch.count({ where: { tenantId, status: 'active' } });
    const staffCount = await this.prisma.staff.count({ where: { tenantId, status: 'active' } });
    const studentsCount = await this.prisma.student.count({ where: { tenantId } });
    const customersCount = await this.prisma.customer.count({ where: { tenantId } });
    const servicesCount = await this.prisma.service.count({ where: { tenantId, status: 'active' } });
    const appointmentsToday = await this.prisma.appointment.count({ where: { tenantId, date: today } });
    const billsAgg = await this.prisma.bill.aggregate({
      where: { tenantId, paymentStatus: { in: ['paid', 'partially_paid'] } },
      _sum: { paidAmount: true, grandTotal: true },
      _count: true,
    });
    const lowStockProducts = await this.prisma.product.findMany({
      where: { tenantId, stockQuantity: { lte: 10 } },
      take: 10,
    });
    const recentAppointments = await this.prisma.appointment.findMany({
      where: { tenantId },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        staff: { select: { id: true, name: true, designation: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    const recentInquiries = await this.prisma.inquiry.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 8,
    });

    const result = {
      stats: {
        branchesCount,
        staffCount,
        studentsCount,
        customersCount,
        servicesCount,
        appointmentsToday,
        totalRevenue: Number(billsAgg._sum.paidAmount || 0),
        billsCount: billsAgg._count,
      },
      lowStockProducts,
      recentAppointments: recentAppointments.map((a) => ({ ...a, _id: a.id })),
      recentInquiries: recentInquiries.map((i) => ({ ...i, _id: i.id })),
    };

    await this.cache.set(cacheKey, result, 30);
    return result;
  }

  async createStaffMember(tenantId: string, body: Record<string, any>) {
    const branch = body.branchId
      ? await this.prisma.branch.findUnique({ where: { id: body.branchId } })
      : await this.prisma.branch.findFirst({ where: { tenantId, isDefault: true } }) ||
        await this.prisma.branch.findFirst({ where: { tenantId } });
    if (!branch) throw new NotFoundException('Default branch not found');

    const passwordHash = await bcrypt.hash(body.password || 'Staff@123', 10);
    const email = (body.email || `staff.${Date.now()}@kashi.local`).toLowerCase().trim();
    const vertical = (body.businessVertical || body.targetBusiness || 'BEAUTY').toUpperCase();

    return this.prisma.$transaction(async (tx) => {
      let user = await tx.tenantUser.findFirst({ where: { tenantId, email } });
      if (!user) {
        const baseUsername = (body.username || email.split('@')[0]).replace(/[^a-z0-9._-]/gi, '');
        const existingUsername = await tx.tenantUser.findFirst({ where: { tenantId, username: baseUsername } });
        user = await tx.tenantUser.create({
          data: {
            tenantId,
            name: body.name,
            email,
            phone: body.phone || '',
            username: existingUsername ? `${baseUsername}.${Date.now().toString().slice(-4)}` : baseUsername,
            passwordHash,
            role: 'STAFF',
            userType: 'STAFF',
            targetBusiness: vertical,
            branchId: branch.id,
            status: 'active',
          },
        });
      }

      const staff = await tx.staff.create({
        data: {
          tenantId,
          userId: user.id,
          branchId: branch.id,
          name: body.name,
          phone: body.phone || '',
          email,
          designation: body.designation || 'Specialist',
          department: body.department || 'Operations',
          gender: body.gender || 'female',
          salary: Number(body.salary || 0),
          commissionRate: Number(body.commissionRate || 0),
          photo: body.photo || '',
          employeeId: body.employeeId || `EMP-${Date.now().toString().slice(-4)}`,
          businessVertical: vertical,
          verticalRole: body.verticalRole || 'STAFF',
          status: 'active',
        },
      });

      return { ...staff, _id: staff.id };
    });
  }

  async createTenantUser(tenantId: string, body: Record<string, any>) {
    const roleUpper = String(body.role || 'STAFF').toUpperCase();
    if (roleUpper === 'STAFF') {
      return this.createStaffMember(tenantId, body);
    }
    if (roleUpper === 'STUDENT') {
      return this.createStudentRecord(tenantId, {
        ...body,
        vertical: body.targetBusiness || body.businessVertical || 'PARLOUR',
      });
    }

    const branch = body.branchId
      ? await this.prisma.branch.findUnique({ where: { id: body.branchId } })
      : (await this.prisma.branch.findFirst({ where: { tenantId, isDefault: true } })) ||
        (await this.prisma.branch.findFirst({ where: { tenantId } }));

    const email = (body.email || `admin.${Date.now()}@kashi.local`).toLowerCase().trim();
    const passwordHash = await bcrypt.hash(body.password || 'Admin@123', 10);
    const targetBusiness = (body.targetBusiness || body.businessVertical || 'ALL').toUpperCase();

    const baseUsername = (body.username || email.split('@')[0]).replace(/[^a-z0-9._-]/gi, '') || 'user';
    const existingUsername = await this.prisma.tenantUser.findFirst({ where: { tenantId, username: baseUsername } });

    const created = await this.prisma.tenantUser.create({
      data: {
        tenantId,
        name: body.name || 'Portal Admin',
        email,
        phone: body.phone || '',
        username: existingUsername ? `${baseUsername}.${Date.now().toString().slice(-4)}` : baseUsername,
        passwordHash,
        role: roleUpper === 'ADMIN' ? 'TENANT_ADMIN' : roleUpper,
        userType: 'ADMIN',
        targetBusiness,
        permissions: Array.isArray(body.permissions) ? body.permissions : ['*'],
        branchId: branch?.id || null,
        status: 'active',
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        username: true,
        role: true,
        userType: true,
        targetBusiness: true,
        status: true,
        createdAt: true,
      },
    });
    return { ...created, _id: created.id };
  }

  async updateTenantUser(id: string, body: Record<string, any>) {
    const data: Record<string, any> = {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.phone !== undefined ? { phone: body.phone } : {}),
      ...(body.email !== undefined ? { email: String(body.email).toLowerCase().trim() } : {}),
      ...(body.role !== undefined
        ? {
            role: String(body.role).toUpperCase(),
            userType: ['ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER', 'BRANCH_MANAGER'].includes(String(body.role).toUpperCase())
              ? 'ADMIN'
              : String(body.role).toUpperCase() === 'STUDENT'
                ? 'STUDENT'
                : 'STAFF',
          }
        : {}),
      ...(body.targetBusiness !== undefined ? { targetBusiness: String(body.targetBusiness).toUpperCase() } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
    };
    if (body.password && String(body.password).trim().length >= 4) {
      data.passwordHash = await bcrypt.hash(String(body.password).trim(), 10);
    }

    const updated = await this.prisma.tenantUser.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        username: true,
        role: true,
        userType: true,
        targetBusiness: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
    return { ...updated, _id: updated.id };
  }

  async createStudentRecord(tenantId: string, body: Record<string, any>) {
    const email = (body.email || `student.${Date.now()}@academy.local`).toLowerCase().trim();
    const passwordHash = await bcrypt.hash(body.password || 'Student@123', 10);

    return this.prisma.$transaction(async (tx) => {
      let user = await tx.tenantUser.findFirst({ where: { tenantId, email } });
      if (!user) {
        user = await tx.tenantUser.create({
          data: {
            tenantId,
            name: body.name,
            email,
            phone: body.phone || '',
            username: email.split('@')[0],
            passwordHash,
            role: 'STUDENT',
            userType: 'STUDENT',
            targetBusiness: (body.vertical || 'PARLOUR').toUpperCase(),
            branchId: body.branchId || null,
          },
        });
      }

      const student = await tx.student.create({
        data: {
          tenantId,
          userId: user.id,
          branchId: body.branchId || null,
          studentId: body.studentId || `STU-${Date.now().toString().slice(-5)}`,
          admissionNumber: body.admissionNumber || `ADM-${Date.now().toString().slice(-4)}`,
          name: body.name,
          phone: body.phone || '',
          email,
          gender: body.gender || 'female',
          course: body.course || '',
          batch: body.batch || 'Morning Batch',
          planId: body.planId || null,
          planName: body.planName || '',
          totalAmount: Number(body.totalAmount || body.tuitionFee || 0),
          paidAmount: Number(body.paidAmount || body.paidFee || 0),
          vertical: (body.vertical || 'PARLOUR').toUpperCase(),
          college: body.college || '',
          degree: body.degree || '',
          projectAssigned: body.projectAssigned || '',
          status: body.status || 'active',
          notes: body.notes || '',
        },
      });

      return { ...student, _id: student.id };
    });
  }

  async createBillWithItems(tenantId: string, body: Record<string, any>) {
    const branch = body.branchId
      ? await this.prisma.branch.findUnique({ where: { id: body.branchId } })
      : await this.prisma.branch.findFirst({ where: { tenantId, isDefault: true } }) ||
        await this.prisma.branch.findFirst({ where: { tenantId } });
    if (!branch) throw new NotFoundException('Branch not found');

    const items = Array.isArray(body.items) ? body.items : [];
    const subtotal = Number(body.subtotal ?? items.reduce((s, i) => s + Number(i.totalPrice || i.unitPrice || 0), 0));
    const discountTotal = Number(body.discountTotal || 0);
    const taxTotal = Number(body.taxTotal || 0);
    const grandTotal = Number(body.grandTotal ?? Math.max(0, subtotal - discountTotal + taxTotal));
    const paidAmount = Number(body.paidAmount ?? grandTotal);

    return this.prisma.$transaction(async (tx) => {
      const bill = await tx.bill.create({
        data: {
          tenantId,
          billNumber: body.billNumber || `INV-${Date.now().toString().slice(-6)}`,
          billType: body.billType || 'SERVICE',
          branchId: branch.id,
          customerId: body.customerId || null,
          studentId: body.studentId || null,
          staffId: body.staffId || null,
          customerName: body.customerName || 'Walk-in Client',
          customerPhone: body.customerPhone || '',
          billedByName: body.billedByName || 'Admin Cashier',
          appointmentId: body.appointmentId || null,
          subtotal,
          discountTotal,
          taxTotal,
          grandTotal,
          paidAmount,
          balanceAmount: Math.max(0, grandTotal - paidAmount),
          paymentStatus: paidAmount >= grandTotal ? 'paid' : paidAmount > 0 ? 'partially_paid' : 'unpaid',
          paymentMethod: body.paymentMethod || 'Cash',
          notes: body.notes || '',
          items: {
            create: items.map((i: any) => ({
              itemType: i.itemType || 'service',
              itemId: i.itemId || null,
              name: i.name || 'Item',
              quantity: Number(i.quantity || 1),
              unitPrice: Number(i.unitPrice || i.price || 0),
              discountAmount: Number(i.discountAmount || 0),
              taxAmount: Number(i.taxAmount || 0),
              totalPrice: Number(i.totalPrice || i.unitPrice || i.price || 0),
              staffId: i.staffId || null,
            })),
          },
        },
        include: { items: true },
      });

      // Deduct stock if retail products are billed
      for (const item of items) {
        if (item.itemType === 'product' && item.itemId) {
          const qty = Number(item.quantity || 1);
          const prod = await tx.product.findUnique({ where: { id: item.itemId } });
          if (prod) {
            const nextStock = Math.max(0, prod.stockQuantity - qty);
            await tx.product.update({ where: { id: prod.id }, data: { stockQuantity: nextStock } });
            await tx.inventoryTransaction.create({
              data: {
                tenantId,
                productId: prod.id,
                branchId: branch.id,
                type: 'STOCK_OUT',
                quantity: qty,
                previousStock: prod.stockQuantity,
                currentStock: nextStock,
                reason: `POS Bill ${bill.billNumber}`,
              },
            });
          }
        }
      }

      if (paidAmount > 0) {
        await tx.payment.create({
          data: {
            tenantId,
            billId: bill.id,
            branchId: branch.id,
            customerId: body.customerId || null,
            appointmentId: body.appointmentId || null,
            amount: paidAmount,
            totalAmount: grandTotal,
            paymentType: body.billType || 'POS_PAYMENT',
            paymentMethod: body.paymentMethod || 'Cash',
            invoiceNumber: bill.billNumber,
            status: 'success',
          },
        });
      }

      await this.cache.del(`admin:dashboard:${tenantId}`);
      return { ...bill, _id: bill.id };
    });
  }

  async transitionAppointment(tenantId: string, appointmentId: string, status: string, queueStatus?: string) {
    const appt = await this.prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        status,
        ...(queueStatus ? { queueStatus } : {}),
        ...(status === 'working' ? { actualStartTime: new Date() } : {}),
        ...(status === 'completed' ? { actualEndTime: new Date() } : {}),
      },
      include: { customer: true, staff: true },
    });
    await this.prisma.appointmentStatusHistory.create({
      data: {
        tenantId,
        appointmentId: appt.id,
        status,
        toStatus: status,
      },
    });
    this.realtime.emitQueueUpdate(tenantId, { action: 'STATUS_CHANGED', appointment: appt });
    await this.cache.del(`admin:dashboard:${tenantId}`);
    return { ...appt, _id: appt.id };
  }

  async createCustomerQuick(tenantId: string, body: Record<string, any>) {
    const customer = await this.prisma.customer.create({
      data: {
        tenantId,
        customerId: crypto.randomUUID(),
        customerNumber: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
        name: body.name,
        phone: body.phone || '',
        email: (body.email || '').toLowerCase(),
        gender: body.gender || 'female',
        city: body.city || '',
        address: body.address || {},
        businessVertical: (body.businessVertical || 'BEAUTY').toUpperCase(),
        targetBusiness: (body.targetBusiness || 'ALL').toUpperCase(),
        registrationMethod: 'ADMIN_ENTRY',
        notes: body.notes || '',
      },
    });
    return { ...customer, _id: customer.id };
  }
}

