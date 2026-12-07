import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function ensureFirst<T>(
  findFn: () => Promise<T | null>,
  createFn: () => Promise<T>,
): Promise<T> {
  const existing = await findFn();
  if (existing) return existing;
  return createFn();
}

async function main() {
  console.log('🚀 Starting PostgreSQL Enterprise SaaS Seeding on Supabase...');
  const rawSeedPassword = process.env.SEED_DEFAULT_PASSWORD || 'Admin@123';
  const passwordHash = await bcrypt.hash(rawSeedPassword, 10);

  // 1. Platform Plans
  const enterprisePlan = await prisma.plan.upsert({
    where: { slug: 'enterprise-multi-vertical' },
    update: {},
    create: {
      name: 'Enterprise Multi-Vertical',
      slug: 'enterprise-multi-vertical',
      description: 'Complete white-label SaaS for Beauty Parlour, Academy, Events, Real Estate, Rent & Software Hub.',
      priceMonthly: 4999,
      priceYearly: 49990,
      trialDays: 30,
      status: 'active',
      isPopular: true,
      features: [
        'Multi-Branch & Live Queue Display',
        'Parlour POS + Home Service Tracking',
        'Academy LMS & Internship Contracts',
        'Jay Gurudev Event Catalog & Billing',
        'KashiPlot Real Estate & EMI',
        'Commercial Floor Rent & Electricity Meter',
        'RB Software Hub & Engineering Desk',
      ],
      limits: { maxBranches: 25, maxStaff: 500, maxCustomers: 100000 },
    },
  });

  await prisma.plan.upsert({
    where: { slug: 'salon-growth' },
    update: {},
    create: {
      name: 'Salon & Academy Growth',
      slug: 'salon-growth',
      description: 'Ideal for growing salons, parlours, and beauty training academies.',
      priceMonthly: 1999,
      priceYearly: 19990,
      trialDays: 14,
      status: 'active',
      features: ['5 Branches', 'POS & Appointments', 'Staff Payroll', 'Academy LMS'],
      limits: { maxBranches: 5, maxStaff: 100, maxCustomers: 20000 },
    },
  });

  // 2. SuperAdmin
  await prisma.superAdmin.upsert({
    where: { email: 'superadmin@kashiservice.in' },
    update: {},
    create: {
      name: 'Rambabu Maurya (Master SuperAdmin)',
      email: 'superadmin@kashiservice.in',
      username: 'superadmin',
      passwordHash,
      role: 'superadmin',
      status: 'active',
      isEmailVerified: true,
    },
  });

  // 3. Default Primary Tenant: Golden Beauty Parlour & Kashi Service Ecosystem
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'blossom-salon' },
    update: { status: 'active' },
    create: {
      name: 'Kashi Service Ecosystem — Golden Beauty Parlour',
      slug: 'blossom-salon',
      code: 'KASHI01',
      businessType: 'multi_vertical',
      theme: 'rose_gold_glamour',
      ownerName: 'Rambabu Maurya',
      email: 'admin@kashiservice.in',
      phone: '+91 9876543210',
      address: {
        street: 'Lanka Chauraha, Main Flagship Complex',
        city: 'Varanasi',
        state: 'Uttar Pradesh',
        country: 'India',
        pincode: '221005',
      },
      status: 'active',
      paymentStatus: 'paid',
      purchaseModel: 'direct_buy',
      onboardingStep: 7,
      provisioningStatus: 'completed',
      planId: enterprisePlan.id,
      branding: {
        primaryColor: '#e11d48',
        secondaryColor: '#be185d',
        goldAccent: '#f59e0b',
        softwareAccent: '#38bdf8',
      },
    },
  });

  const todayStr = new Date().toISOString().split('T')[0];

  // 4. Branches
  const flagshipBranch = await ensureFirst(
    () => prisma.branch.findFirst({ where: { tenantId: tenant.id, code: 'BR-MAIN' } }),
    () =>
      prisma.branch.create({
        data: {
          tenantId: tenant.id,
          name: 'Main Flagship Sanctuary - Bandra West',
          code: 'BR-MAIN',
          phone: '+91 9876543210',
          email: 'bandra@goldenbeauty.in',
          address: { city: 'Mumbai', line1: 'Linking Road, Bandra West' },
          isDefault: true,
          isMain: true,
          openingTime: '09:00',
          closingTime: '21:00',
          weeklyOff: [],
        },
      }),
  );

  await ensureFirst(
    () => prisma.branch.findFirst({ where: { tenantId: tenant.id, code: 'BR-VNS' } }),
    () =>
      prisma.branch.create({
        data: {
          tenantId: tenant.id,
          name: 'Kashi Heritage Flagship - Lanka Varanasi',
          code: 'BR-VNS',
          phone: '+91 9839011223',
          email: 'varanasi@kashiservice.in',
          address: { city: 'Varanasi', line1: 'Ravidas Gate, Lanka' },
          openingTime: '09:30',
          closingTime: '20:30',
        },
      }),
  );

  // 5. Departments, Designations & Roles
  const parlourDept = await ensureFirst(
    () => prisma.department.findFirst({ where: { tenantId: tenant.id, name: 'Bridal & Beauty Studio' } }),
    () => prisma.department.create({ data: { tenantId: tenant.id, branchId: flagshipBranch.id, name: 'Bridal & Beauty Studio' } }),
  );
  const techDept = await ensureFirst(
    () => prisma.department.findFirst({ where: { tenantId: tenant.id, name: 'RB Software & Cloud Engineering' } }),
    () => prisma.department.create({ data: { tenantId: tenant.id, branchId: flagshipBranch.id, name: 'RB Software & Cloud Engineering' } }),
  );

  await ensureFirst(
    () => prisma.designation.findFirst({ where: { tenantId: tenant.id, name: 'Senior Bridal Stylist' } }),
    () => prisma.designation.create({ data: { tenantId: tenant.id, departmentId: parlourDept.id, name: 'Senior Bridal Stylist' } }),
  );
  await ensureFirst(
    () => prisma.designation.findFirst({ where: { tenantId: tenant.id, name: 'Senior Full-Stack Cloud Engineer' } }),
    () => prisma.designation.create({ data: { tenantId: tenant.id, departmentId: techDept.id, name: 'Senior Full-Stack Cloud Engineer' } }),
  );

  const ownerRole = await prisma.role.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'TENANT_ADMIN' } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Business Owner / Master Admin',
      code: 'TENANT_ADMIN',
      targetBusiness: 'ALL',
      isSystem: true,
      permissions: ['*'],
    },
  });

  const parlourStaffRole = await prisma.role.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'PARLOUR_STAFF' } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Parlour Stylist & Academy Trainer',
      code: 'PARLOUR_STAFF',
      targetBusiness: 'BEAUTY',
      isSystem: true,
      permissions: ['VIEW_APPOINTMENTS', 'MANAGE_APPOINTMENTS', 'MANAGE_CUSTOMERS', 'MANAGE_PRODUCTS', 'MANAGE_STUDENTS', 'MARK_ATTENDANCE'],
    },
  });

  const softwareStaffRole = await prisma.role.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'SOFTWARE_STAFF' } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Software Engineer & Tech Mentor',
      code: 'SOFTWARE_STAFF',
      targetBusiness: 'SOFTWARE',
      isSystem: true,
      permissions: ['VIEW_SOFTWARE_DESK', 'MANAGE_INTERNS', 'MANAGE_COURSES', 'MARK_ATTENDANCE', 'APPLY_LEAVE'],
    },
  });

  // 6. Admin Users (Primary Seeded DB Admins)
  const gmailAdminHash = await bcrypt.hash('admin@123', 10);
  const existingGmailAdmin = await prisma.tenantUser.findFirst({
    where: { tenantId: tenant.id, email: 'admin@gmail.com' },
  });
  if (existingGmailAdmin) {
    await prisma.tenantUser.update({
      where: { id: existingGmailAdmin.id },
      data: {
        passwordHash: gmailAdminHash,
        userType: 'ADMIN',
        role: 'TENANT_ADMIN',
        targetBusiness: 'ALL',
        customRoleId: ownerRole.id,
        permissions: ['*'],
        branchId: flagshipBranch.id,
        status: 'active',
        isBlocked: false,
        failedLoginAttempts: 0,
        lockUntil: null,
      },
    });
  } else {
    await prisma.tenantUser.create({
      data: {
        tenantId: tenant.id,
        name: 'Master Admin (Kashi Service)',
        email: 'admin@gmail.com',
        username: 'admin.kashi',
        phone: '9876543211',
        passwordHash: gmailAdminHash,
        targetBusiness: 'ALL',
        userType: 'ADMIN',
        role: 'TENANT_ADMIN',
        customRoleId: ownerRole.id,
        permissions: ['*'],
        branchId: flagshipBranch.id,
        status: 'active',
      },
    });
  }

  await ensureFirst(
    () => prisma.tenantUser.findFirst({ where: { tenantId: tenant.id, email: 'admin@blossomsalon.com' } }),
    () =>
      prisma.tenantUser.create({
        data: {
          tenantId: tenant.id,
          name: 'Master Admin (Golden Beauty)',
          email: 'admin@blossomsalon.com',
          username: 'admin',
          phone: '9876543210',
          passwordHash,
          targetBusiness: 'ALL',
          userType: 'ADMIN',
          role: 'TENANT_ADMIN',
          customRoleId: ownerRole.id,
          permissions: ['*'],
          branchId: flagshipBranch.id,
        },
      }),
  );

  // 7. Staff Members (Parlour + RB Software Hub)
  const staffSeeds = [
    {
      email: 'priya@blossomsalon.com',
      phone: '9811110001',
      username: 'priya.stylist',
      name: 'Priya Sharma',
      employeeId: 'GBP-STF-01',
      department: 'Bridal & Beauty Studio',
      designation: 'Senior Bridal & Makeup Director',
      skills: ['HD Bridal Makeup', 'Airbrush', 'Hair Spa', 'Academy Training'],
      salary: 38000,
      commissionRate: 12,
      businessVertical: 'BEAUTY',
      verticalRole: 'PARLOUR_STAFF',
      roleId: parlourStaffRole.id,
      dob: new Date('1995-12-14'),
    },
    {
      email: 'ananya@blossomsalon.com',
      phone: '9811110002',
      username: 'ananya.hair',
      name: 'Ananya Verma',
      employeeId: 'GBP-STF-02',
      department: 'Hair & Keratin Lounge',
      designation: 'Master Hair Colourist',
      skills: ['Keratin', 'Balayage', 'Smoothening'],
      salary: 28000,
      commissionRate: 10,
      businessVertical: 'BEAUTY',
      verticalRole: 'PARLOUR_STAFF',
      roleId: parlourStaffRole.id,
      dob: new Date('1997-08-21'),
    },
    {
      email: 'aman@rbsoftware.in',
      phone: '9822220001',
      username: 'aman.dev',
      name: 'Aman Verma',
      employeeId: 'RB-DEV-01',
      department: 'RB Software & Cloud Engineering',
      designation: 'Senior Full-Stack Cloud Engineer & Tech Lead',
      skills: ['Next.js', 'NestJS', 'PostgreSQL', 'Prisma', 'Docker', 'AWS'],
      salary: 75000,
      commissionRate: 0,
      businessVertical: 'SOFTWARE',
      verticalRole: 'SOFTWARE_ENGINEER',
      roleId: softwareStaffRole.id,
      dob: new Date('1996-12-08'),
    },
    {
      email: 'rohit@rbsoftware.in',
      phone: '9822220002',
      username: 'rohit.cloud',
      name: 'Rohit Patel',
      employeeId: 'RB-DEV-02',
      department: 'RB Software & Cloud Engineering',
      designation: 'DevOps & Mobile Architect',
      skills: ['React Native', 'Kubernetes', 'TypeScript', 'Redis'],
      salary: 65000,
      commissionRate: 0,
      businessVertical: 'SOFTWARE',
      verticalRole: 'SOFTWARE_ENGINEER',
      roleId: softwareStaffRole.id,
      dob: new Date('1998-03-19'),
    },
  ];

  const createdStaff: Record<string, any> = {};
  for (const s of staffSeeds) {
    const user = await ensureFirst(
      () => prisma.tenantUser.findFirst({ where: { tenantId: tenant.id, email: s.email } }),
      () =>
        prisma.tenantUser.create({
          data: {
            tenantId: tenant.id,
            name: s.name,
            email: s.email,
            phone: s.phone,
            username: s.username,
            passwordHash,
            targetBusiness: s.businessVertical,
            userType: 'STAFF',
            role: 'STAFF',
            customRoleId: s.roleId,
            branchId: flagshipBranch.id,
          },
        }),
    );

    const staff = await ensureFirst(
      () => prisma.staff.findUnique({ where: { userId: user.id } }),
      () =>
        prisma.staff.create({
          data: {
            tenantId: tenant.id,
            userId: user.id,
            branchId: flagshipBranch.id,
            name: s.name,
            phone: s.phone,
            email: s.email,
            employeeId: s.employeeId,
            department: s.department,
            designation: s.designation,
            skills: s.skills,
            specializations: s.skills,
            salary: s.salary,
            commissionRate: s.commissionRate,
            businessVertical: s.businessVertical,
            verticalRole: s.verticalRole,
            dateOfBirth: s.dob,
            assignedBranches: [flagshipBranch.id],
          },
        }),
    );
    createdStaff[s.username] = staff;
  }

  const amanStaff = createdStaff['aman.dev'];
  const priyaStaff = createdStaff['priya.stylist'];

  // Sprint Tasks & Announcements
  const existingTaskCount = await prisma.task.count({ where: { tenantId: tenant.id } });
  if (existingTaskCount === 0) {
    await prisma.task.createMany({
      data: [
        {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          assignedTo: amanStaff.id,
          title: 'Implement NestJS + Prisma Supabase Webhook Idempotency Queue',
          description: 'Migrate billing & webhook processing to NestJS BullMQ worker with Prisma transaction.',
          priority: 'high',
          status: 'in_progress',
        },
        {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          assignedTo: amanStaff.id,
          title: 'Optimize PostgreSQL Composite Indexes & Query Latency',
          description: 'Ensure tenant-scoped appointments and POS queries execute under 5ms via B-Tree composite indexes.',
          priority: 'medium',
          status: 'code_review',
        },
        {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          assignedTo: amanStaff.id,
          title: 'Deploy Multi-Vertical Next.js Server Components SSR Hub',
          description: 'Render Golden Beauty, Jay Gurudev Events, Plotting, Rent, and RB Software portals via App Router SSR.',
          priority: 'high',
          status: 'qa_testing',
        },
        {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          assignedTo: priyaStaff.id,
          title: 'Prepare Royal Bridal Trial Kit & Airbrush Shade Inventory',
          description: 'Restock MAC & Kryolan shades for weekend wedding bookings.',
          priority: 'high',
          status: 'assigned',
        },
      ],
    });
  }

  const existingAnnCount = await prisma.announcement.count({ where: { tenantId: tenant.id } });
  if (existingAnnCount === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          tenantId: tenant.id,
          title: 'Production Architecture Upgraded to NestJS + Supabase PostgreSQL',
          content: 'All 5 verticals now share unified transactional relational storage with real-time Socket.IO queue updates.',
          priority: 'important',
          targetRoles: ['ALL'],
        },
        {
          tenantId: tenant.id,
          title: 'Bridal Festive Season Bonus Target Announced',
          content: 'Achieve 15 bridal packages this month to unlock a 15% tier bonus.',
          priority: 'info',
          targetRoles: ['PARLOUR_STAFF'],
        },
      ],
    });
  }

  // Payslips for Aman & Priya
  const existingPayslips = await prisma.payslip.count({ where: { tenantId: tenant.id } });
  if (existingPayslips === 0) {
    await prisma.payslip.createMany({
      data: [
        {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          staffId: amanStaff.id,
          staffName: amanStaff.name,
          employeeId: amanStaff.employeeId,
          role: amanStaff.designation,
          month: 'November',
          year: 2026,
          baseSalary: 75000,
          bonus: 5000,
          netAmount: 80000,
          amountPaid: 80000,
          paymentStatus: 'PAID',
        },
        {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          staffId: priyaStaff.id,
          staffName: priyaStaff.name,
          employeeId: priyaStaff.employeeId,
          role: priyaStaff.designation,
          month: 'November',
          year: 2026,
          baseSalary: 38000,
          commissionAmount: 9400,
          netAmount: 47400,
          amountPaid: 47400,
          paymentStatus: 'PAID',
        },
      ],
    });
  }

  // 8. Student Plans, Courses (Parlour & 5 Software Tech Courses), and Students (Parlour + 5 Software Interns)
  const parlourStudentPlan = await ensureFirst(
    () => prisma.studentPlan.findFirst({ where: { tenantId: tenant.id, code: 'ACADEMY-MASTER-PRO' } }),
    () =>
      prisma.studentPlan.create({
        data: {
          tenantId: tenant.id,
          name: 'Master Cosmetology & Bridal Pro Diploma',
          code: 'ACADEMY-MASTER-PRO',
          category: 'Master Diploma',
          duration: '6 Months',
          durationMonths: 6,
          price: 45000,
          finalPrice: 39999,
          courses: ['Bridal Airbrush', 'Advanced Hair Chemistry', 'Skin Aesthetics'],
          servicesCovered: ['Free Practice Kit', 'Live Model Portfolio'],
        },
      }),
  );

  const softwareInternPlan = await ensureFirst(
    () => prisma.studentPlan.findFirst({ where: { tenantId: tenant.id, code: 'TECH-INTERN-PRO' } }),
    () =>
      prisma.studentPlan.create({
        data: {
          tenantId: tenant.id,
          name: '6-Month Industrial Full-Stack Internship',
          code: 'TECH-INTERN-PRO',
          category: 'Industrial Training',
          duration: '6 Months',
          durationMonths: 6,
          price: 15000,
          finalPrice: 12000,
          courses: ['Next.js + TypeScript', 'NestJS + Prisma', 'PostgreSQL + Docker'],
        },
      }),
  );

  // Seed Parlour Training Service Quota Plans
  const existingParlourPlans = await prisma.parlourPlan.count({ where: { tenantId: tenant.id } });
  if (existingParlourPlans === 0) {
    await prisma.parlourPlan.createMany({
      data: [
        {
          tenantId: tenant.id,
          name: 'Basic Parlour Starter Plan',
          tier: 'Basic',
          description: 'Essential eyebrow threading, cleanups, hair spa & waxing live floor practice.',
          price: 15000,
          durationMonths: 3,
          includedServices: [
            { serviceName: 'Hair Spa & Nourishment', limit: 6 },
            { serviceName: 'Cleanups & Facial Basics', limit: 5 },
            { serviceName: 'Threading & Waxing Practice', limit: 10 },
          ],
        },
        {
          tenantId: tenant.id,
          name: 'Royal Bridal Pro Training Plan',
          tier: 'Advanced',
          description: 'Complete HD bridal makeup, airbrush, keratin hair & saree draping practical sessions.',
          price: 35000,
          durationMonths: 6,
          includedServices: [
            { serviceName: 'HD & Airbrush Bridal Makeup', limit: 8 },
            { serviceName: 'Global Keratin & Hair Styling', limit: 6 },
            { serviceName: 'Hydra & Gold Luxury Facial', limit: 6 },
            { serviceName: 'Bridal Saree & Dupatta Draping', limit: 8 },
          ],
        },
      ],
    });
  }

  // 5 Software Courses + 3 Parlour Courses
  const courseSeeds = [
    {
      code: 'TECH-MERN-NEXT',
      name: 'Full-Stack Next.js, TypeScript & NestJS Mastery',
      category: 'Full-Stack Web Engineering',
      duration: 6,
      totalClasses: 60,
      fee: 18000,
      skills: ['Next.js 15', 'TypeScript', 'NestJS', 'Prisma ORM', 'PostgreSQL'],
      vertical: 'SOFTWARE',
      trainerId: amanStaff.id,
    },
    {
      code: 'TECH-PG-ARCH',
      name: 'PostgreSQL, Supabase & Scalable Backend APIs',
      category: 'Backend & Database Architecture',
      duration: 4,
      totalClasses: 40,
      fee: 15000,
      skills: ['PostgreSQL 17', 'Indexing', 'REST APIs', 'Redis', 'BullMQ'],
      vertical: 'SOFTWARE',
      trainerId: amanStaff.id,
    },
    {
      code: 'TECH-RN-MOBILE',
      name: 'React Native Cross-Platform App Development',
      category: 'Mobile Engineering',
      duration: 4,
      totalClasses: 44,
      fee: 16500,
      skills: ['React Native', 'Expo', 'Push Notifications', 'Payment SDKs'],
      vertical: 'SOFTWARE',
      trainerId: amanStaff.id,
    },
    {
      code: 'PARLOUR-BRIDAL-101',
      name: 'Royal Bridal HD & Airbrush Makeup Certification',
      category: 'Bridal & Glamour',
      duration: 3,
      totalClasses: 36,
      fee: 28000,
      skills: ['HD Makeup', 'Airbrush', 'Saree Draping', 'Hair Styling'],
      vertical: 'PARLOUR',
      trainerId: priyaStaff.id,
    },
    {
      code: 'PARLOUR-HAIR-102',
      name: 'Global Hair Chemistry, Balayage & Keratin Arts',
      category: 'Hair Studio',
      duration: 3,
      totalClasses: 36,
      fee: 24000,
      skills: ['Keratin', 'Botox Hair', 'Balayage', 'Precision Cuts'],
      vertical: 'PARLOUR',
      trainerId: priyaStaff.id,
    },
    {
      code: 'COMP-CCC-101',
      name: 'CCC & MS Office Complete Automation',
      category: 'Computer Fundamentals & Office',
      duration: 3,
      totalClasses: 36,
      fee: 4500,
      skills: ['MS Word', 'Excel Formulas & Pivot', 'PowerPoint', 'Digital Governance'],
      vertical: 'COMPUTER',
      trainerId: amanStaff.id,
    },
    {
      code: 'COMP-TALLY-102',
      name: 'Tally Prime with GST, E-Invoicing & Payroll',
      category: 'Accounting & Taxation',
      duration: 3,
      totalClasses: 40,
      fee: 6500,
      skills: ['Tally Prime', 'GSTR-1 / 3B', 'Inventory Billing', 'Payroll TDS'],
      vertical: 'COMPUTER',
      trainerId: amanStaff.id,
    },
    {
      code: 'COMP-ADCA-103',
      name: 'ADCA — Advanced Diploma in Computer Applications',
      category: 'Diploma Track',
      duration: 6,
      totalClasses: 72,
      fee: 12000,
      skills: ['Windows & Networking', 'MS Office Suite', 'Tally Prime', 'HTML/CSS & Python'],
      vertical: 'COMPUTER',
      trainerId: amanStaff.id,
    },
  ];

  for (const c of courseSeeds) {
    const existingCourse = await prisma.course.findFirst({ where: { tenantId: tenant.id, code: c.code } });
    if (!existingCourse) {
      const course = await prisma.course.create({
        data: {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          code: c.code,
          name: c.name,
          category: c.category,
          duration: c.duration,
          totalClasses: c.totalClasses,
          fee: c.fee,
          skills: c.skills,
          vertical: c.vertical,
          trainerId: c.trainerId,
          description: `${c.name} — Hands-on live project & practical certification track.`,
        },
      });
      await prisma.courseModule.create({
        data: {
          tenantId: tenant.id,
          courseId: course.id,
          title: 'Week 1–4: Core Foundations & Architecture',
          orderIndex: 1,
          durationHours: 24,
          topics: c.skills.slice(0, 3),
        },
      });
    }
  }

  // Seed Students (3 Parlour Academy + 5 Software Interns)
  const studentSeeds = [
    {
      studentId: 'STU-GBP-01',
      name: 'Neha Singh',
      phone: '9833001101',
      email: 'neha.student@goldenbeauty.in',
      course: 'Royal Bridal HD & Airbrush Makeup Certification',
      vertical: 'PARLOUR',
      planId: parlourStudentPlan.id,
      planName: parlourStudentPlan.name,
      totalAmount: 39999,
      paidAmount: 25000,
      trainerId: priyaStaff.id,
    },
    {
      studentId: 'STU-GBP-02',
      name: 'Kritika Mishra',
      phone: '9833001102',
      email: 'kritika.student@goldenbeauty.in',
      course: 'Global Hair Chemistry, Balayage & Keratin Arts',
      vertical: 'PARLOUR',
      planId: parlourStudentPlan.id,
      planName: parlourStudentPlan.name,
      totalAmount: 24000,
      paidAmount: 24000,
      trainerId: priyaStaff.id,
    },
    {
      studentId: 'STU-GBP-03',
      name: 'Pooja Yadav',
      phone: '9833001103',
      email: 'pooja.student@goldenbeauty.in',
      course: 'Basic Parlour & Skincare Foundation',
      vertical: 'PARLOUR',
      planId: parlourStudentPlan.id,
      planName: parlourStudentPlan.name,
      totalAmount: 18000,
      paidAmount: 12000,
      trainerId: priyaStaff.id,
    },
    {
      studentId: 'STU-GBP-04',
      name: 'Anjali Verma',
      phone: '9833001104',
      email: 'anjali.student@goldenbeauty.in',
      course: 'Royal Bridal HD & Airbrush Makeup Certification',
      vertical: 'PARLOUR',
      planId: parlourStudentPlan.id,
      planName: parlourStudentPlan.name,
      totalAmount: 39999,
      paidAmount: 30000,
      trainerId: priyaStaff.id,
    },
    {
      studentId: 'STU-GBP-05',
      name: 'Simran Kaur',
      phone: '9833001105',
      email: 'simran.student@goldenbeauty.in',
      course: 'Advanced Cosmetology & Hair Spa Therapy',
      vertical: 'PARLOUR',
      planId: parlourStudentPlan.id,
      planName: parlourStudentPlan.name,
      totalAmount: 28000,
      paidAmount: 18000,
      trainerId: priyaStaff.id,
    },
    {
      studentId: 'STU-COMP-01',
      name: 'Rohan Kumar',
      phone: '9855001101',
      email: 'rohan.computer@kashiservice.in',
      course: 'Tally Prime with GST, E-Invoicing & Payroll',
      vertical: 'COMPUTER',
      planId: softwareInternPlan.id,
      planName: 'Computer Training Pro Batch',
      college: 'Kashi Computer Academy',
      degree: 'ADCA & Tally Prime',
      totalAmount: 6500,
      paidAmount: 6500,
      trainerId: amanStaff.id,
    },
    {
      studentId: 'INT-RB-01',
      name: 'Aarav Tiwari',
      phone: '9844001101',
      email: 'aarav.intern@rbsoftware.in',
      course: 'Full-Stack Next.js, TypeScript & NestJS Mastery',
      vertical: 'SOFTWARE',
      planId: softwareInternPlan.id,
      planName: softwareInternPlan.name,
      college: 'IIT BHU / Varanasi Engineering College',
      degree: 'B.Tech CSE (Final Year)',
      projectAssigned: 'SaaS Multi-Tenant POS & Live Queue Engine',
      githubRepo: 'https://github.com/rbsoftware/saas-pos-next',
      totalAmount: 12000,
      paidAmount: 12000,
      trainerId: amanStaff.id,
    },
    {
      studentId: 'INT-RB-02',
      name: 'Sneha Gupta',
      phone: '9844001102',
      email: 'sneha.intern@rbsoftware.in',
      course: 'PostgreSQL, Supabase & Scalable Backend APIs',
      vertical: 'SOFTWARE',
      planId: softwareInternPlan.id,
      planName: softwareInternPlan.name,
      college: 'KNIT Sultanpur',
      degree: 'B.Tech IT',
      projectAssigned: 'Supabase RLS & High-Performance Query Profiler',
      githubRepo: 'https://github.com/rbsoftware/pg-profiler',
      totalAmount: 12000,
      paidAmount: 8000,
      trainerId: amanStaff.id,
    },
    {
      studentId: 'INT-RB-03',
      name: 'Vikram Aditya',
      phone: '9844001103',
      email: 'vikram.intern@rbsoftware.in',
      course: 'React Native Cross-Platform App Development',
      vertical: 'SOFTWARE',
      planId: softwareInternPlan.id,
      planName: softwareInternPlan.name,
      college: 'MNNIT Allahabad',
      degree: 'MCA',
      projectAssigned: 'Stylist Companion Mobile App',
      githubRepo: 'https://github.com/rbsoftware/stylist-mobile',
      totalAmount: 12000,
      paidAmount: 12000,
      trainerId: amanStaff.id,
    },
  ];

  for (const st of studentSeeds) {
    const existingStudent = await prisma.student.findUnique({
      where: { tenantId_studentId: { tenantId: tenant.id, studentId: st.studentId } },
    });
    if (!existingStudent) {
      const user = await prisma.tenantUser.create({
        data: {
          tenantId: tenant.id,
          name: st.name,
          email: st.email,
          phone: st.phone,
          username: st.studentId.toLowerCase(),
          passwordHash,
          targetBusiness: st.vertical === 'SOFTWARE' ? 'SOFTWARE' : 'BEAUTY',
          userType: 'STUDENT',
          role: 'STUDENT',
          branchId: flagshipBranch.id,
        },
      });
      await prisma.student.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          studentId: st.studentId,
          branchId: flagshipBranch.id,
          name: st.name,
          phone: st.phone,
          email: st.email,
          course: st.course,
          vertical: st.vertical,
          planId: st.planId,
          planName: st.planName,
          assignedTrainerId: st.trainerId,
          totalAmount: st.totalAmount,
          paidAmount: st.paidAmount,
          college: st.college || '',
          degree: st.degree || '',
          projectAssigned: st.projectAssigned || '',
          githubRepo: st.githubRepo || '',
        },
      });
    }
  }

  // 9. Customers (5 Salon & Multi-Vertical Clients)
  const customerSeeds = [
    { customerId: 'CUST-1001', name: 'Meera Kapoor', phone: '9800010001', email: 'meera.kapoor@example.com', loyaltyPoints: 420, totalVisits: 8, totalSpend: 28500 },
    { customerId: 'CUST-1002', name: 'Riya Malhotra', phone: '9800010002', email: 'riya.m@example.com', loyaltyPoints: 180, totalVisits: 4, totalSpend: 11200 },
    { customerId: 'CUST-1003', name: 'Sanya Mirza', phone: '9800010003', email: 'sanya@example.com', loyaltyPoints: 310, totalVisits: 6, totalSpend: 19800 },
    { customerId: 'CUST-1004', name: 'Aishwarya Nair', phone: '9800010004', email: 'aish.nair@example.com', loyaltyPoints: 95, totalVisits: 2, totalSpend: 4600 },
    { customerId: 'CUST-1005', name: 'Kavya Joshi', phone: '9800010005', email: 'kavya.joshi@example.com', loyaltyPoints: 650, totalVisits: 12, totalSpend: 42000 },
  ];

  const customers: any[] = [];
  for (const c of customerSeeds) {
    let cust = await prisma.customer.findFirst({ where: { tenantId: tenant.id, customerId: c.customerId } });
    if (!cust) {
      const user = await prisma.tenantUser.create({
        data: {
          tenantId: tenant.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          username: c.customerId.toLowerCase(),
          passwordHash,
          targetBusiness: 'BEAUTY',
          userType: 'CUSTOMER',
          role: 'CUSTOMER',
          branchId: flagshipBranch.id,
        },
      });
      cust = await prisma.customer.create({
        data: {
          tenantId: tenant.id,
          customerId: c.customerId,
          userId: user.id,
          branchId: flagshipBranch.id,
          name: c.name,
          phone: c.phone,
          email: c.email,
          passwordHash,
          loyaltyPoints: c.loyaltyPoints,
          totalVisits: c.totalVisits,
          totalSpend: c.totalSpend,
          totalSpent: c.totalSpend,
        },
      });
    }
    customers.push(cust);
  }

  // 10. Beauty Parlour Service Categories, Services, Packages, Offers, Coupons
  const catBridal = await prisma.serviceCategory.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'bridal-makeup' } },
    update: {},
    create: { tenantId: tenant.id, name: 'Bridal & Luxury Makeup', slug: 'bridal-makeup', icon: 'Crown', sortOrder: 1 },
  });
  const catHair = await prisma.serviceCategory.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'hair-studio' } },
    update: {},
    create: { tenantId: tenant.id, name: 'Hair Cut, Keratin & Colour', slug: 'hair-studio', icon: 'Scissors', sortOrder: 2 },
  });
  const catSkin = await prisma.serviceCategory.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'skin-facial' } },
    update: {},
    create: { tenantId: tenant.id, name: 'HydraFacial & Skin Rituals', slug: 'skin-facial', icon: 'Sparkles', sortOrder: 3 },
  });

  const serviceSeeds = [
    { code: 'SRV-HD-BRIDAL', name: 'Royal HD Bridal Signature Makeup', categoryId: catBridal.id, price: 18500, discountPrice: 15999, durationMinutes: 180, homeServiceAllowed: true },
    { code: 'SRV-AIRBRUSH', name: 'Temptu Airbrush Luxury Bridal', categoryId: catBridal.id, price: 24000, discountPrice: 21500, durationMinutes: 210, homeServiceAllowed: true },
    { code: 'SRV-KERATIN', name: 'Brazilian Keratin Smooth Infusion', categoryId: catHair.id, price: 6500, discountPrice: 5499, durationMinutes: 120, homeServiceAllowed: false },
    { code: 'SRV-BALAYAGE', name: 'Parisian Balayage & Global Glow', categoryId: catHair.id, price: 5800, discountPrice: 4999, durationMinutes: 110, homeServiceAllowed: false },
    { code: 'SRV-HYDRA', name: '24K Gold HydraFacial Glow Therapy', categoryId: catSkin.id, price: 4200, discountPrice: 3499, durationMinutes: 60, homeServiceAllowed: true },
  ];

  const createdServices: any[] = [];
  for (const s of serviceSeeds) {
    const srv = await ensureFirst(
      () => prisma.service.findFirst({ where: { tenantId: tenant.id, code: s.code } }),
      () =>
        prisma.service.create({
          data: {
            tenantId: tenant.id,
            branchId: flagshipBranch.id,
            categoryId: s.categoryId,
            code: s.code,
            name: s.name,
            price: s.price,
            discountPrice: s.discountPrice,
            durationMinutes: s.durationMinutes,
            homeServiceAllowed: s.homeServiceAllowed,
            features: ['Imported Luxury Products', 'Senior Artist Supervision', 'Free Trial Touch-Up'],
          },
        }),
    );
    createdServices.push(srv);
  }

  // Packages
  const bridalPkg = await ensureFirst(
    () => prisma.package.findFirst({ where: { tenantId: tenant.id, code: 'PKG-MAHARANI' } }),
    () =>
      prisma.package.create({
        data: {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          name: 'Maharani Complete Pre-Bridal & Wedding Package',
          code: 'PKG-MAHARANI',
          description: 'Includes 24K Gold HydraFacial, Keratin Spa, Engagement & Royal HD Wedding Makeup.',
          price: 22999,
          originalPrice: 29200,
          discountPrice: 22999,
          durationMinutes: 360,
          validityDays: 90,
          homeServiceAllowed: true,
        },
      }),
  );

  await ensureFirst(
    () => prisma.packageService.findFirst({ where: { packageId: bridalPkg.id, serviceId: createdServices[0].id } }),
    () =>
      prisma.packageService.create({
        data: { packageId: bridalPkg.id, serviceId: createdServices[0].id, name: createdServices[0].name, quantity: 1 },
      }),
  );

  // Coupon & Offer
  await prisma.coupon.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'KASHI20' } },
    update: {},
    create: {
      tenantId: tenant.id,
      code: 'KASHI20',
      description: 'Flat 20% Off on First Bridal or HydraFacial Booking',
      discountType: 'percentage',
      discountValue: 20,
      minimumAmount: 2000,
      maximumDiscount: 3000,
    },
  });

  await ensureFirst(
    () => prisma.offer.findFirst({ where: { tenantId: tenant.id, name: 'Festive Bridal Trio Flash Offer' } }),
    () =>
      prisma.offer.create({
        data: {
          tenantId: tenant.id,
          name: 'Festive Bridal Trio Flash Offer',
          description: 'Complimentary Hair Spa + 15% savings on Bridal combos.',
          discountType: 'percentage',
          discountValue: 15,
          minimumAmount: 5000,
        },
      }),
  );

  // 11. 5 Salon Inventory Products
  const productSeeds = [
    { sku: 'PRD-ARGAN-01', name: 'MoroccanPure 24K Argan Repair Serum', category: 'Hair Care', brand: 'Moroccanoil', costPrice: 750, sellingPrice: 1350, stockQuantity: 28 },
    { sku: 'PRD-KERATIN-02', name: 'Schwarzkopf Keratin Smooth Mask 500ml', category: 'Hair Treatment', brand: 'Schwarzkopf', costPrice: 920, sellingPrice: 1650, stockQuantity: 19 },
    { sku: 'PRD-BRIDAL-03', name: 'MAC Studio Fix HD Bridal Base Palette', category: 'Bridal Pro', brand: 'MAC Cosmetics', costPrice: 2800, sellingPrice: 4400, stockQuantity: 12 },
    { sku: 'PRD-GOLD-04', name: 'O3+ Radiant 24K Gold Facial Kit', category: 'Skin Ritual', brand: 'O3+', costPrice: 1100, sellingPrice: 2100, stockQuantity: 22 },
    { sku: 'PRD-NAIL-05', name: 'Gelish Luxury French Manicure UV Kit', category: 'Nail Studio', brand: 'Gelish', costPrice: 650, sellingPrice: 1250, stockQuantity: 35 },
  ];
  for (const p of productSeeds) {
    await ensureFirst(
      () => prisma.product.findFirst({ where: { tenantId: tenant.id, sku: p.sku } }),
      () =>
        prisma.product.create({
          data: { tenantId: tenant.id, branchId: flagshipBranch.id, ...p },
        }),
    );
  }

  // 12. 5 Live Appointments (with Queue Tokens) + Sample Bill
  const existingAppts = await prisma.appointment.count({ where: { tenantId: tenant.id } });
  if (existingAppts === 0) {
    const apptStatuses = [
      { status: 'working', queueStatus: 'IN_SERVICE', token: 101, start: '10:00', end: '12:00', mode: 'IN_STORE' },
      { status: 'checked_in', queueStatus: 'CALLED', token: 102, start: '11:30', end: '12:30', mode: 'IN_STORE' },
      { status: 'confirmed', queueStatus: 'WAITING', token: 103, start: '13:00', end: '14:30', mode: 'IN_STORE' },
      { status: 'confirmed', queueStatus: 'WAITING', token: 104, start: '15:00', end: '17:00', mode: 'HOME' },
      { status: 'completed', queueStatus: 'COMPLETED', token: 105, start: '09:00', end: '10:30', mode: 'IN_STORE' },
    ];
    for (let i = 0; i < apptStatuses.length; i++) {
      const a = apptStatuses[i];
      const cust = customers[i % customers.length];
      const srv = createdServices[i % createdServices.length];
      const appt = await prisma.appointment.create({
        data: {
          tenantId: tenant.id,
          appointmentNumber: `APT-2026-${101 + i}`,
          customerId: cust.id,
          branchId: flagshipBranch.id,
          staffId: i % 2 === 0 ? priyaStaff.id : createdStaff['ananya.hair'].id,
          serviceMode: a.mode,
          servicesJson: [{ id: srv.id, name: srv.name, price: Number(srv.discountPrice) }],
          date: todayStr,
          scheduledStartTime: a.start,
          scheduledEndTime: a.end,
          durationMinutes: srv.durationMinutes,
          tokenNumber: a.token,
          tokenDisplay: `B-${a.token}`,
          chairOrStation: `Studio Chair ${i + 1}`,
          queueStatus: a.queueStatus,
          status: a.status,
          subtotal: srv.discountPrice,
          totalAmount: srv.discountPrice,
          paidAmount: a.status === 'completed' ? srv.discountPrice : 1000,
        },
      });
      if (i === 4) {
        await prisma.bill.create({
          data: {
            tenantId: tenant.id,
            billNumber: 'INV-2026-1001',
            billType: 'SERVICE',
            branchId: flagshipBranch.id,
            customerId: cust.id,
            staffId: priyaStaff.id,
            appointmentId: appt.id,
            customerName: cust.name,
            customerPhone: cust.phone,
            billedByName: 'Master Admin',
            subtotal: Number(srv.discountPrice),
            grandTotal: Number(srv.discountPrice),
            paidAmount: Number(srv.discountPrice),
            balanceAmount: 0,
            paymentStatus: 'paid',
            paymentMethod: 'UPI',
            items: {
              create: [{ itemType: 'service', itemId: srv.id, name: srv.name, quantity: 1, unitPrice: srv.discountPrice, totalPrice: srv.discountPrice }],
            },
          },
        });
      }
    }
  }

  // 13. Vertical 2: Jay Gurudev Event Decoration & Combo Packages
  const existingEvtCount = await prisma.eventCatalogItem.count({ where: { tenantId: tenant.id } });
  if (existingEvtCount === 0) {
    const stageService = await prisma.eventCatalogItem.create({
      data: {
        tenantId: tenant.id,
        itemType: 'EVENT',
        name: 'Royal Maharaja Floral Wedding Stage Setup',
        category: 'STAGE_DECORATION',
        categoryName: 'Stage Decoration & Setup',
        description: '40ft Velvet & Fresh Orchid Mandap Stage with LED Backdrop & Crystal Chandeliers.',
        features: ['Fresh Marigold & Roses', 'Warm Truss Spotlight', 'Bride-Groom Velvet Sofa'],
        rate: 85000,
        discount: 10000,
        finalPrice: 75000,
      },
    });
    const mandapService = await prisma.eventCatalogItem.create({
      data: {
        tenantId: tenant.id,
        itemType: 'EVENT',
        name: 'Vedic 4-Pillar Crystal Mandap & Entry Gate',
        category: 'MANDAP',
        categoryName: 'Mandap & Entry Gate',
        description: 'Traditional & contemporary floral mandap with grand red-carpet entry passage.',
        features: ['Floral Canopy', 'VIP Sofa Seating', 'Walkway Lanterns'],
        rate: 55000,
        discount: 5000,
        finalPrice: 50000,
      },
    });
    const djService = await prisma.eventCatalogItem.create({
      data: {
        tenantId: tenant.id,
        itemType: 'EVENT',
        name: 'Dolby JBL Truss Sound & Moving Head DJ Setup',
        category: 'SOUND_LIGHTING',
        categoryName: 'DJ, Sound & Lighting',
        description: '8-Top Dual Bass Concert Line Array + Cold Pyro Sangeet Entry.',
        features: ['8 Cold Pyros', '12 Sharpy Beam Lights', 'Wireless Lapel Mics'],
        rate: 38000,
        discount: 3000,
        finalPrice: 35000,
      },
    });

    const grandWeddingPkg = await prisma.eventCatalogItem.create({
      data: {
        tenantId: tenant.id,
        itemType: 'PACKAGE',
        name: 'Jay Gurudev Grand Royal Wedding All-In Combo',
        category: 'WEDDING_PACKAGE',
        categoryName: 'All-Inclusive Wedding Packages',
        description: 'Complete Stage + Mandap + Cold Pyro DJ & Entry Gate turnkey decor combo.',
        features: ['Royal Stage', 'Vedic Crystal Mandap', 'JBL DJ & Cold Pyro'],
        rate: 178000,
        discount: 28000,
        finalPrice: 150000,
        packageItems: {
          create: [{ serviceId: stageService.id }, { serviceId: mandapService.id }, { serviceId: djService.id }],
        },
      },
    });

    await prisma.eventProduction.create({
      data: {
        tenantId: tenant.id,
        name: 'Sharma & Verma Grand Heritage Wedding',
        category: 'WEDDING',
        clientName: 'Rajesh Sharma',
        phone: '9839554411',
        venue: 'Taj Ganges Lawns, Nadesar, Varanasi',
        eventDate: '2026-12-18',
        status: 'ACTIVE',
        budget: 150000,
        paidAmount: 60000,
        guestCount: 650,
        milestones: [
          { name: 'Ramesh Patel', role: 'Lead Stage Decor Supervisor', phone: '9839100011', shift: 'Full Day', status: 'ASSIGNED' },
          { name: 'Sonu Yadav', role: 'DJ & Cold Pyro Operator', phone: '9839100022', shift: 'Evening', status: 'ASSIGNED' },
        ],
        vendorLedger: [
          { serverName: 'JBL VRX Line Array Audio Server', unitType: 'Audio Rig', operator: 'Sonu Yadav', qty: 1, rate: 25000, status: 'DEPLOYED' },
          { serverName: 'DMX Moving-Head & Truss Lighting Console', unitType: 'Lighting Server', operator: 'Vikas Rai', qty: 2, rate: 18000, status: 'READY' },
        ],
      },
    });

    await prisma.eventBooking.create({
      data: {
        tenantId: tenant.id,
        bookingNumber: 'EVT-JG-2026-01',
        customerName: 'Rajesh Sharma',
        customerPhone: '9839554411',
        catalogItemId: grandWeddingPkg.id,
        itemName: grandWeddingPkg.name,
        itemType: 'PACKAGE',
        eventDate: '2026-12-18',
        paymentDate: todayStr,
        venue: 'Taj Ganges Lawns, Varanasi',
        totalAmount: 150000,
        advancePaid: 60000,
        balanceAmount: 90000,
        paymentMode: 'UPI',
        status: 'CONFIRMED',
      },
    });
  }

  // 14. Vertical 3: Real Estate Plotting (KashiPlot)
  const existingColonies = await prisma.colony.count({ where: { tenantId: tenant.id } });
  if (existingColonies === 0) {
    const colony1 = await prisma.colony.create({
      data: {
        tenantId: tenant.id,
        name: 'Kashi Ganga Greens Township',
        location: 'Ring Road Phase 2, Harhua, Varanasi',
        totalPlots: 48,
        availablePlots: 32,
        bookedPlots: 10,
        soldPlots: 6,
        pricePerSqYd: 18500,
        reraRegistration: 'UPRERA-VNS-2026-8841',
        approvedBy: 'VDA Approved Freehold',
      },
    });

    const plotA1 = await prisma.plot.create({
      data: {
        tenantId: tenant.id,
        colonyId: colony1.id,
        number: 'A-101',
        colonyName: colony1.name,
        location: colony1.location,
        biswa: 1,
        sizeSqFt: 1360,
        ratePerBiswa: 2800000,
        grossPrice: 2800000,
        discount: 100000,
        price: 2700000,
        roadWidth: '40 Ft Wide Pitch Road',
        dimensions: '34x40 Ft',
        facing: 'East (Corner Park Facing)',
        amenities: ['Gated Security', 'Underground Drainage', 'Temple & Park'],
        status: 'AVAILABLE',
      },
    });

    await prisma.plot.create({
      data: {
        tenantId: tenant.id,
        colonyId: colony1.id,
        number: 'A-102',
        colonyName: colony1.name,
        location: colony1.location,
        biswa: 0.75,
        sizeSqFt: 1020,
        ratePerBiswa: 2800000,
        grossPrice: 2100000,
        price: 2100000,
        roadWidth: '30 Ft Main Sector Road',
        dimensions: '30x34 Ft',
        facing: 'North',
        amenities: ['24x7 Electricity Line', 'RCC Road'],
        status: 'BOOKED',
        buyerName: 'Suresh Mishra',
        tokenAmount: 150000,
      },
    });

    await prisma.plotBooking.create({
      data: {
        tenantId: tenant.id,
        plotId: plotA1.id,
        buyerName: 'Mahesh Tiwari',
        buyerPhone: '9839778899',
        agentName: 'Rambabu Maurya',
        totalPrice: 2700000,
        tokenPaid: 250000,
        balanceAmount: 2450000,
        emiMonths: 24,
        status: 'INQUIRY_HOLD',
      },
    });
  }

  // 15. Vertical 4: Office & Commercial Rent + Electricity
  const floor1 = await prisma.rentalFloor.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'FLR-G1' } },
    update: {},
    create: { tenantId: tenant.id, name: 'Ground Floor Commercial Atrium', code: 'FLR-G1', totalAreaSqFt: 5200 },
  });

  const existingHalls = await prisma.commercialHall.count({ where: { tenantId: tenant.id } });
  if (existingHalls === 0) {
    await prisma.commercialHall.createMany({
      data: [
        {
          tenantId: tenant.id,
          floorId: floor1.id,
          title: 'Showroom Wing A — Glass Facade Flagship Hall',
          floorName: floor1.name,
          lengthFt: 60,
          widthFt: 40,
          totalCarpetSqFt: 2400,
          monthlyRent: 65000,
          securityDeposit: 195000,
          locationSpecs: 'Main Lanka Highway Facing',
          amenities: ['Dual Lift Access', '100kVA DG Backup', 'Dedicated Parking'],
          contactPerson: 'Rambabu Maurya',
          contactPhone: '+91 9876543210',
          status: 'AVAILABLE_FOR_LEASE',
        },
        {
          tenantId: tenant.id,
          floorId: floor1.id,
          title: 'IT & Co-Working Studio Suite B-204',
          floorName: 'Second Floor Tech Hub',
          lengthFt: 45,
          widthFt: 30,
          totalCarpetSqFt: 1350,
          monthlyRent: 38000,
          securityDeposit: 76000,
          locationSpecs: 'High-Speed Dual Fiber Leased Line Ready',
          amenities: ['Conference Pods', '24x7 Biometric', 'AC Ducting'],
          contactPerson: 'Aman Verma',
          contactPhone: '+91 9822220001',
          status: 'OCCUPIED',
        },
      ],
    });
  }

  const existingLeases = await prisma.rentalLease.count({ where: { tenantId: tenant.id } });
  if (existingLeases === 0) {
    await prisma.rentalLease.create({
      data: {
        tenantId: tenant.id,
        houseName: 'Kashi Commercial Complex — Suite 204',
        propertyType: 'OFFICE',
        location: 'Lanka Main Road, Varanasi',
        tenantName: 'Apex FinTech Solutions Pvt Ltd',
        tenantPhone: '9839112244',
        bookingDate: '2026-04-01',
        checkInDate: '2026-04-05',
        bookingMonth: 'November 2026',
        monthlyRent: 38000,
        securityDeposit: 76000,
        advancePaid: 38000,
        meterUnitRate: 10,
        electricityBillingCycle: {
          month: '2026-11',
          previousReading: 4210,
          currentReading: 4590,
          unitsConsumed: 380,
          ratePerUnit: 10,
          fixedCharge: 250,
          electricityBill: 4050,
          monthlyRent: 38000,
          totalPayable: 42050,
          paymentStatus: 'UNPAID',
          updatedAt: new Date().toISOString(),
          history: [
            {
              id: 'EL-202611',
              month: '2026-11',
              previousReading: 4210,
              currentReading: 4590,
              unitsConsumed: 380,
              ratePerUnit: 10,
              fixedCharge: 250,
              electricityBill: 4050,
              monthlyRent: 38000,
              totalPayable: 42050,
              paymentStatus: 'UNPAID',
              notes: 'Commercial sub-meter #B-204 monthly reading',
              updatedAt: new Date().toISOString(),
            },
          ],
        },
        features: ['Fiber Ready', 'Sub-Meter Billing', 'Night Security'],
        status: 'ACTIVE_LEASE',
      },
    });
  }

  // 16. Vertical 5: RB Software & Tech Hub Showcase Projects, Services, Internships
  const catSaaS = await prisma.softwareCategory.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'enterprise-saas' } },
    update: {},
    create: { tenantId: tenant.id, name: 'Enterprise SaaS Platforms', slug: 'enterprise-saas', icon: 'Layers' },
  });

  const existingSoftProj = await prisma.softwareProject.count({ where: { tenantId: tenant.id } });
  if (existingSoftProj === 0) {
    await prisma.softwareService.createMany({
      data: [
        { tenantId: tenant.id, name: 'Custom Multi-Tenant SaaS Web Platform', priceRange: '₹45,000 – ₹2,50,000', description: 'Next.js + NestJS + PostgreSQL production architecture.' },
        { tenantId: tenant.id, name: 'Cross-Platform Android & iOS Mobile App', priceRange: '₹35,000 – ₹1,80,000', description: 'React Native + Push Alerts + Razorpay/UPI Checkout.' },
        { tenantId: tenant.id, name: '6-Month Live Project Industrial Training & Internship', priceRange: 'Free / Stipend Track', description: 'Live PR reviews, Git workflows & deployment mentorship.' },
      ],
    });
    await prisma.softwareProject.createMany({
      data: [
        {
          tenantId: tenant.id,
          name: 'Kashi Service Enterprise Multi-Vertical OS',
          categoryId: catSaaS.id,
          categoryName: 'Enterprise SaaS Platforms',
          services: ['Next.js SSR', 'NestJS API', 'Supabase PostgreSQL', 'Socket.IO'],
          description: 'Unified Beauty Salon, Academy, Event, Real Estate & Commercial Rent Operating System.',
          features: ['13-Stage Queue Engine', 'POS & GST Billing', 'Role-Based Staff Workspaces'],
          price: 125000,
          discount: 25000,
          clientIndustry: 'Multi-Business Holdings',
          status: 'LIVE_PRODUCTION',
        },
        {
          tenantId: tenant.id,
          name: 'MedCare Clinic & Diagnostic Cloud',
          categoryId: catSaaS.id,
          categoryName: 'Enterprise SaaS Platforms',
          services: ['OPD Queue', 'Lab Reporting', 'WhatsApp Alerts'],
          description: 'End-to-end pathology and multi-doctor booking cloud platform.',
          features: ['Patient Portal', 'PDF Report QR', 'Pharmacy Inventory'],
          price: 85000,
          discount: 10000,
          clientIndustry: 'Healthcare',
          status: 'LIVE_PRODUCTION',
        },
      ],
    });
    await prisma.internshipProgram.create({
      data: {
        tenantId: tenant.id,
        title: 'Full-Stack Cloud & NestJS Engineering Cohort 2026',
        trackType: '6-Month Industrial Training',
        techStack: ['TypeScript', 'Next.js 15', 'NestJS', 'Prisma', 'PostgreSQL', 'Docker'],
        pricingModel: 'Stipend-Earning Trainee',
        feeOrStipend: 8000,
        durationLabel: '6 Months',
        description: 'Work alongside senior architects shipping real production code.',
      },
    });
  }

  // Enforce max 5 records cap on previously over-seeded tables & enrich sparse vertical tables (3-5 rows)
  await prisma.service.deleteMany({ where: { tenantId: tenant.id, code: 'SRV-PARTY' } });
  await prisma.course.deleteMany({ where: { tenantId: tenant.id, code: { in: ['TECH-DEVOPS-CLOUD', 'TECH-AI-UIUX'] } } });
  const extraStudents = await prisma.student.findMany({
    where: { tenantId: tenant.id, studentId: { in: ['INT-RB-04', 'INT-RB-05'] } },
    select: { id: true, userId: true },
  });
  if (extraStudents.length > 0) {
    await prisma.student.deleteMany({ where: { id: { in: extraStudents.map((s) => s.id) } } });
    await prisma.tenantUser.deleteMany({ where: { id: { in: extraStudents.map((s) => s.userId) } } });
  }

  // Top up Packages up to 3
  const extraPkgs = [
    { code: 'PKG-ENGAGEMENT', name: 'Ring Ceremony Glam & Hair Package', price: 11999, originalPrice: 14500 },
    { code: 'PKG-RADIANCE', name: 'Pre-Festive Glow & Keratin Ritual Duo', price: 7999, originalPrice: 9900 },
  ];
  for (const pk of extraPkgs) {
    const exists = await prisma.package.findFirst({ where: { tenantId: tenant.id, code: pk.code } });
    if (!exists && (await prisma.package.count({ where: { tenantId: tenant.id } })) < 5) {
      await prisma.package.create({
        data: { tenantId: tenant.id, branchId: flagshipBranch.id, ...pk, discountPrice: pk.price, description: pk.name },
      });
    }
  }

  // Top up Coupons up to 3
  for (const cp of [
    { code: 'BRIDAL15', description: '15% Off on Bridal Packages', discountValue: 15, minimumAmount: 5000, maximumDiscount: 4000 },
    { code: 'GLOW10', description: 'Flat 10% Welcome Glow Discount', discountValue: 10, minimumAmount: 1000, maximumDiscount: 1000 },
  ]) {
    await prisma.coupon.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: cp.code } },
      update: {},
      create: { tenantId: tenant.id, discountType: 'percentage', ...cp },
    });
  }

  // Top up Event Bookings up to 3
  if ((await prisma.eventBooking.count({ where: { tenantId: tenant.id } })) < 3) {
    await prisma.eventBooking.createMany({
      data: [
        {
          tenantId: tenant.id,
          bookingNumber: 'EVT-JG-2026-02',
          customerName: 'Vikram Singh',
          customerPhone: '9839554422',
          itemName: 'Vedic 4-Pillar Crystal Mandap & Entry Gate',
          itemType: 'EVENT',
          eventDate: '2026-12-22',
          paymentDate: todayStr,
          venue: 'Clarks Hotel Lawn, Varanasi',
          totalAmount: 50000,
          advancePaid: 20000,
          balanceAmount: 30000,
          paymentMode: 'CASH',
          status: 'CONFIRMED',
        },
        {
          tenantId: tenant.id,
          bookingNumber: 'EVT-JG-2026-03',
          customerName: 'Anjali Srivastava',
          customerPhone: '9839554433',
          itemName: 'Dolby JBL Truss Sound & Moving Head DJ Setup',
          itemType: 'EVENT',
          eventDate: '2026-12-28',
          paymentDate: todayStr,
          venue: 'Ramada Plaza, Varanasi',
          totalAmount: 35000,
          advancePaid: 15000,
          balanceAmount: 20000,
          paymentMode: 'UPI',
          status: 'CONFIRMED',
        },
      ],
    });
  }

  // Top up Plots up to 3
  const colony = await prisma.colony.findFirst({ where: { tenantId: tenant.id } });
  if (colony && (await prisma.plot.count({ where: { tenantId: tenant.id } })) < 3) {
    await prisma.plot.create({
      data: {
        tenantId: tenant.id,
        colonyId: colony.id,
        number: 'A-103',
        colonyName: colony.name,
        location: colony.location,
        biswa: 1,
        sizeSqFt: 1360,
        ratePerBiswa: 2800000,
        grossPrice: 2800000,
        price: 2750000,
        roadWidth: '30 Ft RCC Road',
        dimensions: '34x40 Ft',
        facing: 'West',
        amenities: ['Park View', 'Gated Entry'],
        status: 'AVAILABLE',
      },
    });
  }

  // Top up Software Projects up to 3
  if ((await prisma.softwareProject.count({ where: { tenantId: tenant.id } })) < 3) {
    await prisma.softwareProject.create({
      data: {
        tenantId: tenant.id,
        name: 'QuickMart OmniPOS & Retail Cloud',
        categoryId: catSaaS.id,
        categoryName: 'Enterprise SaaS Platforms',
        services: ['Next.js 15', 'NestJS', 'Redis Queue'],
        description: 'Multi-store GST barcode POS with live inventory alerts.',
        features: ['Barcode Scanner', 'Supplier Ledger', 'Auto Reorder'],
        price: 65000,
        discount: 10000,
        clientIndustry: 'Retail & Wholesale',
        status: 'LIVE_PRODUCTION',
      },
    });
  }

  // 17. Website CMS & Tenant Settings
  await prisma.websiteConfig.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: {
      tenantId: tenant.id,
      businessName: 'Golden Beauty Parlour & Kashi Service Ecosystem',
      tagline: 'Luxury Bridal Studio • Accredited Beauty Academy • Multi-Vertical Enterprise Hub',
      primaryColor: '#e11d48',
      contactPhone: '+91 9876543210',
      whatsappPhone: '+91 9876543210',
      contactEmail: 'hello@kashiservice.in',
      address: 'Lanka Chauraha, Varanasi & Bandra West Flagship, Mumbai',
      metaTitle: 'Kashi Service Ecosystem | Golden Beauty Parlour, Events, Plotting, Rent & RB Software',
      metaDescription: 'Book bridal makeovers, certified courses, wedding stages, RERA plots, commercial floors & custom Next.js/NestJS software.',
      heroHeading: 'Where Royal Bridal Craftsmanship Meets Enterprise Innovation',
      heroSubheading: '5 signature businesses unified under one luxury multi-tenant operating platform.',
      faqs: [
        { q: 'Do you offer home bridal services?', a: 'Yes! Certified stylists travel with GPS tracking and sanitized kits.' },
        { q: 'Are software internship batches open for B.Tech / MCA students?', a: 'Yes, 6-month live production cohorts with verified certificates run year-round.' },
      ],
    },
  });

  await prisma.tenantSettings.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: {
      tenantId: tenant.id,
      businessName: tenant.name,
      defaultBranchId: flagshipBranch.id,
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      currencySymbol: '₹',
      taxRate: 18,
    },
  });

  console.log('✅ Seed completed successfully!');
  console.log('   Tenant Slug      : blossom-salon');
  console.log('   SuperAdmin Login : superadmin@kashiservice.in');
  console.log('   Admin Login      : admin@gmail.com / admin@123 (also admin@blossomsalon.com)');
  console.log('   Parlour Staff    : priya@blossomsalon.com');
  console.log('   Software Staff   : aman@rbsoftware.in');
  console.log('   Parlour Student  : neha.student@goldenbeauty.in');
  console.log('   Software Intern  : aarav.intern@rbsoftware.in');
  console.log('   Customer Portal  : meera.kapoor@example.com');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

