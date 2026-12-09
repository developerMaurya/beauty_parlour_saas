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
          dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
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
          dateOfBirth: body.dateOfBirth ? String(body.dateOfBirth).slice(0, 10) : null,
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
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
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

  private computeBirthdayOffset(dobVal: Date | string | null | undefined, refDate: Date) {
    if (!dobVal) return null;
    const dob = new Date(dobVal);
    if (Number.isNaN(dob.getTime())) return null;
    const month = dob.getUTCMonth();
    const day = dob.getUTCDate();
    const todayUtc = new Date(Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), refDate.getUTCDate()));
    let next = new Date(Date.UTC(refDate.getUTCFullYear(), month, day));
    if (next < todayUtc) {
      next = new Date(Date.UTC(refDate.getUTCFullYear() + 1, month, day));
    }
    const daysUntil = Math.round((next.getTime() - todayUtc.getTime()) / 86400000);
    return {
      dobIso: dob.toISOString().slice(0, 10),
      daysUntil,
      isToday: daysUntil === 0,
    };
  }

  async getMasterAnalytics(
    tenantId: string,
    opts: { vertical?: string; period?: string; date?: string },
  ) {
    const targetDate = (opts.date && /^\d{4}-\d{2}-\d{2}$/.test(opts.date)
      ? opts.date
      : new Date().toISOString().split('T')[0]);
    const refDate = new Date(`${targetDate}T12:00:00.000Z`);
    const period = (opts.period || 'today').toLowerCase();
    const verticalFilter = String(opts.vertical || 'ALL').toUpperCase();

    let periodStart: Date | undefined;
    let periodEnd: Date | undefined;
    if (period === 'today') {
      periodStart = new Date(`${targetDate}T00:00:00.000Z`);
      periodEnd = new Date(`${targetDate}T23:59:59.999Z`);
    } else if (period === 'week') {
      periodStart = new Date(refDate.getTime() - 6 * 86400000);
      periodStart.setUTCHours(0, 0, 0, 0);
      periodEnd = new Date(`${targetDate}T23:59:59.999Z`);
    } else if (period === 'month') {
      periodStart = new Date(Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), 1));
      periodEnd = new Date(`${targetDate}T23:59:59.999Z`);
    }
    const dateRange = periodStart && periodEnd ? { gte: periodStart, lte: periodEnd } : undefined;
    const todayRange = {
      gte: new Date(`${targetDate}T00:00:00.000Z`),
      lte: new Date(`${targetDate}T23:59:59.999Z`),
    };

    const [
      staffRows,
      studentRows,
      customerRows,
      attendanceRows,
      appointmentsToday,
      staffLeaves,
      studentLeaves,
      inquiries,
      swInquiries,
      billsAll,
      billsToday,
      stuPayAll,
      stuPayToday,
      eventsAll,
      eventsToday,
      elecAll,
      elecToday,
      plotsAll,
      carAll,
      rentAll,
      bijliAll,
      swAll,
      photoAll,
      constAll,
      wishedNotes,
    ] = await Promise.all([
      this.prisma.staff.findMany({
        where: { tenantId, status: 'active' },
        select: { id: true, name: true, phone: true, email: true, dateOfBirth: true, designation: true, department: true, businessVertical: true, photo: true },
      }),
      this.prisma.student.findMany({
        where: { tenantId },
        select: { id: true, name: true, phone: true, email: true, dateOfBirth: true, course: true, vertical: true, photo: true, status: true },
      }),
      this.prisma.customer.findMany({
        where: { tenantId },
        select: { id: true, name: true, phone: true, email: true, dateOfBirth: true, profilePhoto: true, businessVertical: true, totalSpend: true, createdAt: true },
      }),
      this.prisma.attendance.findMany({
        where: { tenantId, ...(period === 'today' ? { date: targetDate } : {}) },
        include: { staff: { select: { id: true, name: true, designation: true, businessVertical: true } } },
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        take: 60,
      }),
      this.prisma.appointment.findMany({
        where: { tenantId, ...(period === 'today' ? { date: targetDate } : {}) },
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          staff: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 40,
      }),
      this.prisma.leave.findMany({
        where: { tenantId },
        include: { staff: { select: { id: true, name: true, designation: true, businessVertical: true } } },
        orderBy: { createdAt: 'desc' },
        take: 40,
      }),
      this.prisma.studentLeave.findMany({
        where: { tenantId },
        include: { student: { select: { id: true, name: true, course: true, vertical: true } } },
        orderBy: { createdAt: 'desc' },
        take: 40,
      }),
      this.prisma.inquiry.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 50 }),
      this.prisma.softwareInquiry.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 30 }),
      this.prisma.bill.findMany({
        where: { tenantId, ...(dateRange ? { createdAt: dateRange } : {}) },
        select: { id: true, billNumber: true, customerName: true, customerPhone: true, paidAmount: true, grandTotal: true, paymentStatus: true, billType: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.bill.aggregate({ where: { tenantId, createdAt: todayRange }, _sum: { paidAmount: true } }),
      this.prisma.studentPayment.aggregate({ where: { tenantId, ...(dateRange ? { paymentDate: dateRange } : {}) }, _sum: { finalAmount: true }, _count: { id: true } }),
      this.prisma.studentPayment.aggregate({ where: { tenantId, paymentDate: todayRange }, _sum: { finalAmount: true } }),
      this.prisma.eventBooking.aggregate({ where: { tenantId, ...(dateRange ? { createdAt: dateRange } : {}) }, _sum: { totalAmount: true, advancePaid: true }, _count: { id: true } }),
      this.prisma.eventBooking.aggregate({ where: { tenantId, createdAt: todayRange }, _sum: { advancePaid: true } }),
      this.prisma.electronicsOrder.findMany({
        where: { tenantId, orderStatus: { not: 'CANCELLED' }, ...(dateRange ? { createdAt: dateRange } : {}) },
        select: { id: true, orderNumber: true, customerName: true, customerPhone: true, grandTotal: true, paidAmount: true, orderStatus: true, createdAt: true },
      }),
      this.prisma.electronicsOrder.aggregate({ where: { tenantId, orderStatus: { not: 'CANCELLED' }, createdAt: todayRange }, _sum: { paidAmount: true } }),
      this.prisma.plotBooking.aggregate({ where: { tenantId, ...(dateRange ? { createdAt: dateRange } : {}) }, _sum: { totalPrice: true, tokenPaid: true }, _count: { id: true } }),
      this.prisma.vehicleBooking.aggregate({ where: { tenantId, ...(dateRange ? { createdAt: dateRange } : {}) }, _sum: { totalAmount: true, advancePaid: true }, _count: { id: true } }),
      this.prisma.rentalLease.aggregate({ where: { tenantId, status: 'ACTIVE' }, _sum: { monthlyRent: true }, _count: { id: true } }),
      this.prisma.electricityBill.aggregate({ where: { tenantId, ...(dateRange ? { createdAt: dateRange } : {}) }, _sum: { totalAmount: true }, _count: { id: true } }),
      this.prisma.softwareProject.aggregate({ where: { tenantId, ...(dateRange ? { createdAt: dateRange } : {}) }, _sum: { price: true, amcFee: true }, _count: { id: true } }),
      this.prisma.photographyBooking.aggregate({ where: { tenantId, ...(dateRange ? { createdAt: dateRange } : {}) }, _sum: { totalAmount: true, advancePaid: true }, _count: { id: true } }),
      this.prisma.constructionProject.aggregate({ where: { tenantId, ...(dateRange ? { createdAt: dateRange } : {}) }, _sum: { quotedAmount: true, paidAmount: true }, _count: { id: true } }),
      this.prisma.staffNotification.findMany({
        where: { tenantId, type: 'birthday_wish', createdAt: todayRange },
        select: { metadata: true },
      }),
    ]);

    const wishedSet = new Set(
      wishedNotes
        .map((n) => (n.metadata as any)?.personKey)
        .filter(Boolean)
        .map(String),
    );

    const revenueByVerticalRaw = [
      {
        vertical: 'PARLOUR',
        label: 'Golden Beauty Parlour & Academy',
        color: '#E11D48',
        collected: billsAll.reduce((s, b) => s + Number(b.paidAmount || 0), 0) + Number(stuPayAll._sum.finalAmount || 0),
        billed: billsAll.reduce((s, b) => s + Number(b.grandTotal || 0), 0) + Number(stuPayAll._sum.finalAmount || 0),
        count: billsAll.length + (stuPayAll._count.id || 0),
      },
      {
        vertical: 'EVENT',
        label: 'Jay Gurudev Events & Stage',
        color: '#7C3AED',
        collected: Number(eventsAll._sum.advancePaid || 0),
        billed: Number(eventsAll._sum.totalAmount || 0),
        count: eventsAll._count.id || 0,
      },
      {
        vertical: 'ELECTRONICS',
        label: 'Electronics & Solar Shop',
        color: '#0284C7',
        collected: elecAll.reduce((s, o) => s + Number(o.paidAmount || 0), 0),
        billed: elecAll.reduce((s, o) => s + Number(o.grandTotal || 0), 0),
        count: elecAll.length,
      },
      {
        vertical: 'PLOTTING',
        label: 'Plotting & Townships',
        color: '#D97706',
        collected: Number(plotsAll._sum.tokenPaid || 0),
        billed: Number(plotsAll._sum.totalPrice || 0),
        count: plotsAll._count.id || 0,
      },
      {
        vertical: 'CAR_BOOKING',
        label: 'Car Booking & Fleet',
        color: '#059669',
        collected: Number(carAll._sum.advancePaid || 0),
        billed: Number(carAll._sum.totalAmount || 0),
        count: carAll._count.id || 0,
      },
      {
        vertical: 'RENT',
        label: 'Office Rent & Bijli',
        color: '#0F766E',
        collected: Number(rentAll._sum.monthlyRent || 0),
        billed: Number(rentAll._sum.monthlyRent || 0) + Number(bijliAll._sum.totalAmount || 0),
        count: (rentAll._count.id || 0) + (bijliAll._count.id || 0),
      },
      {
        vertical: 'SOFTWARE',
        label: 'RB Software & Tech Institute',
        color: '#4F46E5',
        collected: Number(swAll._sum.price || 0),
        billed: Number(swAll._sum.price || 0) + Number(swAll._sum.amcFee || 0),
        count: swAll._count.id || 0,
      },
      {
        vertical: 'VIDEOGRAPHY',
        label: 'Photo & Videography',
        color: '#DB2777',
        collected: Number(photoAll._sum.advancePaid || 0),
        billed: Number(photoAll._sum.totalAmount || 0),
        count: photoAll._count.id || 0,
      },
      {
        vertical: 'CONSTRUCTION',
        label: 'Building Construction',
        color: '#B45309',
        collected: Number(constAll._sum.paidAmount || 0),
        billed: Number(constAll._sum.quotedAmount || 0),
        count: constAll._count.id || 0,
      },
    ];

    const revenueByVertical =
      verticalFilter === 'ALL'
        ? revenueByVerticalRaw
        : revenueByVerticalRaw.filter((r) => r.vertical === verticalFilter);

    const periodCollected = revenueByVertical.reduce((s, r) => s + r.collected, 0);
    const periodBilled = revenueByVertical.reduce((s, r) => s + r.billed, 0);
    const todayRevenue =
      Number(billsToday._sum.paidAmount || 0) +
      Number(stuPayToday._sum.finalAmount || 0) +
      Number(eventsToday._sum.advancePaid || 0) +
      Number(elecToday._sum.paidAmount || 0);

    const birthdays = [
      ...staffRows.map((st) => {
        const meta = this.computeBirthdayOffset(st.dateOfBirth, refDate);
        return meta
          ? {
              id: st.id,
              personKey: `STAFF:${st.id}`,
              role: 'STAFF' as const,
              name: st.name,
              phone: st.phone,
              email: st.email,
              photo: st.photo || '/images/avatars/staff-stylist.jpg',
              subtitle: `${st.designation || 'Team Member'} • ${st.businessVertical || 'BEAUTY'}`,
              vertical: st.businessVertical || 'BEAUTY',
              wishedToday: wishedSet.has(`STAFF:${st.id}`),
              ...meta,
            }
          : null;
      }),
      ...studentRows.map((stu) => {
        const meta = this.computeBirthdayOffset(stu.dateOfBirth, refDate);
        return meta
          ? {
              id: stu.id,
              personKey: `STUDENT:${stu.id}`,
              role: 'STUDENT' as const,
              name: stu.name,
              phone: stu.phone,
              email: stu.email,
              photo: stu.photo || '/images/avatars/student-scholar.jpg',
              subtitle: `${stu.course || 'Academy Scholar'} • ${stu.vertical || 'PARLOUR'}`,
              vertical: stu.vertical || 'PARLOUR',
              wishedToday: wishedSet.has(`STUDENT:${stu.id}`),
              ...meta,
            }
          : null;
      }),
      ...customerRows.map((c) => {
        const meta = this.computeBirthdayOffset(c.dateOfBirth, refDate);
        return meta
          ? {
              id: c.id,
              personKey: `CUSTOMER:${c.id}`,
              role: 'CUSTOMER' as const,
              name: c.name,
              phone: c.phone,
              email: c.email,
              photo: c.profilePhoto || '/images/avatars/customer-vip.jpg',
              subtitle: `VIP Customer • ${c.businessVertical || 'BEAUTY'}`,
              vertical: c.businessVertical || 'BEAUTY',
              wishedToday: wishedSet.has(`CUSTOMER:${c.id}`),
              ...meta,
            }
          : null;
      }),
    ]
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => a.daysUntil - b.daysUntil);

    const attendanceFeed = [
      ...attendanceRows.map((a) => ({
        id: a.id,
        kind: 'STAFF' as const,
        name: a.staff?.name || 'Employee',
        sub: a.staff?.designation || a.staff?.businessVertical || 'STAFF',
        vertical: a.staff?.businessVertical || 'BEAUTY',
        date: a.date,
        checkIn: a.checkIn ? a.checkIn.toISOString() : null,
        checkOut: a.checkOut ? a.checkOut.toISOString() : null,
        status: a.checkOut ? 'CHECKED_OUT' : a.checkIn ? 'CHECKED_IN' : String(a.status || 'present').toUpperCase(),
      })),
      ...appointmentsToday.map((ap) => ({
        id: ap.id,
        kind: 'CUSTOMER' as const,
        name: ap.customer?.name || 'Salon Guest',
        sub: `${ap.tokenDisplay || ap.appointmentNumber} • ${ap.staff?.name || 'Stylist'}`,
        vertical: 'PARLOUR',
        date: ap.date,
        checkIn: ap.actualStartTime ? ap.actualStartTime.toISOString() : null,
        checkOut: ap.actualEndTime ? ap.actualEndTime.toISOString() : null,
        status: String(ap.queueStatus || ap.status || 'CONFIRMED').toUpperCase(),
      })),
    ];

    const leavesFeed = [
      ...staffLeaves.map((l) => ({
        id: l.id,
        kind: 'STAFF' as const,
        name: l.staff?.name || 'Staff Member',
        sub: l.staff?.designation || l.staff?.businessVertical || 'Employee',
        leaveType: l.leaveType,
        fromDate: l.fromDate.toISOString().slice(0, 10),
        toDate: l.toDate.toISOString().slice(0, 10),
        reason: l.reason,
        status: String(l.status || 'pending').toLowerCase(),
      })),
      ...studentLeaves.map((l) => ({
        id: l.id,
        kind: 'STUDENT' as const,
        name: l.student?.name || 'Student',
        sub: `${l.student?.course || 'Academy'} (${l.student?.vertical || 'PARLOUR'})`,
        leaveType: l.leaveType,
        fromDate: l.fromDate.toISOString().slice(0, 10),
        toDate: l.toDate.toISOString().slice(0, 10),
        reason: l.reason,
        status: String(l.status || 'pending').toLowerCase(),
      })),
    ];

    const todayCustomersMap = new Map<string, any>();
    for (const ap of appointmentsToday) {
      const key = ap.customer?.phone || ap.customer?.id || ap.id;
      todayCustomersMap.set(`AP:${key}`, {
        id: ap.id,
        name: ap.customer?.name || 'Walk-in Client',
        phone: ap.customer?.phone || '',
        vertical: 'PARLOUR',
        service: `${ap.tokenDisplay || ap.appointmentNumber} • ${ap.scheduledStartTime || ''}`,
        amount: Number(ap.totalAmount || 0),
        status: ap.queueStatus || ap.status,
        date: ap.date,
      });
    }
    for (const b of billsAll) {
      todayCustomersMap.set(`BL:${b.id}`, {
        id: b.id,
        name: b.customerName || 'Client',
        phone: b.customerPhone || '',
        vertical: 'PARLOUR',
        service: `Bill ${b.billNumber} (${b.billType})`,
        amount: Number(b.paidAmount || b.grandTotal || 0),
        status: b.paymentStatus,
        date: b.createdAt.toISOString().slice(0, 10),
      });
    }
    for (const o of elecAll) {
      todayCustomersMap.set(`EL:${o.id}`, {
        id: o.id,
        name: o.customerName,
        phone: o.customerPhone,
        vertical: 'ELECTRONICS',
        service: `Order ${o.orderNumber}`,
        amount: Number(o.paidAmount || o.grandTotal || 0),
        status: o.orderStatus,
        date: o.createdAt.toISOString().slice(0, 10),
      });
    }

    const todayCustomers = Array.from(todayCustomersMap.values()).filter(
      (c) => verticalFilter === 'ALL' || c.vertical === verticalFilter,
    );

    const inquiriesFeed = [
      ...inquiries.map((iq) => ({
        id: iq.id,
        kind: 'INQUIRY' as const,
        code: iq.inquiryNumber || 'INQ',
        name: iq.customerName,
        phone: iq.customerPhone,
        vertical: String(iq.serviceType || 'parlour').toUpperCase(),
        subject: iq.serviceName,
        notes: iq.notes,
        status: String(iq.status || 'new').toUpperCase(),
        date: iq.createdAt.toISOString().slice(0, 10),
      })),
      ...swInquiries.map((sq) => ({
        id: sq.id,
        kind: 'SOFTWARE' as const,
        code: sq.inquiryCode,
        name: sq.clientName,
        phone: sq.phone,
        vertical: 'SOFTWARE',
        subject: sq.projectType || 'Software Build',
        notes: sq.details,
        status: String(sq.status || 'NEW').toUpperCase(),
        date: sq.createdAt.toISOString().slice(0, 10),
      })),
    ].filter((iq) => verticalFilter === 'ALL' || iq.vertical === verticalFilter);

    return {
      filter: { vertical: verticalFilter, period, date: targetDate },
      summary: {
        staffCount: staffRows.length,
        checkedInToday: attendanceRows.filter((a) => a.checkIn && !a.checkOut).length,
        checkedOutToday: attendanceRows.filter((a) => Boolean(a.checkOut)).length,
        studentsCount: studentRows.length,
        customersCount: customerRows.length,
        todayCustomersCount: todayCustomers.length,
        todayRevenue,
        periodCollected,
        periodBilled,
        totalTransactions: revenueByVertical.reduce((s, r) => s + Number(r.count || 0), 0),
        pendingLeavesCount: leavesFeed.filter((l) => l.status === 'pending').length,
        pendingInquiriesCount: inquiriesFeed.filter((i) => ['NEW', 'PENDING'].includes(i.status)).length,
        birthdaysTodayCount: birthdays.filter((b) => b.isToday).length,
      },
      revenueByVertical,
      birthdays,
      attendanceFeed,
      leavesFeed,
      todayCustomers,
      inquiriesFeed,
    };
  }

  async wishBirthday(tenantId: string, body: Record<string, any>) {
    const role = String(body.role || 'STAFF').toUpperCase();
    const id = String(body.id || '').trim();
    const name = String(body.name || 'Friend').trim();
    const phone = String(body.phone || '').replace(/[^0-9]/g, '');
    const customMsg =
      String(body.message || '').trim() ||
      `Warm Birthday Wishes to ${name} from Kashi Service Ecosystem & Golden Beauty Parlour! Wishing you joy, health & success ahead.`;

    await this.prisma.staffNotification.create({
      data: {
        tenantId,
        staffId: role === 'STAFF' && id ? id : null,
        userType: role,
        title: `Birthday Wish Sent to ${name}`,
        message: customMsg,
        type: 'birthday_wish',
        metadata: { personKey: `${role}:${id}`, role, name, phone },
      },
    });

    if (role === 'CUSTOMER' && id) {
      await this.prisma.customerNote
        .create({
          data: {
            tenantId,
            customerId: id,
            note: `[Birthday Wish] ${customMsg}`,
            createdBy: 'Admin',
          },
        })
        .catch(() => undefined);
    }

    const whatsappPhone = phone.length === 10 ? `91${phone}` : phone;
    const whatsappUrl = whatsappPhone
      ? `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(customMsg)}`
      : null;

    return {
      success: true,
      message: `Birthday wish recorded for ${name}!`,
      whatsappUrl,
    };
  }
}

