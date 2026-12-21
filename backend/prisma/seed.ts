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

  const businessVerticals = [
    { code: 'BEAUTY', name: 'Golden Beauty Parlour', icon: 'Scissors', description: 'Beauty salon, services, appointments, POS and academy.' },
    { code: 'EVENT', name: 'Jay Gurudev Events', icon: 'PartyPopper', description: 'Event plans, bookings, crew and production.' },
    { code: 'PLOTTING', name: 'RB Plotting Office', icon: 'MapPin', description: 'Colonies, plots, bookings and installments.' },
    { code: 'RENT', name: 'Office Rent & Bijli', icon: 'Building2', description: 'Rental units, leases and electricity billing.' },
    { code: 'SOFTWARE', name: 'RB Software & Tech', icon: 'Code2', description: 'Software projects, services, courses and team.' },
    { code: 'ELECTRONICS', name: 'Electronics & Solar Shop', icon: 'Zap', description: 'Electronics inventory, orders, repairs and solar.' },
    { code: 'CONSTRUCTION', name: 'Building Construction', icon: 'HardHat', description: 'Construction projects, rates, contractors and visits.' },
    { code: 'VIDEOGRAPHY', name: 'Photo & Videography', icon: 'Camera', description: 'Photography bookings, packages and equipment.' },
    { code: 'CAR_BOOKING', name: 'Car Booking & Fleet', icon: 'Car', description: 'Vehicle bookings, fleet, drivers and categories.' },
  ];
  for (const vertical of businessVerticals) {
    await prisma.businessVertical.upsert({
      where: { code: vertical.code },
      update: { name: vertical.name, icon: vertical.icon, description: vertical.description, status: 'active' },
      create: { ...vertical, status: 'active' },
    });
  }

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
    update: {
      status: 'active',
      phone: '+91 76519 72973',
      address: {
        street: 'Nai Bazzar, Sarnath',
        city: 'Varanasi',
        state: 'Uttar Pradesh',
        country: 'India',
        pincode: '221007',
      },
    },
    create: {
      name: 'Kashi Service Ecosystem — Golden Beauty Parlour',
      slug: 'blossom-salon',
      code: 'KASHI01',
      businessType: 'multi_vertical',
      theme: 'rose_gold_glamour',
      ownerName: 'Rambabu Maurya',
      email: 'info@kashiservice.in',
      phone: '+91 76519 72973',
      address: {
        street: 'Nai Bazzar, Sarnath',
        city: 'Varanasi',
        state: 'Uttar Pradesh',
        country: 'India',
        pincode: '221007',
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
          name: 'Kashi Service Head Office — Nai Bazzar, Sarnath',
          code: 'BR-MAIN',
          phone: '+91 76519 72973',
          email: 'info@kashiservice.in',
          address: { city: 'Varanasi', line1: 'Nai Bazzar, Sarnath, Varanasi - 221007' },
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
    update: { name: 'Makeup Studio', description: 'HD, Airbrush & Bridal Signature makeup sessions', sortOrder: 1 },
    create: { tenantId: tenant.id, name: 'Makeup Studio', slug: 'bridal-makeup', icon: 'Crown', description: 'HD, Airbrush & Bridal Signature makeup sessions', sortOrder: 1 },
  });
  const catHair = await prisma.serviceCategory.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'hair-studio' } },
    update: { name: 'Hair Cutting & Styling', description: 'Precision cuts, Keratin smooth & Balayage color', sortOrder: 2 },
    create: { tenantId: tenant.id, name: 'Hair Cutting & Styling', slug: 'hair-studio', icon: 'Scissors', description: 'Precision cuts, Keratin smooth & Balayage color', sortOrder: 2 },
  });
  const catSkin = await prisma.serviceCategory.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'skin-facial' } },
    update: { name: 'Skin, Massage & Pedicure', description: '24K HydraFacial, Aroma massage & spa rituals', sortOrder: 3 },
    create: { tenantId: tenant.id, name: 'Skin, Massage & Pedicure', slug: 'skin-facial', icon: 'Sparkles', description: '24K HydraFacial, Aroma massage & spa rituals', sortOrder: 3 },
  });
  const catNailsLens = await prisma.serviceCategory.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'nails-lens-piercing' } },
    update: { name: 'Nails, Lens Setting & Ear Piercing', description: 'Nail extensions, bridal lens fitting & painless piercing', sortOrder: 4 },
    create: { tenantId: tenant.id, name: 'Nails, Lens Setting & Ear Piercing', slug: 'nails-lens-piercing', icon: 'Sparkles', description: 'Nail extensions, bridal lens fitting & painless piercing', sortOrder: 4 },
  });

  const extraDemoCodes = [
    'SRV-AIRBRUSH', 'SRV-PARTY-MKP', 'SRV-ENGAGE-MKP',
    'SRV-HAIR-UCUT', 'SRV-HAIR-VCUT', 'SRV-HAIR-LAYER', 'SRV-KERATIN', 'SRV-BALAYAGE',
    'SRV-HYDRA', 'SRV-MASSAGE', 'SRV-PEDICURE', 'SRV-MANICURE',
    'SRV-NAIL-EXT', 'SRV-LENS-SET', 'SRV-EAR-PIERCE',
  ];
  await prisma.service.deleteMany({ where: { tenantId: tenant.id, code: { in: extraDemoCodes } } });

  const serviceSeeds = [
    {
      code: 'SRV-HD-BRIDAL',
      name: 'Royal HD Bridal Signature Makeup',
      categoryId: catBridal.id,
      price: 18500,
      discountPrice: 15999,
      durationMinutes: 180,
      homeServiceAllowed: true,
      imageUrl: '/images/verticals/parlour-studio.jpg',
      description: 'Full HD waterproof bridal base, saree/lehenga draping, hair styling & floral dupatta setting.',
    },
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
            description: s.description,
            imageUrl: s.imageUrl,
            price: s.price,
            discountPrice: s.discountPrice,
            durationMinutes: s.durationMinutes,
            homeServiceAllowed: s.homeServiceAllowed,
            features: ['Imported Luxury Products', 'Senior Artist Supervision', 'Hygienic Single-Use Kit'],
          },
        }),
    );
    const optCount = await prisma.serviceOption.count({ where: { serviceId: srv.id } });
    if (optCount === 0) {
      await prisma.serviceOption.createMany({
        data: [
          { tenantId: tenant.id, serviceId: srv.id, name: 'HD Bridal Studio', price: 12500, durationMinutes: 150, description: 'Full HD base + hair & draping' },
          { tenantId: tenant.id, serviceId: srv.id, name: 'Airbrush Luxury', price: 15999, durationMinutes: 180, description: 'Waterproof Temptu Airbrush finish' },
        ],
      });
    }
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
          imageUrl: '/images/promo-presenter.jpg',
          price: 22999,
          originalPrice: 29200,
          discountPrice: 22999,
          durationMinutes: 360,
          validityDays: 90,
          customText: ['Free Bridal Trial', 'Draping & Floral Setting', 'Senior Artist Supervision'],
          options: [
            JSON.stringify({ name: 'Silver Plan', price: 18999, durationMinutes: 240 }),
            JSON.stringify({ name: 'Royal Gold Plan', price: 22999, durationMinutes: 360 }),
          ],
          homeServiceAllowed: true,
        },
      }),
  );
  await prisma.package.update({
    where: { id: bridalPkg.id },
    data: {
      imageUrl: bridalPkg.imageUrl || '/images/promo-presenter.jpg',
      customText:
        Array.isArray(bridalPkg.customText) && bridalPkg.customText.length > 0
          ? bridalPkg.customText
          : ['Free Bridal Trial', 'Draping & Floral Setting', 'Senior Artist Supervision'],
      options: [
        JSON.stringify({ name: 'Silver Plan', price: 18999, durationMinutes: 240 }),
        JSON.stringify({ name: 'Royal Gold Plan', price: 22999, durationMinutes: 360 }),
      ],
    },
  });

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

  const seededOffer = await ensureFirst(
    () => prisma.offer.findFirst({ where: { tenantId: tenant.id, name: 'Festive Bridal Trio Flash Offer' } }),
    () =>
      prisma.offer.create({
        data: {
          tenantId: tenant.id,
          name: 'Festive Bridal Trio Flash Offer',
          serviceName: createdServices[0].name,
          serviceIds: [createdServices[0].id],
          description: 'Complimentary Hair Spa + 15% savings on Bridal combos.',
          discountType: 'percentage',
          discountValue: 15,
          minimumAmount: 5000,
          validFrom: new Date(),
          validUntil: new Date(Date.now() + 30 * 86400000),
          customerType: 'PARLOUR',
          status: 'active',
        },
      }),
  );
  if (!seededOffer.serviceName || !seededOffer.validUntil) {
    await prisma.offer.update({
      where: { id: seededOffer.id },
      data: {
        serviceName: seededOffer.serviceName || createdServices[0].name,
        serviceIds: seededOffer.serviceIds?.length ? seededOffer.serviceIds : [createdServices[0].id],
        validFrom: seededOffer.validFrom || new Date(),
        validUntil: seededOffer.validUntil || new Date(Date.now() + 30 * 86400000),
        customerType: 'PARLOUR',
      },
    });
  }

  // 11. 5 Salon Inventory Products (Clean Images for Sell POS & Inventory)
  const productSeeds = [
    { sku: 'PRD-ARGAN-01', name: 'MoroccanPure 24K Argan Repair Serum', category: 'Hair Care', brand: 'Moroccanoil', costPrice: 750, sellingPrice: 1350, stockQuantity: 28, imageUrl: '/images/verticals/parlour-studio.jpg' },
    { sku: 'PRD-KERATIN-02', name: 'Schwarzkopf Keratin Smooth Mask 500ml', category: 'Hair Treatment', brand: 'Schwarzkopf', costPrice: 920, sellingPrice: 1650, stockQuantity: 19, imageUrl: '/images/promo-presenter.jpg' },
    { sku: 'PRD-BRIDAL-03', name: 'MAC Studio Fix HD Bridal Base Palette', category: 'Bridal Pro', brand: 'MAC Cosmetics', costPrice: 2800, sellingPrice: 4400, stockQuantity: 12, imageUrl: '/images/verticals/parlour-studio.jpg' },
    { sku: 'PRD-GOLD-04', name: 'O3+ Radiant 24K Gold Facial Kit', category: 'Skin Ritual', brand: 'O3+', costPrice: 1100, sellingPrice: 2100, stockQuantity: 22, imageUrl: '/images/promo-presenter.jpg' },
    { sku: 'PRD-NAIL-05', name: 'Gelish Luxury French Manicure UV Kit', category: 'Nail Studio', brand: 'Gelish', costPrice: 650, sellingPrice: 1250, stockQuantity: 35, imageUrl: '/images/verticals/parlour-studio.jpg' },
  ];
  for (const p of productSeeds) {
    const existingProd = await ensureFirst(
      () => prisma.product.findFirst({ where: { tenantId: tenant.id, sku: p.sku } }),
      () =>
        prisma.product.create({
          data: { tenantId: tenant.id, branchId: flagshipBranch.id, ...p },
        }),
    );
    if (!existingProd.imageUrl) {
      await prisma.product.update({ where: { id: existingProd.id }, data: { imageUrl: p.imageUrl } });
    }
  }

  // 11b. Ensure 1 Parlour Inquiry exists for Inquiries tab
  const existingParlourInqCount = await prisma.inquiry.count({ where: { tenantId: tenant.id } });
  if (existingParlourInqCount === 0) {
    await prisma.inquiry.create({
      data: {
        tenantId: tenant.id,
        inquiryNumber: 'INQ-PARLOUR-01',
        customerName: 'Anjali Tiwari',
        customerPhone: '9839011223',
        customerEmail: 'anjali.tiwari@example.com',
        customerAddress: 'Sarnath, Varanasi',
        serviceName: createdServices[0].name,
        preferredDate: todayStr,
        preferredTime: '11:00 AM',
        budget: '₹18,000',
        notes: 'Bridal HD makeup trial & draping inquiry for wedding next week.',
        status: 'NEW',
      },
    });
  }

  // 11c. Ensure 1 Parlour Accessory & 1 Purchase/Maintenance record exist
  const existingAccCount = await prisma.parlourAccessory.count({ where: { tenantId: tenant.id } });
  let seededChair: any = await prisma.parlourAccessory.findFirst({ where: { tenantId: tenant.id } });
  if (existingAccCount === 0) {
    seededChair = await prisma.parlourAccessory.create({
      data: {
        tenantId: tenant.id,
        name: 'Hydraulic Bridal Styling Chair (Black & Gold)',
        category: 'Salon Furniture',
        quantity: 1,
        basePrice: 12000,
        discountAmount: 1000,
        deliveryCharge: 400,
        additionalExpense: 250,
        totalCost: 11650,
        purchasedFrom: 'Kashi Salon Mart, Lahurabir Varanasi',
        description: '360-degree heavy duty hydraulic salon chair. Extra ₹250 spent on protective cover & assembly.',
        imageUrl: '/images/verticals/parlour-studio.jpg',
        purchaseDate: todayStr,
        condition: 'good',
        status: 'active',
      },
    });
  }

  const existingPurCount = await prisma.parlourPurchase.count({ where: { tenantId: tenant.id } });
  if (existingPurCount === 0) {
    await prisma.parlourPurchase.create({
      data: {
        tenantId: tenant.id,
        itemName: '18-Inch Bridal Ring Light & Spare Hydraulic Pump',
        requestType: 'BUY_ACCESSORY',
        reason: 'Old tripod ring light clamp broke; replacement needed before bridal booking.',
        linkedItemId: seededChair?.id || '',
        linkedItemName: seededChair?.name || '',
        quantity: 1,
        vendorName: 'Kashi Salon Mart, Varanasi',
        estimatedCost: 3500,
        actualCost: 0,
        discountAmount: 200,
        extraCharge: 150,
        priority: 'HIGH',
        targetDate: todayStr,
        notes: 'Check warranty card and brass screw clamp when buying.',
        status: 'PENDING',
      },
    });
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

    await prisma.eventCatalogItem.createMany({
      data: [
        {
          tenantId: tenant.id,
          itemType: 'EVENT',
          name: 'Royal Bridal Entry — Floral Phoolon Ki Chadar & Cold Pyro',
          category: 'BRIDAL_ENTRY',
          categoryName: 'Bridal Entry',
          description: '15ft floral welcome arch, 8 sparkling cold pyros, low-fog carpet & coordinated bridesmaids entry.',
          features: ['Cold Pyro SFX', 'Low Dry-Ice Fog', 'Fresh Flower Chadar'],
          rate: 28000,
          discount: 4000,
          finalPrice: 24000,
        },
        {
          tenantId: tenant.id,
          itemType: 'EVENT',
          name: 'Maharaja Groom Entry — Royal Ghodi, Dhol & Aatishbaazi',
          category: 'GROOM_ENTRY',
          categoryName: 'Groom Entry',
          description: 'LED umbrella processional lights, Nashik dhol troupe, vintage buggy & aerial cold sparklers.',
          features: ['LED Chattri Team', 'Cold Sparkler Gate', 'Brass Band / Dhol'],
          rate: 32000,
          discount: 4000,
          finalPrice: 28000,
        },
        {
          tenantId: tenant.id,
          itemType: 'EVENT',
          name: '360° Mirror Runway & Infinity Light Entry',
          category: 'MIRROR_ENTRY',
          categoryName: 'Mirror Entry & SFX',
          description: 'Acrylic reflective mirror walkway lined with warm bulb tunnels and synchronized CO2 jets.',
          features: ['Mirror Walkway Ramp', 'CO2 Paper Blasters', 'Golden Backdrop'],
          rate: 42000,
          discount: 5000,
          finalPrice: 37000,
        },
      ],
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
    update: {
      contactPhone: '+91 76519 72973',
      whatsappPhone: '+91 76519 72973',
      contactEmail: 'info@kashiservice.in',
      address: 'Nai Bazzar, Sarnath, Varanasi, Uttar Pradesh — 221007',
    },
    create: {
      tenantId: tenant.id,
      businessName: 'Golden Beauty Parlour & Kashi Service Ecosystem',
      tagline: 'Luxury Bridal Studio • Accredited Beauty Academy • 9-Vertical Kashi Service Hub',
      primaryColor: '#e11d48',
      contactPhone: '+91 76519 72973',
      whatsappPhone: '+91 76519 72973',
      contactEmail: 'info@kashiservice.in',
      address: 'Nai Bazzar, Sarnath, Varanasi, Uttar Pradesh — 221007',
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

  // 18. Vertical 6: Electronics, Electrical & Solar Shop (electronic.md)
  if ((await prisma.electronicsCategory.count({ where: { tenantId: tenant.id } })) === 0) {
    const [catInverter, catAppliance, catSolar] = await Promise.all([
      prisma.electronicsCategory.create({
        data: {
          tenantId: tenant.id,
          name: 'Inverter, Battery & Power Backup',
          slug: 'inverter-battery-power',
          verticalTag: 'ELECTRICAL',
          description: 'Pure sine-wave home UPS, tubular tall batteries & stabilizers.',
        },
      }),
      prisma.electronicsCategory.create({
        data: {
          tenantId: tenant.id,
          name: 'Split AC, Cooler & Home Appliances',
          slug: 'ac-cooler-appliances',
          verticalTag: 'APPLIANCE',
          description: '5-Star inverter ACs, desert coolers, LED TVs & refrigerators.',
        },
      }),
      prisma.electronicsCategory.create({
        data: {
          tenantId: tenant.id,
          name: 'Rooftop Solar Kits & Panels',
          slug: 'solar-rooftop-kits',
          verticalTag: 'SOLAR',
          description: 'PM Surya Ghar subsidy eligible on-grid & hybrid solar plants.',
        },
      }),
    ]);

    const p1 = await prisma.electronicsProduct.create({
      data: {
        tenantId: tenant.id,
        categoryId: catInverter.id,
        categoryName: catInverter.name,
        name: 'Luminous Zelio 1100VA + 150Ah Tall Tubular Combo',
        brand: 'Luminous',
        modelNo: 'ZELIO-1100-TT150',
        sku: 'ELC-LUM-01',
        gstRate: 18,
        purchasePrice: 15800,
        mrpPrice: 22999,
        shopPrice: 18900,
        onlinePrice: 19400,
        wholesalePrice: 17500,
        stockQty: 18,
        warehouseQty: 12,
        warrantyMonths: 36,
        deliveryCharge: 250,
        installationCharge: 400,
        specs: { capacity: '1100VA', battery: '150Ah C20 Tubular', backup: '4-6 Hours' },
      },
    });
    const p2 = await prisma.electronicsProduct.create({
      data: {
        tenantId: tenant.id,
        categoryId: catAppliance.id,
        categoryName: catAppliance.name,
        name: 'Voltas 1.5 Ton 5-Star Copper Split Inverter AC',
        brand: 'Voltas',
        modelNo: '185V-VECTRA',
        sku: 'ELC-VOL-02',
        gstRate: 28,
        purchasePrice: 31200,
        mrpPrice: 46990,
        shopPrice: 36800,
        onlinePrice: 37490,
        wholesalePrice: 35200,
        stockQty: 9,
        warehouseQty: 6,
        warrantyMonths: 12,
        deliveryCharge: 400,
        installationCharge: 1200,
        specs: { tonnage: '1.5 Ton', coil: '100% Copper', starRating: '5 Star' },
      },
    });
    await prisma.electronicsProduct.create({
      data: {
        tenantId: tenant.id,
        categoryId: catSolar.id,
        categoryName: catSolar.name,
        name: 'Tata Power 3kW On-Grid Rooftop Solar System (PM Subsidy)',
        brand: 'Tata Power Solar',
        modelNo: 'TPS-3KW-MONO',
        sku: 'SOL-TPS-03',
        gstRate: 12,
        purchasePrice: 142000,
        mrpPrice: 198000,
        shopPrice: 175000,
        onlinePrice: 178000,
        wholesalePrice: 168000,
        stockQty: 4,
        warehouseQty: 5,
        warrantyMonths: 60,
        guaranteeMonths: 300,
        installationCharge: 0,
        isSolar: true,
        subsidyEligible: true,
        solarCapacityKw: 3,
        specs: { capacityKw: '3 kW', subsidy: '₹78,000 Govt Subsidy', panelType: 'Mono-PERC Half-Cut' },
      },
    });

    await prisma.electronicsOrder.createMany({
      data: [
        {
          tenantId: tenant.id,
          orderNumber: 'ELC-ORD-1001',
          orderSource: 'ONLINE',
          customerName: 'Vikram Singh',
          customerPhone: '9839112233',
          shippingAddress: 'Sigra Colony, Varanasi',
          items: [{ productId: p1.id, name: p1.name, qty: 1, unitPrice: 19400, gstRate: 18, lineTotal: 19400 }],
          subtotal: 19400,
          gstTotal: 3492,
          deliveryFee: 250,
          installationFee: 400,
          grandTotal: 23542,
          paidAmount: 23542,
          dueAmount: 0,
          paymentMode: 'UPI',
          orderStatus: 'DELIVERED',
          deliveryStaffName: 'Ramesh Electrician',
        },
        {
          tenantId: tenant.id,
          orderNumber: 'ELC-ORD-1002',
          orderSource: 'POS_SHOP',
          customerName: 'Ananya Verma',
          customerPhone: '9918223344',
          shippingAddress: 'Lanka Road, Varanasi',
          items: [{ productId: p2.id, name: p2.name, qty: 1, unitPrice: 36800, gstRate: 28, lineTotal: 36800 }],
          subtotal: 36800,
          gstTotal: 10304,
          deliveryFee: 0,
          installationFee: 1200,
          grandTotal: 48304,
          paidAmount: 30000,
          dueAmount: 18304,
          paymentMode: 'BANK',
          orderStatus: 'OUT_FOR_DELIVERY',
          deliveryStaffName: 'Manoj AC Tech',
        },
      ],
    });

    await prisma.repairJobCard.createMany({
      data: [
        {
          tenantId: tenant.id,
          jobNumber: 'REP-9001',
          customerName: 'Prakash Pandey',
          customerPhone: '9450112233',
          deviceType: 'Split AC 1.5 Ton',
          brand: 'LG',
          modelNo: 'LS-Q18',
          problemReported: 'Low cooling & gas refill required',
          diagnosisNotes: 'Copper flare nut leak fixed + R32 gas top-up',
          technicianName: 'Manoj AC Tech',
          sparePartsCost: 1800,
          labourCharge: 700,
          totalEstimate: 2500,
          paidAmount: 2500,
          status: 'DELIVERED',
        },
        {
          tenantId: tenant.id,
          jobNumber: 'REP-9002',
          customerName: 'Sunita Devi',
          customerPhone: '9889112200',
          deviceType: 'Pure Sine Inverter',
          brand: 'Microtek',
          modelNo: 'EB-900',
          problemReported: 'Not charging battery during mains power',
          diagnosisNotes: 'MOSFET board under inspection',
          technicianName: 'Ramesh Electrician',
          isUnderWarranty: true,
          sparePartsCost: 0,
          labourCharge: 350,
          totalEstimate: 350,
          paidAmount: 0,
          status: 'REPAIRING',
        },
      ],
    });

    await prisma.solarProject.createMany({
      data: [
        {
          tenantId: tenant.id,
          leadNumber: 'SOL-5001',
          customerName: 'Dr. Ashok Mishra',
          customerPhone: '9415223344',
          address: 'Bhelupur Main Road, Varanasi',
          roofAreaSqFt: 420,
          capacityKw: 3,
          systemType: 'ON_GRID',
          panelBrand: 'Tata Power Solar Mono-PERC',
          inverterBrand: 'Tata On-Grid 3kW',
          subsidyEligible: true,
          subsidyAmount: 78000,
          quotedAmount: 175000,
          paidAmount: 85000,
          surveyDate: '2026-12-01',
          installationStatus: 'SUBSIDY_FILED',
          assignedEngineer: 'Er. Rohit Yadav',
        },
        {
          tenantId: tenant.id,
          leadNumber: 'SOL-5002',
          customerName: 'Kashi Diagnostic Centre',
          customerPhone: '9935445566',
          address: 'Durgakund, Varanasi',
          roofAreaSqFt: 950,
          capacityKw: 5,
          systemType: 'HYBRID',
          panelBrand: 'Waaree Bifacial 545W',
          inverterBrand: 'Luminous 5kW Hybrid',
          batteryCount: 4,
          subsidyEligible: false,
          subsidyAmount: 0,
          quotedAmount: 365000,
          paidAmount: 100000,
          surveyDate: '2026-12-05',
          installationStatus: 'APPROVED',
          assignedEngineer: 'Er. Rohit Yadav',
        },
      ],
    });
  }

  // 19. Vertical 7: Building Construction Consultancy (building constructin.md)
  if ((await prisma.constructionProject.count({ where: { tenantId: tenant.id } })) === 0) {
    const cProj = await prisma.constructionProject.create({
      data: {
        tenantId: tenant.id,
        projectCode: 'CON-7001',
        projectName: 'Shukla Ji 2-Floor Modern Duplex Villa',
        projectType: 'DUPLEX',
        customerName: 'Harshvardhan Shukla',
        customerPhone: '9415887766',
        siteLocation: 'Chitaipur Ring Road, Varanasi',
        plotWidthFt: 30,
        plotLengthFt: 50,
        plotAreaSqFt: 1500,
        builtUpAreaSqFt: 2400,
        roadFacing: 'North-East (Vastu Compliant)',
        floorsCount: 2,
        targetBudget: 4400000,
        quotedAmount: 4350000,
        paidAmount: 1850000,
        currentStage: 'SLAB',
        progressPct: 48,
        architectName: 'Ar. Priya Singh',
        engineerName: 'Er. Sandeep Gupta',
        nocChecklist: [
          { doc: 'VDA Map Sanction', done: true },
          { doc: 'Soil Testing Report', done: true },
          { doc: 'Structural RCC Approval', done: true },
          { doc: 'Electricity Permanent Meter NOC', done: false },
        ],
        status: 'ACTIVE',
        startDate: '2026-09-10',
        expectedEndDate: '2027-06-30',
      },
    });

    await prisma.constructionMaterialRate.createMany({
      data: [
        {
          tenantId: tenant.id,
          materialName: 'UltraTech OPC 53 Grade Cement',
          category: 'CEMENT',
          brand: 'UltraTech',
          unit: 'Bag (50kg)',
          supplierName: 'Varanasi BuildMart',
          supplierPhone: '9839001122',
          marketRate: 410,
          ourRate: 392,
          qualityGrade: 'ISI Grade A',
        },
        {
          tenantId: tenant.id,
          materialName: 'Tata Tiscon 550SD TMT Steel Bar (12mm)',
          category: 'STEEL',
          brand: 'Tata Tiscon',
          unit: 'Kg',
          supplierName: 'Kashi Iron & Steels',
          supplierPhone: '9839002233',
          marketRate: 72,
          ourRate: 68,
          qualityGrade: 'Fe-550SD Earthquake Proof',
        },
        {
          tenantId: tenant.id,
          materialName: 'Sonbhadra Washed River Sand (Balu)',
          category: 'SAND',
          brand: 'Sonbhadra Direct',
          unit: 'Cu.Ft',
          supplierName: 'Ganga Aggregates',
          marketRate: 68,
          ourRate: 62,
          qualityGrade: 'Zero Silt Fine',
        },
        {
          tenantId: tenant.id,
          materialName: 'Dalla 20mm Angular Gitti',
          category: 'GITTI',
          brand: 'Dalla Quarry',
          unit: 'Cu.Ft',
          supplierName: 'Ganga Aggregates',
          marketRate: 56,
          ourRate: 51,
          qualityGrade: 'High Crushing Strength',
        },
      ],
    });

    await prisma.siteVisitRequest.createMany({
      data: [
        {
          tenantId: tenant.id,
          visitNumber: 'SV-3001',
          projectId: cProj.id,
          customerName: 'Harshvardhan Shukla',
          customerPhone: '9415887766',
          siteLocation: 'Chitaipur Ring Road, Varanasi',
          visitType: 'STRUCTURAL_CHECK',
          visitFee: 1000,
          preferredDate: '2026-12-10',
          assignedEngineer: 'Er. Sandeep Gupta',
          inspectionNotes: 'First-floor slab steel binding inspected and approved.',
          status: 'COMPLETED',
        },
        {
          tenantId: tenant.id,
          visitNumber: 'SV-3002',
          customerName: 'Nitin Tiwari',
          customerPhone: '9795112233',
          siteLocation: 'Susuwahi BHU Gate, Varanasi',
          visitType: 'FREE_CONSULTATION',
          visitFee: 0,
          preferredDate: '2026-12-12',
          assignedEngineer: 'Ar. Priya Singh',
          inspectionNotes: 'New 1200 SqFt plot Vastu & 2D floor plan discussion.',
          status: 'SCHEDULED',
        },
      ],
    });

    await prisma.constructionContractor.createMany({
      data: [
        {
          tenantId: tenant.id,
          name: 'Rajendra Prasad (Head Rajmistri)',
          phone: '9918445566',
          trade: 'MASON',
          rateType: 'PER_SQFT',
          baseRate: 245,
          activeProjects: 2,
          totalPayable: 580000,
          totalPaid: 420000,
          rating: 4.9,
        },
        {
          tenantId: tenant.id,
          name: 'Kamlesh Sharma Electrical Works',
          phone: '9839556677',
          trade: 'ELECTRICAL',
          rateType: 'PER_SQFT',
          baseRate: 45,
          activeProjects: 3,
          totalPayable: 120000,
          totalPaid: 85000,
          rating: 4.8,
        },
      ],
    });
  }

  // 20. Vertical 8: Photography & Videography Booking (vediography.md)
  if ((await prisma.photographyPackage.count({ where: { tenantId: tenant.id } })) === 0) {
    const pkgRoyal = await prisma.photographyPackage.create({
      data: {
        tenantId: tenant.id,
        name: 'Royal Candid & 4K Wedding Cinema Collection',
        category: 'WEDDING',
        tier: 'LUXURY',
        basePrice: 95000,
        discount: 10000,
        finalPrice: 85000,
        teamSize: '2 Candid + 2 Traditional + 2 Cinematographers + 1 Drone Pilot',
        deliverables: ['4K Full Wedding Film', '3-Min Teaser Trailer', '3 Instagram Reels', '50 Sheet Canvera Luxury Album', 'Cloud Gallery Backup'],
        albumDetails: '12x36 50-Sheet Metallic Italian Box Album',
        description: 'Multi-day Haldi, Mehndi, Sangeet & Royal Shaadi coverage with Sony A7S III & Mavic 3 Drone.',
      },
    });
    await prisma.photographyPackage.createMany({
      data: [
        {
          tenantId: tenant.id,
          name: 'Ghat Pre-Wedding Drone & Reels Shoot',
          category: 'PRE_WEDDING',
          tier: 'PREMIUM',
          basePrice: 32000,
          discount: 4000,
          finalPrice: 28000,
          teamSize: '1 Candid + 1 Cinematographer + 1 Drone',
          deliverables: ['3-Min Cinematic Song', '60 Retouched Portraits', '4 Trending Reels'],
          albumDetails: '20-Sheet Coffee Table Photo Book',
          description: 'Sunrise Assi Ghat & Ramnagar Fort heritage shoot.',
        },
        {
          tenantId: tenant.id,
          name: 'Haldi, Mehndi & Sangeet Highlight Package',
          category: 'HALDI_MEHNDI',
          tier: 'BASIC',
          basePrice: 28000,
          discount: 3000,
          finalPrice: 25000,
          teamSize: '1 Photographer + 1 Videographer',
          deliverables: ['Full Event Video', 'All Edited Photos', '2 Reels'],
          albumDetails: '30-Sheet Digital Album',
          description: 'Vibrant candid coverage of pre-wedding rituals.',
        },
      ],
    });

    await prisma.photographyBooking.create({
      data: {
        tenantId: tenant.id,
        bookingNumber: 'CAM-202601',
        customerName: 'Rishabh & Kriti Wedding',
        customerPhone: '9839778899',
        brideName: 'Kriti',
        groomName: 'Rishabh',
        packageId: pkgRoyal.id,
        packageName: pkgRoyal.name,
        primaryEventDate: '2026-12-18',
        venue: 'Taj Ganges & Clark Hotel, Varanasi',
        totalAmount: 85000,
        advancePaid: 45000,
        dueAmount: 40000,
        paymentMode: 'UPI',
        functions: [
          { name: 'Haldi & Mehndi', date: '2026-12-17', slot: '10:00 AM', venue: 'Hotel Lawn' },
          { name: 'Wedding & Varmala', date: '2026-12-18', slot: '06:00 PM', venue: 'Grand Ballroom' },
        ],
        crewAssigned: [
          { name: 'Arjun Verma', role: 'Lead Candid Photographer', fee: 8000 },
          { name: 'Karan Patel', role: '4K Cinematographer', fee: 7500 },
          { name: 'Vikash Yadav', role: 'Drone Pilot', fee: 4500 },
        ],
        deliveryStatus: 'BOOKED',
        totalExpenses: 24000,
        netProfit: 61000,
        status: 'CONFIRMED',
      },
    });

    await prisma.cameraEquipment.createMany({
      data: [
        {
          tenantId: tenant.id,
          name: 'Sony Alpha A7S III Full Frame Body',
          equipmentType: 'CAMERA',
          serialNumber: 'SNY-A7S3-8842',
          brandModel: 'Sony ILCE-7SM3',
          purchaseCost: 315000,
          condition: 'EXCELLENT',
          availabilityStatus: 'AVAILABLE',
        },
        {
          tenantId: tenant.id,
          name: 'DJI Mavic 3 Pro Cine Drone',
          equipmentType: 'DRONE',
          serialNumber: 'DJI-M3P-4410',
          brandModel: 'DJI Mavic 3 Pro',
          purchaseCost: 225000,
          condition: 'EXCELLENT',
          availabilityStatus: 'AVAILABLE',
        },
        {
          tenantId: tenant.id,
          name: 'DJI Ronin RS4 Pro Gimbal',
          equipmentType: 'GIMBAL',
          serialNumber: 'DJI-RS4-1190',
          brandModel: 'Ronin RS4 Pro',
          purchaseCost: 68000,
          condition: 'GOOD',
          availabilityStatus: 'AVAILABLE',
        },
      ],
    });
  }

  // 21. Vertical 9: Car Booking & Vehicle Fleet (carbooking.md)
  if ((await prisma.vehicleCategory.count({ where: { tenantId: tenant.id } })) === 0) {
    const [catDulha, catBaraat, catLoading] = await Promise.all([
      prisma.vehicleCategory.create({
        data: {
          tenantId: tenant.id,
          name: 'Dulha & VIP Luxury Cars',
          slug: 'dulha-luxury-cars',
          usageType: 'DULHA_LUXURY',
          baseEventRate: 8500,
          perDayRate: 6500,
          perKmRate: 24,
          description: 'Decorated Honda City, Fortuner & Mercedes wedding entry fleet.',
        },
      }),
      prisma.vehicleCategory.create({
        data: {
          tenantId: tenant.id,
          name: 'Baraat SUV Fleet (Scorpio / Bolero / Ertiga)',
          slug: 'baraat-suv-fleet',
          usageType: 'BARAAT_SUV',
          baseEventRate: 3500,
          perDayRate: 3000,
          perKmRate: 16,
          description: 'AC 7-Seater & 9-Seater SUVs for family and Baraat travel.',
        },
      }),
      prisma.vehicleCategory.create({
        data: {
          tenantId: tenant.id,
          name: 'Event & Tent Loading (Pickup / Tata Magic)',
          slug: 'loading-pickup-fleet',
          usageType: 'LOADING_PICKUP',
          baseEventRate: 2200,
          perDayRate: 1800,
          perKmRate: 14,
          description: 'Commercial carriers for stage decor, mandap & electronics delivery.',
        },
      }),
    ]);

    const [vFortuner, vScorpio] = await Promise.all([
      prisma.vehicleMaster.create({
        data: {
          tenantId: tenant.id,
          categoryId: catDulha.id,
          vehicleName: 'Toyota Fortuner Legender White (Decorated)',
          vehicleNumber: 'UP65-KA-0001',
          modelYear: '2025',
          fuelType: 'Diesel',
          seatingCapacity: 7,
          isAc: true,
          decorationIncluded: true,
          ownerName: 'Kashi Royal Fleet',
          driverName: 'Santosh Tiwari',
          driverPhone: '9839123123',
          driverAllowance: 800,
          ratePerEvent: 12500,
          ratePerDay: 9500,
          ratePerKm: 32,
          insuranceExpiry: '2027-08-15',
          pucExpiry: '2027-03-01',
          status: 'AVAILABLE',
        },
      }),
      prisma.vehicleMaster.create({
        data: {
          tenantId: tenant.id,
          categoryId: catBaraat.id,
          vehicleName: 'Mahindra Scorpio-N Z8 Black',
          vehicleNumber: 'UP65-KB-4545',
          modelYear: '2024',
          fuelType: 'Diesel',
          seatingCapacity: 7,
          isAc: true,
          decorationIncluded: false,
          ownerName: 'Kashi Royal Fleet',
          driverName: 'Dinesh Yadav',
          driverPhone: '9839456456',
          driverAllowance: 500,
          ratePerEvent: 4500,
          ratePerDay: 3800,
          ratePerKm: 18,
          insuranceExpiry: '2027-05-10',
          pucExpiry: '2027-02-20',
          status: 'AVAILABLE',
        },
      }),
    ]);

    await prisma.vehicleMaster.create({
      data: {
        tenantId: tenant.id,
        categoryId: catLoading.id,
        vehicleName: 'Mahindra Bolero Pik-Up Extra Long',
        vehicleNumber: 'UP65-KT-7788',
        modelYear: '2024',
        fuelType: 'Diesel',
        seatingCapacity: 3,
        isAc: false,
        ownerName: 'Kashi Logistics',
        driverName: 'Pappu Driver',
        driverPhone: '9919334455',
        driverAllowance: 400,
        ratePerEvent: 2200,
        ratePerDay: 2000,
        ratePerKm: 14,
        status: 'AVAILABLE',
      },
    });

    await prisma.vehicleBooking.create({
      data: {
        tenantId: tenant.id,
        bookingNumber: 'CAR-202601',
        bookingSource: 'ONLINE',
        customerName: 'Rishabh & Kriti Baraat Convoy',
        customerPhone: '9839778899',
        groomOrBrideName: 'Rishabh',
        eventDate: '2026-12-18',
        returnDate: '2026-12-19',
        pickupLocation: 'Sigra Residence, Varanasi',
        dropLocation: 'Taj Ganges & Clark Hotel, Varanasi',
        bookingType: 'WEDDING',
        vehicleIds: [vFortuner.id, vScorpio.id],
        vehiclesSnapshot: [
          { vehicleId: vFortuner.id, vehicleName: vFortuner.vehicleName, driverName: 'Santosh Tiwari', startKm: 14200, endKm: 14265 },
          { vehicleId: vScorpio.id, vehicleName: vScorpio.vehicleName, driverName: 'Dinesh Yadav', startKm: 28100, endKm: 28165 },
        ],
        totalAmount: 17000,
        advancePaid: 8000,
        dueAmount: 9000,
        driverPaymentTotal: 1300,
        ownerPaymentTotal: 0,
        fuelAndTollExpenses: 2200,
        netProfit: 13500,
        status: 'CONFIRMED',
      },
    });
  }

  // 22. Vertical-wise Sample Operational Expenses for Cross-Vertical P&L
  if ((await prisma.expense.count({ where: { tenantId: tenant.id } })) === 0) {
    await prisma.expense.createMany({
      data: [
        { tenantId: tenant.id, vertical: 'PARLOUR', title: 'O3+ Bridal Kits & Consumables Restock', category: 'inventory', amount: 18500, paidTo: 'Loreal Distributor' },
        { tenantId: tenant.id, vertical: 'EVENT', title: 'Fresh Marigold & Orchid Floral Supply', category: 'flowers', amount: 12000, paidTo: 'Kashi Phool Mandi' },
        { tenantId: tenant.id, vertical: 'RENT', title: 'Common Corridor & Generator Diesel', category: 'maintenance', amount: 6500, paidTo: 'IOCL Pump' },
        { tenantId: tenant.id, vertical: 'SOFTWARE', title: 'AWS & Supabase Cloud Infrastructure', category: 'cloud', amount: 8900, paidTo: 'AWS India' },
        { tenantId: tenant.id, vertical: 'ELECTRONICS', title: 'Luminous Stock Freight & Handling', category: 'logistics', amount: 4200, paidTo: 'Gati Logistics' },
        { tenantId: tenant.id, vertical: 'CONSTRUCTION', title: 'AutoCAD Plotter Print & Soil Lab Fee', category: 'consultancy', amount: 5500, paidTo: 'GeoTech Lab' },
        { tenantId: tenant.id, vertical: 'VIDEOGRAPHY', title: 'Wedding Album Binding & Cloud Storage', category: 'editing', amount: 7500, paidTo: 'Canvera Print Hub' },
        { tenantId: tenant.id, vertical: 'CAR_BOOKING', title: 'Wedding Car Floral Garland & Diesel', category: 'fleet', amount: 3400, paidTo: 'Lanka Florist' },
      ],
    });
  }

  // Ensure extra Event Entry catalog items exist even on existing DBs
  for (const extraEvt of [
    {
      name: 'Royal Bridal Entry — Floral Phoolon Ki Chadar & Cold Pyro',
      category: 'BRIDAL_ENTRY',
      categoryName: 'Bridal Entry',
      description: '15ft floral welcome arch, 8 sparkling cold pyros, low-fog carpet & coordinated bridesmaids entry.',
      features: ['Cold Pyro SFX', 'Low Dry-Ice Fog', 'Fresh Flower Chadar'],
      rate: 28000,
      discount: 4000,
      finalPrice: 24000,
    },
    {
      name: 'Maharaja Groom Entry — Royal Ghodi, Dhol & Aatishbaazi',
      category: 'GROOM_ENTRY',
      categoryName: 'Groom Entry',
      description: 'LED umbrella processional lights, Nashik dhol troupe & aerial cold sparklers.',
      features: ['LED Chattri Team', 'Cold Sparkler Gate', 'Brass Band / Dhol'],
      rate: 32000,
      discount: 4000,
      finalPrice: 28000,
    },
    {
      name: '360° Mirror Runway & Infinity Light Entry',
      category: 'MIRROR_ENTRY',
      categoryName: 'Mirror Entry & SFX',
      description: 'Acrylic reflective mirror walkway lined with warm bulb tunnels and synchronized CO2 jets.',
      features: ['Mirror Walkway Ramp', 'CO2 Paper Blasters', 'Golden Backdrop'],
      rate: 42000,
      discount: 5000,
      finalPrice: 37000,
    },
  ]) {
    await ensureFirst(
      () => prisma.eventCatalogItem.findFirst({ where: { tenantId: tenant.id, name: extraEvt.name } }),
      () => prisma.eventCatalogItem.create({ data: { tenantId: tenant.id, itemType: 'EVENT', ...extraEvt } }),
    );
  }

  // Ensure Showcase Partner Company exists inside WebsiteConfig.extra.otherCompanies
  const webCfg = await prisma.websiteConfig.findUnique({ where: { tenantId: tenant.id } });
  const curExtra = (webCfg?.extra as Record<string, any>) || {};
  const existingPartners: any[] = Array.isArray(curExtra.otherCompanies) ? curExtra.otherCompanies : [];
  if (existingPartners.length === 0) {
    await prisma.websiteConfig.upsert({
      where: { tenantId: tenant.id },
      update: {
        extra: {
          ...curExtra,
          otherCompanies: [
            {
              id: `cmp-${Date.now()}`,
              companyName: 'Kashi Smart Home & Interiors',
              slug: 'kashi-smart-interiors',
              category: 'Interior & Smart Home Automation',
              description: 'Modular kitchens, false ceilings, architectural lighting & smart digital locks in Varanasi.',
              tagline: 'Modern Luxury Interiors • Transparent Turnkey Estimates',
              contactPhone: '+91 76519 72973',
              whatsappNumber: '+91 76519 72973',
              contactEmail: 'info@kashiservice.in',
              address: 'Nai Bazzar, Sarnath, Varanasi',
              roadAndVillage: 'Nai Bazzar Main Road, Sarnath',
              permanentLocation: 'Varanasi, Uttar Pradesh',
              pincode: '221007',
              state: 'Uttar Pradesh',
              photos: ['https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/ff91d0ed-fd38-47d5-2415-daad012c1900/l'],
              servicesOffered: [
                { id: 'int-1', name: 'Modular Kitchen & Wardrobe Turnkey', price: '145000', description: 'Soft-close Hettich hardware & marine ply.' },
                { id: 'int-2', name: 'POP False Ceiling & Warm Cove Lighting', price: '28000', description: 'Complete hall ceiling & Philips LED setup.' },
              ],
              showInDefaultServices: false,
              showOnHome: true,
              status: 'ACTIVE',
            },
          ],
        },
      },
      create: {
        tenantId: tenant.id,
        businessName: 'Kashi Service',
        extra: {
          otherCompanies: [
            {
              id: `cmp-${Date.now()}`,
              companyName: 'Kashi Smart Home & Interiors',
              slug: 'kashi-smart-interiors',
              category: 'Interior & Smart Home Automation',
              description: 'Modular kitchens, false ceilings, architectural lighting & smart digital locks in Varanasi.',
              tagline: 'Modern Luxury Interiors • Transparent Turnkey Estimates',
              contactPhone: '+91 76519 72973',
              whatsappNumber: '+91 76519 72973',
              contactEmail: 'info@kashiservice.in',
              address: 'Nai Bazzar, Sarnath, Varanasi',
              roadAndVillage: 'Nai Bazzar Main Road, Sarnath',
              permanentLocation: 'Varanasi, Uttar Pradesh',
              pincode: '221007',
              state: 'Uttar Pradesh',
              photos: ['https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/ff91d0ed-fd38-47d5-2415-daad012c1900/l'],
              servicesOffered: [
                { id: 'int-1', name: 'Modular Kitchen & Wardrobe Turnkey', price: '145000', description: 'Soft-close Hettich hardware & marine ply.' },
                { id: 'int-2', name: 'POP False Ceiling & Warm Cove Lighting', price: '28000', description: 'Complete hall ceiling & Philips LED setup.' },
              ],
              showInDefaultServices: false,
              showOnHome: true,
              status: 'ACTIVE',
            },
          ],
        },
      },
    });
  }

  // 21. Enrich Electronics (AC, Cooler, Fridge, TV, Washing, Fans), Software Redirect URLs, Plot Gallery/Videos & Multi-Floor Rent
  const [eCatAcCooling, eCatFridgeWash, eCatFansPower] = await Promise.all([
    prisma.electronicsCategory.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug: 'ac-cooling' } },
      update: {},
      create: { tenantId: tenant.id, name: 'Split AC & Desert Coolers', slug: 'ac-cooling', verticalTag: 'APPLIANCE', description: 'Inverter Split ACs, Window ACs & Heavy-Duty Desert Air Coolers.' },
    }),
    prisma.electronicsCategory.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug: 'fridge-tv-washing' } },
      update: {},
      create: { tenantId: tenant.id, name: 'Fridge, LED TV & Washing Machines', slug: 'fridge-tv-washing', verticalTag: 'APPLIANCE', description: 'Frost-Free Refrigerators, 4K Smart TVs & Semi/Front-Load Washers.' },
    }),
    prisma.electronicsCategory.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug: 'fans-stabilizer-wiring' } },
      update: {},
      create: { tenantId: tenant.id, name: 'BLDC Fans, Stabilizers & Electricals', slug: 'fans-stabilizer-wiring', verticalTag: 'ELECTRICAL', description: 'Energy-saving BLDC ceiling fans, digital AC stabilizers & modular switches.' },
    }),
  ]);

  const extraAppliances = [
    {
      sku: 'ELC-SYM-COOL-04',
      categoryId: eCatAcCooling.id,
      categoryName: eCatAcCooling.name,
      name: 'Symphony Sumo 75XL Heavy-Duty Desert Air Cooler (75L)',
      brand: 'Symphony',
      modelNo: 'SUMO-75XL',
      gstRate: 18,
      purchasePrice: 9800,
      mrpPrice: 14990,
      shopPrice: 11800,
      onlinePrice: 12200,
      stockQty: 14,
      warrantyMonths: 12,
      specs: { tankCapacity: '75 Litres', coolingArea: '450 Sq.Ft', pads: 'Aspen 3-Side Honeycomb' },
    },
    {
      sku: 'ELC-LG-FRG-05',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'LG 260L 3-Star Smart Inverter Frost-Free Double Door Fridge',
      brand: 'LG',
      modelNo: 'GL-S292RDSX',
      gstRate: 18,
      purchasePrice: 22400,
      mrpPrice: 31990,
      shopPrice: 25900,
      onlinePrice: 26490,
      stockQty: 8,
      warrantyMonths: 120,
      specs: { capacity: '260 Litres', compressor: 'Smart Inverter', door: 'Double Door' },
    },
    {
      sku: 'ELC-SAM-TV-06',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'Samsung 43" Crystal 4K UHD Smart LED Television',
      brand: 'Samsung',
      modelNo: 'UA43DUE70BKLXL',
      gstRate: 18,
      purchasePrice: 25500,
      mrpPrice: 41900,
      shopPrice: 30900,
      onlinePrice: 31500,
      stockQty: 11,
      warrantyMonths: 24,
      specs: { display: '43-Inch 4K UHD', smartOs: 'Tizen Smart TV', audio: '20W Dolby Digital' },
    },
    {
      sku: 'ELC-LG-WM-07',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'LG 7 Kg 5-Star AI Direct Drive Fully Automatic Washing Machine',
      brand: 'LG',
      modelNo: 'FHM1207SDM',
      gstRate: 18,
      purchasePrice: 23800,
      mrpPrice: 35490,
      shopPrice: 28500,
      onlinePrice: 29200,
      stockQty: 6,
      warrantyMonths: 24,
      specs: { loadType: 'Front Load 7 Kg', spinRpm: '1200 RPM', heater: 'Built-in Steam Wash' },
    },
    {
      sku: 'ELC-CRO-FAN-08',
      categoryId: eCatFansPower.id,
      categoryName: eCatFansPower.name,
      name: 'Crompton Energion HS 1200mm BLDC Remote Ceiling Fan (Pack of 2)',
      brand: 'Crompton',
      modelNo: 'ENERGION-HS-2P',
      gstRate: 18,
      purchasePrice: 4800,
      mrpPrice: 7600,
      shopPrice: 5900,
      onlinePrice: 6150,
      stockQty: 26,
      warrantyMonths: 60,
      specs: { powerConsumption: '28W BLDC Motor', sweep: '1200mm', control: 'RF Point Anywhere Remote' },
    },
    {
      sku: 'ELC-VGD-STB-09',
      categoryId: eCatFansPower.id,
      categoryName: eCatFansPower.name,
      name: 'V-Guard Digi 200 Smart Digital Voltage Stabilizer (Upto 2 Ton AC)',
      brand: 'V-Guard',
      modelNo: 'DIGI-200',
      gstRate: 18,
      purchasePrice: 3400,
      mrpPrice: 5190,
      shopPrice: 4100,
      onlinePrice: 4290,
      stockQty: 20,
      warrantyMonths: 36,
      specs: { workingRange: '140V - 300V', capacity: 'For 1.5/2.0 Ton Inverter AC', display: 'Digital LED' },
    },
    {
      sku: 'ELC-LGD-AC-10',
      categoryId: eCatAcCooling.id,
      categoryName: eCatAcCooling.name,
      name: 'LG 1.5 Ton 5-Star AI Dual Inverter Copper Split AC (RS-Q19YNZE)',
      brand: 'LG',
      modelNo: 'RS-Q19YNZE',
      gstRate: 28,
      purchasePrice: 35800,
      mrpPrice: 54990,
      shopPrice: 41900,
      onlinePrice: 42490,
      stockQty: 11,
      warrantyMonths: 12,
      specs: { capacity: '1.5 Ton 6-in-1 Convertible', condenser: '100% Ocean Black Copper', filter: 'HD Anti-Virus' },
    },
    {
      sku: 'ELC-DAI-AC-11',
      categoryId: eCatAcCooling.id,
      categoryName: eCatAcCooling.name,
      name: 'Daikin 1.8 Ton 3-Star Heavy Duty Hot & Cold Split AC',
      brand: 'Daikin',
      modelNo: 'MTKM60U',
      gstRate: 28,
      purchasePrice: 44500,
      mrpPrice: 67900,
      shopPrice: 52500,
      onlinePrice: 53400,
      stockQty: 7,
      warrantyMonths: 12,
      specs: { capacity: '1.8 Ton 572 CFM', throw: '52 Ft Dew Clean Airflow', refrigerant: 'Eco R-32' },
    },
    {
      sku: 'ELC-BLS-WIN-12',
      categoryId: eCatAcCooling.id,
      categoryName: eCatAcCooling.name,
      name: 'Blue Star 1.5 Ton 5-Star Turbo Inverter Window AC',
      brand: 'Blue Star',
      modelNo: 'IC518YNU',
      gstRate: 28,
      purchasePrice: 28500,
      mrpPrice: 42500,
      shopPrice: 33900,
      onlinePrice: 34490,
      stockQty: 10,
      warrantyMonths: 12,
      specs: { capacity: '1.5 Ton Window Fit', turboMode: 'Instant Cool', coil: 'Blue Fin Anti-Corrosive' },
    },
    {
      sku: 'ELC-SYM-TWR-13',
      categoryId: eCatAcCooling.id,
      categoryName: eCatAcCooling.name,
      name: 'Symphony Diet 3D 55i+ Tall Tower Air Cooler (With Remote)',
      brand: 'Symphony',
      modelNo: 'DIET-3D-55I',
      gstRate: 18,
      purchasePrice: 8200,
      mrpPrice: 12990,
      shopPrice: 10200,
      onlinePrice: 10600,
      stockQty: 16,
      warrantyMonths: 12,
      specs: { tankCapacity: '55 Litres', control: 'Touch Panel + Remote', filter: 'i-Pure Multistage' },
    },
    {
      sku: 'ELC-BAJ-COL-14',
      categoryId: eCatAcCooling.id,
      categoryName: eCatAcCooling.name,
      name: 'Bajaj DMH 65 Neo 65L Desert Air Cooler with Ice Chamber',
      brand: 'Bajaj',
      modelNo: 'DMH-65-NEO',
      gstRate: 18,
      purchasePrice: 7600,
      mrpPrice: 11800,
      shopPrice: 9200,
      onlinePrice: 9590,
      stockQty: 19,
      warrantyMonths: 12,
      specs: { tankCapacity: '65 Litres', throw: '90 Feet Hexacool', pump: 'DuraMarine Pump' },
    },
    {
      sku: 'ELC-WHR-FRG-15',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'Whirlpool 192L 4-Star Direct-Cool Single Door Fridge (Sapphire)',
      brand: 'Whirlpool',
      modelNo: '215-IMPC-ROY',
      gstRate: 18,
      purchasePrice: 13200,
      mrpPrice: 18990,
      shopPrice: 15800,
      onlinePrice: 16290,
      stockQty: 15,
      warrantyMonths: 120,
      specs: { capacity: '192 Litres', coolingRetention: '9 Hr During Power Cut', base: 'Built-in Drawer Stand' },
    },
    {
      sku: 'ELC-SAM-FRG-16',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'Samsung 324L 3-Star Convertible 5-in-1 Frost-Free Fridge',
      brand: 'Samsung',
      modelNo: 'RT34C4523S8',
      gstRate: 18,
      purchasePrice: 28900,
      mrpPrice: 41990,
      shopPrice: 34200,
      onlinePrice: 34900,
      stockQty: 7,
      warrantyMonths: 240,
      specs: { capacity: '324 Litres', twinCooling: 'Twin Cooling Plus', modes: '5 Convertible Modes' },
    },
    {
      sku: 'ELC-SNY-TV-17',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'Sony Bravia 55" X75L 4K Ultra HD Smart Google LED TV',
      brand: 'Sony',
      modelNo: 'KD-55X75L',
      gstRate: 28,
      purchasePrice: 46000,
      mrpPrice: 69900,
      shopPrice: 54500,
      onlinePrice: 55900,
      stockQty: 5,
      warrantyMonths: 24,
      specs: { display: '55-Inch 4K X1 Processor', sound: '20W Dolby Audio', os: 'Google TV Voice Remote' },
    },
    {
      sku: 'ELC-RED-TV-18',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'Redmi 32" F-Series HD Ready Smart Fire LED Television',
      brand: 'Redmi',
      modelNo: 'L32R8-FVIN',
      gstRate: 18,
      purchasePrice: 10200,
      mrpPrice: 19999,
      shopPrice: 12490,
      onlinePrice: 12990,
      stockQty: 22,
      warrantyMonths: 12,
      specs: { display: '32-Inch Vivid Picture', os: 'Fire OS + Alexa', ports: '2 HDMI + 2 USB' },
    },
    {
      sku: 'ELC-WHR-WM-19',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'Whirlpool 7.5 Kg 5-Star Royal Plus Semi-Automatic Washer',
      brand: 'Whirlpool',
      modelNo: 'SUPERB-ATOM-75',
      gstRate: 18,
      purchasePrice: 9400,
      mrpPrice: 14500,
      shopPrice: 11400,
      onlinePrice: 11850,
      stockQty: 13,
      warrantyMonths: 24,
      specs: { capacity: '7.5 Kg Tub', motor: '1400 RPM Turbo Dry', scrubber: 'In-Built Collar Scrubber' },
    },
    {
      sku: 'ELC-ATB-FAN-20',
      categoryId: eCatFansPower.id,
      categoryName: eCatFansPower.name,
      name: 'Atomberg Renesa 1200mm BLDC Matte Black Ceiling Fan + LED',
      brand: 'Atomberg',
      modelNo: 'RENESA-1200-MB',
      gstRate: 18,
      purchasePrice: 2950,
      mrpPrice: 5190,
      shopPrice: 3650,
      onlinePrice: 3790,
      stockQty: 32,
      warrantyMonths: 36,
      specs: { power: '28W Energy Saver', speed: '360 RPM High Air', features: 'Boost & Sleep Timer' },
    },
    {
      sku: 'ELC-RCD-GYS-21',
      categoryId: eCatFansPower.id,
      categoryName: eCatFansPower.name,
      name: 'Racold Eterno Pro 25L 5-Star Titanium Storage Water Geyser',
      brand: 'Racold',
      modelNo: 'ETERNO-PRO-25V',
      gstRate: 18,
      purchasePrice: 7800,
      mrpPrice: 12400,
      shopPrice: 9400,
      onlinePrice: 9690,
      stockQty: 14,
      warrantyMonths: 84,
      specs: { capacity: '25 Litres', tank: 'Titanium Enamel Shield', safety: 'High Pressure 8 Bar' },
    },
    {
      sku: 'ELC-KNT-RO-22',
      categoryId: eCatFridgeWash.id,
      categoryName: eCatFridgeWash.name,
      name: 'Kent Grand Plus 9L RO + UV + UF + TDS Water Purifier',
      brand: 'Kent',
      modelNo: 'KENT-11099',
      gstRate: 18,
      purchasePrice: 12600,
      mrpPrice: 20500,
      shopPrice: 15800,
      onlinePrice: 16200,
      stockQty: 11,
      warrantyMonths: 12,
      specs: { tank: '9L Storage', filtration: 'Zero Water Wastage RO+UV', output: '20 LPH' },
    },
    {
      sku: 'ELC-MKT-INV-23',
      categoryId: eCatFansPower.id,
      categoryName: eCatFansPower.name,
      name: 'Microtek Heavy Duty 1550VA Pure Sine-Wave Inverter + 180Ah Battery',
      brand: 'Microtek',
      modelNo: 'HD-1550-TT180',
      gstRate: 18,
      purchasePrice: 17900,
      mrpPrice: 26500,
      shopPrice: 21400,
      onlinePrice: 21900,
      stockQty: 9,
      warrantyMonths: 48,
      specs: { load: 'Supports 1250W Home Load', battery: '180Ah Tall Tubular', mode: 'UPS + Eco Mode' },
    },
    {
      sku: 'SOL-LOM-5KW-24',
      categoryId: eCatAcCooling.id,
      categoryName: 'Rooftop Solar Kits & Panels',
      name: 'Loom Solar 5kW Shark Bi-Facial Hybrid Rooftop Plant (Net Meter)',
      brand: 'Loom Solar',
      modelNo: 'SHARK-5KW-HYB',
      gstRate: 12,
      purchasePrice: 235000,
      mrpPrice: 315000,
      shopPrice: 279000,
      onlinePrice: 284000,
      stockQty: 4,
      warrantyMonths: 60,
      isSolar: true,
      subsidyEligible: true,
      solarCapacityKw: 5,
      specs: { capacityKw: '5 kW Bi-Facial', subsidy: 'Up to ₹78,000 Subsidy', output: '20–24 Units/Day' },
    },
  ];

  for (const ap of extraAppliances) {
    const existingProd = await prisma.electronicsProduct.findFirst({ where: { tenantId: tenant.id, sku: ap.sku } });
    if (!existingProd) {
      await prisma.electronicsProduct.create({
        data: { tenantId: tenant.id, status: 'ACTIVE', warehouseQty: 8, deliveryCharge: 250, installationCharge: 500, ...ap },
      });
    }
  }

  // Top up 2nd Approved Plotting Colony + 3 extra plots so buyer sees rich choices
  const totalColoniesCount = await prisma.colony.count({ where: { tenantId: tenant.id } });
  if (totalColoniesCount < 2) {
    const c2 = await prisma.colony.create({
      data: {
        tenantId: tenant.id,
        name: 'Sarnath Heritage Vihar Enclave',
        location: 'Nai Bazzar Link Highway, Sarnath, Varanasi',
        totalPlots: 36,
        availablePlots: 24,
        bookedPlots: 8,
        soldPlots: 4,
        pricePerSqYd: 21500,
        reraRegistration: 'UPRERA-VNS-2026-9912',
        approvedBy: 'VDA + RERA Approved',
      },
    });
    await prisma.plot.createMany({
      data: [
        {
          tenantId: tenant.id,
          colonyId: c2.id,
          number: 'S-201',
          colonyName: c2.name,
          location: c2.location,
          biswa: 1,
          sizeSqFt: 1360,
          ratePerBiswa: 3200000,
          grossPrice: 3200000,
          price: 3100000,
          roadWidth: '40 Ft Divider Road',
          dimensions: '34x40 Ft',
          frontFt: 34,
          depthFt: 40,
          facing: 'North-East Corner',
          landmark: '800m from Sarnath Chauraha & Nai Bazzar HQ',
          amenities: ['Park Facing', 'Underground Sewer', 'CCTV Main Gate', 'Immediate Registry'],
          images: ['https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/9bb4fad1-4c16-4dd7-e2e7-f95e0e02f000/l', 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/edb97fb8-aa07-4c99-3597-16f783f1ec00/l'],
          status: 'AVAILABLE',
          tokenAmount: 51000,
        },
        {
          tenantId: tenant.id,
          colonyId: c2.id,
          number: 'S-202',
          colonyName: c2.name,
          location: c2.location,
          biswa: 0.88,
          sizeSqFt: 1200,
          ratePerBiswa: 3200000,
          grossPrice: 2650000,
          price: 2580000,
          roadWidth: '30 Ft Concrete Road',
          dimensions: '30x40 Ft',
          frontFt: 30,
          depthFt: 40,
          facing: 'East Facing',
          landmark: 'Near Ring Road Crossing, Sarnath',
          amenities: ['Electricity Transformer', 'Temple & Park', 'Street Lights'],
          images: ['https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/9bb4fad1-4c16-4dd7-e2e7-f95e0e02f000/l'],
          status: 'AVAILABLE',
          tokenAmount: 51000,
        },
      ],
    });
  }

  // Top up Car Fleet & Videography Packages so every vertical offers 5+ DB choices
  const vehCount = await prisma.vehicleMaster.count({ where: { tenantId: tenant.id } });
  if (vehCount < 5) {
    await prisma.vehicleMaster.createMany({
      data: [
        {
          tenantId: tenant.id,
          vehicleName: 'Mercedes-Benz E-Class Dulha Royale Edition',
          vehicleNumber: 'UP65-DL-0001',
          seatingCapacity: 4,
          isAc: true,
          driverName: 'Rajesh Singh',
          decorationIncluded: true,
          ratePerEvent: 24000,
          ratePerDay: 18000,
          ratePerKm: 45,
          status: 'AVAILABLE',
        },
        {
          tenantId: tenant.id,
          vehicleName: 'Toyota Innova Crysta Baraat Family SUV',
          vehicleNumber: 'UP65-CR-4410',
          seatingCapacity: 7,
          isAc: true,
          driverName: 'Manoj Yadav',
          decorationIncluded: false,
          ratePerEvent: 6800,
          ratePerDay: 5200,
          ratePerKm: 18,
          status: 'AVAILABLE',
        },
        {
          tenantId: tenant.id,
          vehicleName: 'Force Urbania 17-Seater Luxury Wedding Tempo Traveller',
          vehicleNumber: 'UP65-TT-8820',
          seatingCapacity: 17,
          isAc: true,
          driverName: 'Dinesh Kumar',
          decorationIncluded: false,
          ratePerEvent: 13500,
          ratePerDay: 11000,
          ratePerKm: 32,
          status: 'AVAILABLE',
        },
      ],
    });
  }

  const matCount = await prisma.constructionMaterialRate.count({ where: { tenantId: tenant.id } });
  if (matCount < 6) {
    await prisma.constructionMaterialRate.createMany({
      data: [
        { tenantId: tenant.id, materialName: 'UltraTech Super Cement PPC', category: 'CEMENT', brand: 'UltraTech', qualityGrade: 'Grade A', unit: 'Bag (50Kg)', marketRate: 425, ourRate: 392 },
        { tenantId: tenant.id, materialName: 'Kamdhenu NXT 550D TMT Steel Bar', category: 'STEEL', brand: 'Kamdhenu', qualityGrade: 'Fe 550D', unit: 'Kg', marketRate: 76, ourRate: 69 },
        { tenantId: tenant.id, materialName: 'Sone Balu (Coarse River Sand)', category: 'SAND', brand: 'Direct Quarry', qualityGrade: 'Washed', unit: 'Cu.Ft', marketRate: 74, ourRate: 64 },
        { tenantId: tenant.id, materialName: 'Ahraura Red Avval Clay Bricks (No.1)', category: 'BRICK', brand: 'Ahraura', qualityGrade: 'Class 1', unit: '1000 Pcs', marketRate: 8400, ourRate: 7650 },
      ],
    });
  }

  // Enrich Software Projects with real redirect URLs so clicking navigates externally cleanly
  const swProjs = await prisma.softwareProject.findMany({ where: { tenantId: tenant.id } });
  for (const sp of swProjs) {
    if (!sp.redirectUrl) {
      const targetUrl = sp.name.toLowerCase().includes('medcare')
        ? 'https://kashiservice.in/software'
        : 'https://kashiservice.in/golden-beauty';
      await prisma.softwareProject.update({ where: { id: sp.id }, data: { redirectUrl: targetUrl } });
    }
  }

  // Enrich Plots with Gallery Photos + Walkthrough Video & Map Pin metadata
  const existingPlots = await prisma.plot.findMany({ where: { tenantId: tenant.id } });
  for (const pl of existingPlots) {
    const needsEnrich = !pl.images?.length || !pl.familyZone;
    if (needsEnrich) {
      await prisma.plot.update({
        where: { id: pl.id },
        data: {
          frontFt: pl.frontFt || 34,
          depthFt: pl.depthFt || 40,
          landmark: pl.landmark || '500m from Ring Road Phase 2 & Sarnath Highway',
          images: pl.images?.length
            ? pl.images
            : ['https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/9bb4fad1-4c16-4dd7-e2e7-f95e0e02f000/l', 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/edb97fb8-aa07-4c99-3597-16f783f1ec00/l'],
          familyZone: pl.familyZone || JSON.stringify({
            videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            mapUrl: 'https://www.google.com/maps/search/?api=1&query=Sarnath+Ring+Road+Varanasi',
            registryStatus: 'Immediate Freehold Registry + Dakhil-Kharij',
          }),
        },
      });
    }
  }

  // Ensure a 1st Floor Rental Floor & Available Suite exists for clear floor-by-floor view
  const floor2 = await prisma.rentalFloor.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'FLR-F1' } },
    update: {},
    create: { tenantId: tenant.id, name: 'First Floor Executive & Coaching Suites', code: 'FLR-F1', totalAreaSqFt: 4600 },
  });
  const floor2HallExists = await prisma.commercialHall.findFirst({ where: { tenantId: tenant.id, floorId: floor2.id } });
  if (!floor2HallExists) {
    await prisma.commercialHall.create({
      data: {
        tenantId: tenant.id,
        floorId: floor2.id,
        title: 'Office Suite 102 — Corner Glass Cabin & Reception',
        floorName: floor2.name,
        lengthFt: 40,
        widthFt: 30,
        heightFt: 12,
        totalCarpetSqFt: 1200,
        monthlyRent: 28000,
        securityDeposit: 56000,
        locationSpecs: 'East Facing • 40 Ft Main Commercial Road',
        landmark: 'Near Nai Bazzar Tri-Section, Sarnath',
        amenities: ['Dedicated Washroom', 'High-Speed Fiber Port', 'Separate Bijli Sub-Meter', '2W/4W Parking'],
        contactPerson: 'Rambabu Maurya',
        contactPhone: '+91 76519 72973',
        status: 'AVAILABLE_FOR_LEASE',
      },
    });
  }

  // Idempotent rich-details backfill: images, products/kits used, and multi-feature highlights
  const allParlourServices = await prisma.service.findMany({ where: { tenantId: tenant.id } });
  for (const s of allParlourServices) {
    const nm = s.name.toLowerCase();
    let productsUsed = s.productsUsed;
    let features = Array.isArray(s.features) ? s.features : [];
    let highlights = s.highlights;
    if (!productsUsed) {
      if (nm.includes('manicure') || nm.includes('pedicure')) {
        productsUsed = 'O3+ Brightening De-Tan Pack, Gelish UV Base & Top Coat, Bomb Rose Spa Salt & Sterile Disposable Tool Kit';
        features = [
          'Warm Aromatic Rose-Salt Soak & Cuticle Grooming',
          'Exfoliating Micro-Bead De-Tan Scrub Massage',
          'O3+ Brightening Skin Tan-Removal Pack',
          'Glossy French Nail Shaping & Protective Seal Coat',
          'Hydrating Vitamin-E Cream Relaxing Finish',
        ];
        highlights = 'Hygiene-first disposable kit with genuine O3+ & Gelish formulations.';
      } else if (nm.includes('bridal') || nm.includes('makeup') || nm.includes('party') || nm.includes('engagement')) {
        productsUsed = 'Temptu Silicone Airbrush, MAC Studio Fix HD, Huda Beauty Eyeshadow & Bobbi Brown Skin Primer';
        features = [
          'Deep Skin Hydration Prep & Color Correction',
          'Sweat-Proof 18–24 Hr Waterproof HD / Airbrush Base',
          '3D Faux Mink Lashes & Eye Contour Detailing',
          'Traditional Saree / Lehenga & Dupatta Pinning',
          'Jewellery Placement & Complimentary Touch-Up Tips',
        ];
        highlights = 'Authentic international luxury cosmetics applied by lead bridal stylists.';
      } else if (nm.includes('keratin') || nm.includes('balayage') || nm.includes('hair') || nm.includes('cut')) {
        productsUsed = 'Schwarzkopf Professional, L’Oréal Serie Expert & Formaldehyde-Free Keratin Elixir';
        features = [
          'Scalp & Hair Porosity Assessment Before Treatment',
          'Sulphate-Free Clarifying Wash & Deep Mask Conditioning',
          'Precision Layer / Angle Styling with Heat Protectant',
          'Frizz-Lock Serum Finish & Home Aftercare Guide',
        ];
        highlights = 'Zero harsh ammonia/formaldehyde formulas ensuring silky bouncy hair.';
      } else if (nm.includes('hydra') || nm.includes('facial') || nm.includes('massage')) {
        productsUsed = '24K Gold Collagen Peptides, Hyaluronic Hydra-Vacuum Tip, Aroma Essential Oils';
        features = [
          'Multi-Step Ultrasonic Pore Detox & Blackhead Extraction',
          'LED Photon Light Therapy for Radiant Glow',
          'Lymphatic Drainage Face & Shoulder Relaxation Massage',
          'Cooling Rubber Hydro-Jelly Soothing Mask',
        ];
        highlights = 'Medical-grade sterile nozzle tips used once per client.';
      } else {
        productsUsed = 'Gelish Soft-Gel Extension Kit, Sterilized Stud Gun & Dermatologist-Safe Aftercare Mist';
        features = [
          'Surgical-Grade Sterile Equipment & Single-Use Cartridges',
          'Custom Sizing, Alignment & Pain-Minimized Application',
          'Glossy UV-Cured Finish / Eye-Safe Lens Fitting',
          'Aftercare Instructions & Free 48-Hr Checkup',
        ];
        highlights = 'Clean clinical hygiene protocol inside private studio bays.';
      }
    }
    const imageUrl =
      s.imageUrl ||
      (nm.includes('bridal') || nm.includes('makeup') ? '/images/promo-presenter.jpg' : 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l');
    await prisma.service.update({
      where: { id: s.id },
      data: {
        imageUrl,
        productsUsed,
        highlights: highlights || 'Certified studio session using authentic salon-grade kits.',
        features: features.length ? features : ['Authentic Products Used', 'Hygienic Disposable Kit', 'Senior Artist Supervision'],
      },
    });
  }

  const allPackages = await prisma.package.findMany({ where: { tenantId: tenant.id } });
  for (const pk of allPackages) {
    await prisma.package.update({
      where: { id: pk.id },
      data: {
        imageUrl: pk.imageUrl || '/images/promo-presenter.jpg',
        products: pk.products?.length ? pk.products : ['MAC Studio Fix HD', 'Temptu Airbrush', 'O3+ 24K Gold Kit', 'Schwarzkopf Keratin Mask'],
        customText:
          Array.isArray(pk.customText) && pk.customText.length > 0
            ? pk.customText
            : ['Free Bridal Trial', 'Draping & Floral Setting', 'Senior Artist Supervision'],
      },
    });
  }

  // Ensure Parlour Gallery has at least 1 Photo in WebsiteConfig.extra.parlourGallery
  const galCfg = await prisma.websiteConfig.findUnique({ where: { tenantId: tenant.id } });
  const galExtra = (galCfg?.extra || {}) as Record<string, any>;
  if (!Array.isArray(galExtra.parlourGallery) || galExtra.parlourGallery.length === 0) {
    await prisma.websiteConfig.upsert({
      where: { tenantId: tenant.id },
      update: {
        extra: {
          ...galExtra,
          parlourGallery: [
            {
              id: 'pgal-seed-1',
              mediaType: 'PHOTO',
              title: 'Golden Beauty Signature Bridal Look',
              category: 'Bridal Makeup',
              url: '/images/verticals/parlour-studio.jpg',
              notes: 'HD Airbrush bridal makeover at Sarnath studio.',
              status: 'active',
              createdAt: new Date().toISOString(),
            },
          ],
        },
      },
      create: {
        tenantId: tenant.id,
        businessName: 'Golden Beauty Parlour',
        extra: {
          parlourGallery: [
            {
              id: 'pgal-seed-1',
              mediaType: 'PHOTO',
              title: 'Golden Beauty Signature Bridal Look',
              category: 'Bridal Makeup',
              url: '/images/verticals/parlour-studio.jpg',
              notes: 'HD Airbrush bridal makeover at Sarnath studio.',
              status: 'active',
              createdAt: new Date().toISOString(),
            },
          ],
        },
      },
    });
  }

  const allPlans = await prisma.parlourPlan.findMany({ where: { tenantId: tenant.id } });
  for (const pl of allPlans) {
    await prisma.parlourPlan.update({
      where: { id: pl.id },
      data: {
        imageUrl: pl.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l',
        features: pl.features?.length ? pl.features : ['Live Client Hands-On Practicum', 'Government/ISO Verified Certificate', 'Small Batch Mentorship', 'Salon Career & Business Setup Guidance'],
      },
    });
  }

  const allCourses = await prisma.course.findMany({ where: { tenantId: tenant.id } });
  for (const cr of allCourses) {
    if (!cr.imageUrl) {
      await prisma.course.update({
        where: { id: cr.id },
        data: {
          imageUrl: cr.vertical === 'PARLOUR' ? 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l' : 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/0b23d99f-ccaa-4090-4530-c41c69d21f00/l',
        },
      });
    }
  }

  const allEventsCatalog = await prisma.eventCatalogItem.findMany({ where: { tenantId: tenant.id } });
  for (const ev of allEventsCatalog) {
    const nm = ev.name.toLowerCase();
    const img =
      ev.imageUrl ||
      (nm.includes('bridal')
        ? '/images/events/bridal_entry_fireworks.jpg'
        : nm.includes('floral') || nm.includes('arch')
          ? '/images/events/flower_arch_tunnel.jpg'
          : nm.includes('nandi') || nm.includes('trishul')
            ? '/images/events/aadiyogi_nandi_trishul_setup.jpg'
            : '/images/events/aadiyogi_day_stage.jpg');
    await prisma.eventCatalogItem.update({
      where: { id: ev.id },
      data: { imageUrl: img },
    });
  }

  const allSwSrvs = await prisma.softwareService.findMany({ where: { tenantId: tenant.id } });
  for (const sws of allSwSrvs) {
    await prisma.softwareService.update({
      where: { id: sws.id },
      data: {
        imageUrl: sws.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/0b23d99f-ccaa-4090-4530-c41c69d21f00/l',
        approxTime: sws.approxTime || '2–6 Weeks End-to-End',
        techStack: sws.techStack || 'Next.js 15, NestJS, Prisma, PostgreSQL & Cloud CDN',
        features: sws.features?.length
          ? sws.features
          : ['Figma UI/UX Interactive Prototype', 'Scalable Cloud REST API + Auth', 'Production Admin & Client Portals', '90-Day Bug-Free SLA & Deployment'],
      },
    });
  }

  const allSwProjs = await prisma.softwareProject.findMany({ where: { tenantId: tenant.id } });
  for (const swp of allSwProjs) {
    const low = swp.name.toLowerCase();
    const isParlour = low.includes('kashi') || low.includes('parlour') || low.includes('salon');
    const isMedcare = low.includes('medcare') || low.includes('clinic');
    await prisma.softwareProject.update({
      where: { id: swp.id },
      data: {
        imageUrl:
          swp.imageUrl ||
          (isParlour
            ? 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l'
            : 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/0b23d99f-ccaa-4090-4530-c41c69d21f00/l'),
        domainName:
          swp.domainName ||
          (isParlour
            ? 'goldenbeauty.kashiservice.in'
            : isMedcare
              ? 'medcare.rbsoftware.in'
              : 'billing.rbsoftware.in'),
        hostingProvider: swp.hostingProvider || 'Next.js 15 + Tailwind CSS + NestJS Cloud',
        amcFee: Number(swp.amcFee || 0) > 0 ? swp.amcFee : 12000,
        redirectUrl:
          swp.redirectUrl ||
          (isParlour
            ? 'https://kashiservice.in/golden-beauty'
            : isMedcare
              ? 'https://kashiservice.in/software/projects'
              : 'https://kashiservice.in/software'),
      },
    });
  }

  const allElectronics = await prisma.electronicsProduct.findMany({ where: { tenantId: tenant.id } });
  for (const el of allElectronics) {
    const hay = `${el.name} ${el.categoryName} ${el.brand}`.toUpperCase();
    const matchedImage =
      el.isSolar || /SOLAR|INVERTER|BATTERY|UPS|PANEL/.test(hay)
        ? '/images/electronics/solar-hybrid.jpg'
        : /AC|AIR CONDITIONER|COOLER/.test(hay)
          ? '/images/electronics/ac-split.jpg'
          : /\bTV\b|TELEVISION|QLED|LED TV/.test(hay)
            ? '/images/electronics/smart-tv.jpg'
            : /FRIDGE|REFRIGERATOR|WASHING|WASHER|FREEZER/.test(hay)
              ? '/images/electronics/fridge-washer.jpg'
              : '/images/electronics/ro-fan.jpg';
    const currentOnline = Number(el.onlinePrice || el.shopPrice || 12000);
    const currentMrp = Number(el.mrpPrice || 0);
    const shouldRefreshImg = !el.imageUrl || el.imageUrl === 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/e4b047c7-69d8-426a-ecd0-68cd8f660900/l';
    await prisma.electronicsProduct.update({
      where: { id: el.id },
      data: {
        imageUrl: shouldRefreshImg ? matchedImage : el.imageUrl,
        mrpPrice: currentMrp > currentOnline ? currentMrp : Math.round(currentOnline * 1.25),
      },
    });
  }

  const allPhotoPkgs = await prisma.photographyPackage.findMany({ where: { tenantId: tenant.id } });
  for (const pp of allPhotoPkgs) {
    if (!pp.imageUrl) {
      await prisma.photographyPackage.update({
        where: { id: pp.id },
        data: { imageUrl: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/add108d0-702c-4591-4174-27634ca28800/l' },
      });
    }
  }

  const allVehicles = await prisma.vehicleMaster.findMany({ where: { tenantId: tenant.id } });
  for (const vh of allVehicles) {
    await prisma.vehicleMaster.update({
      where: { id: vh.id },
      data: {
        imageUrl: vh.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/e880456c-eadd-42e4-6b87-90eefcb6a000/l',
        features: vh.features?.length
          ? vh.features
          : [
              'Experienced Uniformed Chauffeur',
              vh.isAc ? 'Dual-Zone Climate AC Cabin' : 'Ventilated All-Weather Seating',
              vh.decorationIncluded ? 'Fresh Ribbon & Bridal Hood Trim Included' : 'Executive Cleaned Interior',
              'Mineral Water & Timely Venue Reporting',
            ],
      },
    });
  }

  // Ensure flagship branch names never retain legacy location strings
  await prisma.branch.updateMany({
    where: { tenantId: tenant.id, OR: [{ code: 'BR-MAIN' }, { name: { contains: 'Bandra' } }] },
    data: {
      name: 'Kashi Service Head Office — Nai Bazzar, Sarnath, Varanasi',
      phone: '+91 76519 72973',
      email: 'info@kashiservice.in',
      address: { city: 'Varanasi', line1: 'Nai Bazzar, Sarnath, Varanasi - 221007' },
    },
  });

  // Backfill rich Amazon/Flipkart-style demo records for Customer Portal (Meera Kapoor)
  const meera = await prisma.customer.findFirst({ where: { tenantId: tenant.id, phone: '9800010001' } });
  if (meera) {
    const meeraAddrCount = await prisma.customerAddress.count({ where: { tenantId: tenant.id, customerId: meera.id } });
    if (meeraAddrCount === 0) {
      await prisma.customerAddress.createMany({
        data: [
          {
            tenantId: tenant.id,
            customerId: meera.id,
            name: 'Home (Sarnath)',
            houseFlat: 'Plot 14, Shivpuri Colony',
            street: 'Nai Bazzar Road',
            area: 'Sarnath',
            city: 'Varanasi',
            state: 'Uttar Pradesh',
            pincode: '221007',
            landmark: 'Near Sarnath Museum Gate',
            instructions: 'Call on arrival for home bridal or solar delivery.',
            isDefault: true,
          },
          {
            tenantId: tenant.id,
            customerId: meera.id,
            name: 'Family Venue (Lanka)',
            houseFlat: 'B-22, Saket Nagar',
            street: 'Ravidas Gate Lane',
            area: 'Lanka',
            city: 'Varanasi',
            state: 'Uttar Pradesh',
            pincode: '221005',
            landmark: 'Opposite BHU Lanka Gate',
            isDefault: false,
          },
        ],
      });
    }

    const meeraOrdersCount = await prisma.electronicsOrder.count({
      where: { tenantId: tenant.id, customerPhone: meera.phone },
    });
    if (meeraOrdersCount === 0) {
      await prisma.electronicsOrder.createMany({
        data: [
          {
            tenantId: tenant.id,
            orderNumber: 'KSH-ELC-9001',
            orderSource: 'ONLINE',
            customerName: meera.name,
            customerPhone: meera.phone,
            customerEmail: meera.email,
            shippingAddress: 'Plot 14, Shivpuri Colony, Nai Bazzar, Sarnath, Varanasi - 221007',
            items: [{ name: 'Luminous 5kW Hybrid Solar Inverter + Lithium Bank', qty: 1, price: 68500 }],
            subtotal: 58050,
            gstTotal: 10450,
            grandTotal: 68500,
            paidAmount: 40000,
            dueAmount: 28500,
            paymentMode: 'UPI',
            orderStatus: 'OUT_FOR_DELIVERY',
            deliveryStaffName: 'Ramesh Electrical Engineer',
            notes: 'Rooftop commissioning scheduled from Kashi Electronics Desk.',
          },
          {
            tenantId: tenant.id,
            orderNumber: 'KSH-ELC-9002',
            orderSource: 'ONLINE',
            customerName: meera.name,
            customerPhone: meera.phone,
            customerEmail: meera.email,
            shippingAddress: 'B-22, Saket Nagar, Lanka, Varanasi - 221005',
            items: [{ name: 'Voltas 1.5 Ton 5-Star Inverter Split AC (Copper)', qty: 1, price: 38990 }],
            subtotal: 33042,
            gstTotal: 5948,
            grandTotal: 38990,
            paidAmount: 38990,
            dueAmount: 0,
            paymentMode: 'UPI',
            orderStatus: 'DELIVERED',
            deliveryStaffName: 'Suresh AC Technician',
            notes: 'Installed & 5-Year Compressor Warranty Registered.',
          },
        ],
      });
    }

    const meeraBillsCount = await prisma.bill.count({ where: { tenantId: tenant.id, customerId: meera.id } });
    if (meeraBillsCount === 0) {
      const meeraAppt = await prisma.appointment.findFirst({ where: { tenantId: tenant.id, customerId: meera.id } });
      await prisma.bill.create({
        data: {
          tenantId: tenant.id,
          billNumber: 'INV-KSH-9001',
          billType: 'SERVICE',
          branchId: flagshipBranch.id,
          customerId: meera.id,
          appointmentId: meeraAppt?.id,
          customerName: meera.name,
          customerPhone: meera.phone,
          billedByName: 'Priya Sharma (Senior Bridal Stylist)',
          subtotal: 13558,
          taxTotal: 2441,
          grandTotal: 15999,
          paidAmount: 15999,
          balanceAmount: 0,
          paymentStatus: 'paid',
          paymentMethod: 'UPI',
          items: {
            create: [
              {
                itemType: 'service',
                name: 'Royal HD & Airbrush Bridal Signature Package',
                quantity: 1,
                unitPrice: 13558,
                taxAmount: 2441,
                totalPrice: 15999,
              },
            ],
          },
        },
      });
    }

    const meeraEventsCount = await prisma.eventBooking.count({
      where: { tenantId: tenant.id, customerPhone: meera.phone },
    });
    if (meeraEventsCount === 0) {
      await prisma.eventBooking.create({
        data: {
          tenantId: tenant.id,
          bookingNumber: 'EVT-KSH-9001',
          customerName: meera.name,
          customerPhone: meera.phone,
          customerEmail: meera.email,
          itemName: 'Royal Haldi & Sangeet Decor + Mirror Entry',
          itemType: 'EVENT',
          eventDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
          venue: 'Kashi Lawn, Sarnath Ring Road, Varanasi',
          totalAmount: 45000,
          advancePaid: 20000,
          balanceAmount: 25000,
          paymentMode: 'UPI',
          status: 'CONFIRMED',
          notes: 'Full floral stage + cold pyro bridal entry included.',
        },
      });
    }

    const meeraFleetCount = await prisma.vehicleBooking.count({
      where: { tenantId: tenant.id, customerPhone: meera.phone },
    });
    if (meeraFleetCount === 0) {
      await prisma.vehicleBooking.create({
        data: {
          tenantId: tenant.id,
          bookingNumber: 'FLT-KSH-9001',
          bookingSource: 'ONLINE',
          customerName: meera.name,
          customerPhone: meera.phone,
          eventDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
          pickupLocation: 'Nai Bazzar, Sarnath, Varanasi',
          dropLocation: 'Taj Ganges & Ghat Ceremony, Varanasi',
          bookingType: 'WEDDING',
          totalAmount: 6500,
          advancePaid: 2500,
          dueAmount: 4000,
          status: 'CONFIRMED',
          notes: 'Chauffeur-driven Toyota Innova Crysta with Bridal Ribbon Decor.',
        },
      });
    }

    const meeraPkgCount = await prisma.packagePurchase.count({
      where: { tenantId: tenant.id, customerId: meera.id },
    });
    if (meeraPkgCount === 0) {
      const samplePkg = await prisma.package.findFirst({ where: { tenantId: tenant.id, isActive: true } });
      if (samplePkg) {
        await prisma.packagePurchase.create({
          data: {
            tenantId: tenant.id,
            customerId: meera.id,
            packageId: samplePkg.id,
            purchaseNumber: 'PKG-KSH-9001',
            packageName: samplePkg.name,
            price: samplePkg.price,
            totalServices: 6,
            usedServices: 2,
            remainingServices: 4,
            totalVisits: 6,
            validityDays: 180,
            expiryDate: new Date(Date.now() + 150 * 86400000),
            paymentMethod: 'UPI',
            paymentStatus: 'COMPLETED',
            status: 'ACTIVE',
          },
        });
      }
    }
  }

  // Backfill Student vertical separation datasets (PARLOUR vs SOFTWARE vs COMPUTER)
  const parlourCourses = await prisma.course.findMany({ where: { tenantId: tenant.id, vertical: 'PARLOUR' }, take: 2 });
  const softwareCourses = await prisma.course.findMany({ where: { tenantId: tenant.id, vertical: 'SOFTWARE' }, take: 2 });
  const computerCourses = await prisma.course.findMany({ where: { tenantId: tenant.id, vertical: 'COMPUTER' }, take: 2 });

  const ensureAssignments = async (courseId: string | undefined, items: Array<{ title: string; description: string }>) => {
    if (!courseId) return;
    const cnt = await prisma.assignment.count({ where: { tenantId: tenant.id, courseId } });
    if (cnt === 0) {
      for (const item of items) {
        await prisma.assignment.create({
          data: {
            tenantId: tenant.id,
            courseId,
            title: item.title,
            description: item.description,
            maxMarks: 100,
            dueDate: new Date(Date.now() + 10 * 86400000),
            status: 'active',
          },
        });
      }
    }
  };

  await ensureAssignments(parlourCourses[0]?.id, [
    { title: 'HD Bridal Base & Dewy Cut-Crease Practical Look', description: 'Complete full bridal face prep, color correction, and waterproof airbrush seal on live model.' },
    { title: 'Client Skin Analysis & HydraFacial Hygiene Checklist', description: 'Prepare sterilization and pre-facial allergy patch protocol report.' },
  ]);
  await ensureAssignments(softwareCourses[0]?.id, [
    { title: 'Build Multi-Tenant NestJS Auth & RBAC Middleware', description: 'Implement JWT Bearer + Cookie refresh flow with tenant isolation and unit specs.' },
    { title: 'Responsive SaaS Order Tracker & Prisma Migration PR', description: 'Ship dark/light dashboard table component and open PR against rb-kashi-erp.' },
  ]);
  await ensureAssignments(computerCourses[0]?.id, [
    { title: 'Tally Prime GSTR-1 & E-Way Bill Reconciliation Sheet', description: 'Create 25 sample GST vouchers and export GSTR-3B monthly summary.' },
    { title: 'MS Excel Pivot Payroll & Attendance Workbook', description: 'Automate PF/ESI deductions using VLOOKUP and conditional formatting.' },
  ]);

  const parlourStudent = await prisma.student.findFirst({ where: { tenantId: tenant.id, vertical: 'PARLOUR' } });
  if (parlourStudent) {
    const existingQuotas = Array.isArray(parlourStudent.serviceQuotas) ? parlourStudent.serviceQuotas : [];
    const existingProducts = Array.isArray(parlourStudent.assignedProducts) ? parlourStudent.assignedProducts : [];
    if (existingQuotas.length === 0 || existingProducts.length === 0) {
      await prisma.student.update({
        where: { id: parlourStudent.id },
        data: {
          course: parlourStudent.course || parlourCourses[0]?.name || 'Pro Bridal Makeup & Hair Couture',
          batch: parlourStudent.batch || 'Morning Beauty Studio Batch (10:00 AM - 01:00 PM)',
          serviceQuotas: existingQuotas.length
            ? existingQuotas
            : [
                { serviceName: 'HD Bridal Demo on Live Model', allowedCount: 6, usedCount: 3 },
                { serviceName: 'Hair Keratin & Layer Cut Practice', allowedCount: 10, usedCount: 6 },
                { serviceName: 'HydraFacial & De-Tan Ritual Chair', allowedCount: 8, usedCount: 5 },
              ],
          assignedProducts: existingProducts.length
            ? existingProducts
            : [
                { name: 'PAC HD Makeup Brush Roll (24 Pcs)', qty: 1, status: 'Issued' },
                { name: 'Kryolan Dermacolor Camouflage Wheel', qty: 1, status: 'Issued' },
                { name: 'Sanitized Bridal Practice Kit Bag', qty: 1, status: 'Active' },
              ],
          liveClassLogs:
            Array.isArray(parlourStudent.liveClassLogs) && parlourStudent.liveClassLogs.length
              ? parlourStudent.liveClassLogs
              : [
                  { date: new Date(Date.now() - 86400000).toISOString().slice(0, 10), topic: 'Waterproof Reception Smokey Eye', mentor: 'Priya Sharma' },
                  { date: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10), topic: 'Saree Draping & Floral Juda Pinning', mentor: 'Anjali Verma' },
                ],
        },
      });
    }
  }

  const softwareIntern = await prisma.student.findFirst({ where: { tenantId: tenant.id, vertical: 'SOFTWARE' } });
  if (softwareIntern) {
    await prisma.student.update({
      where: { id: softwareIntern.id },
      data: {
        course: softwareIntern.course || softwareCourses[0]?.name || 'Full-Stack Next.js & NestJS SaaS Engineering',
        batch: softwareIntern.batch || 'RB Engineering Sprint Squad — Cohort 2026',
        projectAssigned: softwareIntern.projectAssigned || 'Kashi Multi-Vertical SaaS ERP & Cloud Media Vault',
        githubRepo: softwareIntern.githubRepo || 'https://github.com/rbsoftware-kashi/saas-erp-intern',
        skills: softwareIntern.skills?.length ? softwareIntern.skills : ['TypeScript', 'Next.js 15', 'NestJS', 'Prisma PostgreSQL', 'Tailwind CSS'],
      },
    });
    const contractCnt = await prisma.internContract.count({ where: { tenantId: tenant.id, email: softwareIntern.email } });
    if (contractCnt === 0) {
      await prisma.internContract.create({
        data: {
          tenantId: tenant.id,
          internName: softwareIntern.name,
          phone: softwareIntern.phone,
          email: softwareIntern.email,
          college: softwareIntern.college || 'IIT (BHU) / AKTU Engineering Partner',
          degree: softwareIntern.degree || 'B.Tech Computer Science',
          stipendOrFee: 12000,
          conductRating: 'Outstanding',
          status: 'ACTIVE',
          notes: 'Sprint Track: Next.js App Router, NestJS APIs, and Production Deployments.',
        },
      });
    }
  }

  const trackStudents = await prisma.student.findMany({ where: { tenantId: tenant.id } });
  for (const st of trackStudents) {
    const attCnt = await prisma.studentAttendance.count({ where: { tenantId: tenant.id, studentId: st.id } });
    if (attCnt === 0) {
      const days = [1, 2, 3, 4, 5].map((d) => ({
        tenantId: tenant.id,
        studentId: st.id,
        branchId: st.branchId || flagshipBranch.id,
        date: new Date(Date.now() - d * 86400000).toISOString().slice(0, 10),
        hoursAttended: 3.5,
        status: 'present',
        notes: `${st.vertical} regular session verified`,
      }));
      await prisma.studentAttendance.createMany({ data: days });
    }
    const payCnt = await prisma.studentPayment.count({ where: { tenantId: tenant.id, studentId: st.id } });
    if (payCnt === 0) {
      const paidVal = Number(st.paidAmount || st.paidFee || 6500);
      await prisma.studentPayment.create({
        data: {
          tenantId: tenant.id,
          studentId: st.id,
          branchId: st.branchId || flagshipBranch.id,
          invoiceNumber: `FEE-${st.studentId}-01`,
          courseName: st.course || `${st.vertical} Certification`,
          planName: st.planName || 'Installment 1',
          amount: paidVal,
          finalAmount: paidVal,
          paymentMethod: 'UPI',
          paymentStatus: 'paid',
          notes: 'Initial academy installment verified at Sarnath Head Office.',
        },
      });
    }
  }

  const annCnt = await prisma.announcement.count({ where: { tenantId: tenant.id } });
  if (annCnt === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          title: 'Parlour Academy: Live Bridal Shoot Practical Batch — Friday 11 AM',
          content: 'All Golden Beauty Academy trainees must bring clean brush rolls & client consultation sheets at Nai Bazzar, Sarnath Studio.',
          priority: 'important',
          targetRoles: ['STUDENT', 'PARLOUR'],
        },
        {
          tenantId: tenant.id,
          branchId: flagshipBranch.id,
          title: 'RB Software & Computer Labs: Sprint Demo & Tally GST Mock Exam',
          content: 'Software interns submit GitHub PRs by Thursday 6 PM; Computer batch practical evaluation runs Friday morning.',
          priority: 'info',
          targetRoles: ['STUDENT', 'SOFTWARE', 'COMPUTER'],
        },
      ],
    });
  }

  // Backfill Birthdays & Portraits across Staff, Students & Customers + Today's Revenue & Check-In/Out Activity
  const nowRef = new Date();
  const makeBirthdayForOffset = (dayOffset: number, birthYear: number) => {
    const dt = new Date(Date.UTC(nowRef.getUTCFullYear(), nowRef.getUTCMonth(), nowRef.getUTCDate() + dayOffset));
    dt.setUTCFullYear(birthYear);
    return dt;
  };

  const allStaffMembers = await prisma.staff.findMany({ where: { tenantId: tenant.id, status: 'active' }, orderBy: { createdAt: 'asc' } });
  for (let i = 0; i < allStaffMembers.length; i++) {
    const st = allStaffMembers[i];
    await prisma.staff.update({
      where: { id: st.id },
      data: {
        photo: st.photo || '/images/avatars/staff-stylist.jpg',
        // Guarantee Staff #1 has today's birthday and others upcoming days so Master Birthday Slider shines
        dateOfBirth: i < 2 ? makeBirthdayForOffset(i === 0 ? 0 : i + 1, 1995 + (i % 4)) : st.dateOfBirth || makeBirthdayForOffset(i + 2, 1996),
      },
    });
  }

  for (let i = 0; i < trackStudents.length; i++) {
    const stu = trackStudents[i];
    const bDate = makeBirthdayForOffset(i === 0 ? 0 : (i % 5) + 1, 2002 + (i % 3));
    await prisma.student.update({
      where: { id: stu.id },
      data: {
        photo: stu.photo || '/images/avatars/student-scholar.jpg',
        dateOfBirth: i < 3 ? bDate.toISOString().slice(0, 10) : stu.dateOfBirth || bDate.toISOString().slice(0, 10),
      },
    });
  }

  const allCusts = await prisma.customer.findMany({ where: { tenantId: tenant.id }, orderBy: { createdAt: 'asc' } });
  for (let i = 0; i < allCusts.length; i++) {
    const c = allCusts[i];
    await prisma.customer.update({
      where: { id: c.id },
      data: {
        profilePhoto: c.profilePhoto || '/images/avatars/customer-vip.jpg',
        dateOfBirth: i < 2 ? makeBirthdayForOffset(i === 0 ? 0 : i + 2, 1993 + (i % 4)) : c.dateOfBirth || makeBirthdayForOffset(i + 3, 1994),
      },
    });
  }

  const todayIso = nowRef.toISOString().slice(0, 10);
  const startTodayUtc = new Date(`${todayIso}T00:00:00.000Z`);
  if (allStaffMembers.length > 0) {
    for (let i = 0; i < Math.min(allStaffMembers.length, 3); i++) {
      const st = allStaffMembers[i];
      await prisma.attendance.upsert({
        where: { tenantId_staffId_date: { tenantId: tenant.id, staffId: st.id, date: todayIso } },
        update: {},
        create: {
          tenantId: tenant.id,
          staffId: st.id,
          branchId: st.branchId,
          date: todayIso,
          checkIn: new Date(Date.now() - (5 - i) * 3600000),
          checkOut: i === 2 ? new Date(Date.now() - 1800000) : null,
          workingHours: i === 2 ? 4.5 : 5,
          status: i === 2 ? 'checked_out' : 'present',
          notes: 'Seeded daily studio shift',
        },
      });
    }
    const leaveCnt = await prisma.leave.count({ where: { tenantId: tenant.id } });
    if (leaveCnt === 0) {
      await prisma.leave.create({
        data: {
          tenantId: tenant.id,
          staffId: allStaffMembers[0].id,
          branchId: allStaffMembers[0].branchId,
          leaveType: 'casual',
          fromDate: new Date(Date.now() + 2 * 86400000),
          toDate: new Date(Date.now() + 3 * 86400000),
          days: 2,
          reason: 'Family ceremony in Varanasi',
          status: 'pending',
        },
      });
    }
  }

  // Ensure at least 1 today-dated salon appointment & paid bill so Today's Revenue & Customers always show live numbers
  if (meera && allStaffMembers.length > 0) {
    const todayApptCount = await prisma.appointment.count({ where: { tenantId: tenant.id, date: todayIso } });
    if (todayApptCount === 0) {
      await prisma.appointment.create({
        data: {
          tenantId: tenant.id,
          appointmentNumber: `APT-${todayIso.replace(/-/g, '')}-01`,
          tokenNumber: 105,
          tokenDisplay: 'B-105',
          customerId: meera.id,
          staffId: allStaffMembers[0].id,
          branchId: flagshipBranch.id,
          date: todayIso,
          scheduledStartTime: '11:30',
          scheduledEndTime: '13:00',
          actualStartTime: new Date(Date.now() - 3600000),
          totalAmount: 4500,
          paidAmount: 4500,
          status: 'working',
          queueStatus: 'IN_SERVICE',
          serviceMode: 'IN_SALON',
          notes: 'Bridal Glow HydraFacial + Hair Spa (Today Visit)',
        },
      });
    }
    const todayBillCount = await prisma.bill.count({
      where: { tenantId: tenant.id, createdAt: { gte: startTodayUtc } },
    });
    if (todayBillCount === 0) {
      await prisma.bill.create({
        data: {
          tenantId: tenant.id,
          billNumber: `INV-TODAY-${todayIso.slice(5).replace('-', '')}`,
          billType: 'SERVICE',
          branchId: flagshipBranch.id,
          customerId: meera.id,
          customerName: meera.name,
          customerPhone: meera.phone,
          billedByName: allStaffMembers[0].name,
          subtotal: 3814,
          taxTotal: 686,
          grandTotal: 4500,
          paidAmount: 4500,
          balanceAmount: 0,
          paymentStatus: 'paid',
          paymentMethod: 'UPI',
          items: {
            create: [
              {
                itemType: 'service',
                name: '24K Gold HydraFacial & Botanical Hair Spa',
                quantity: 1,
                unitPrice: 3814,
                taxAmount: 686,
                totalPrice: 4500,
              },
            ],
          },
        },
      });
    }
  }

  console.log('✅ Seed completed successfully (All 9 Verticals + 4 Portals)!');
  console.log('   Tenant Slug      : blossom-salon');
  console.log('   SuperAdmin Login : superadmin@kashiservice.in');
  console.log('   Admin Login      : admin@gmail.com / admin@123 (also admin@blossomsalon.com)');
  console.log('   Parlour Student  : neha.student@goldenbeauty.in');
  console.log('   Software Intern  : aarav.intern@rbsoftware.in');
  console.log('   Customer Portal  : meera.kapoor@example.com');
  console.log('   (Employees are managed strictly inside Admin Dashboard -> HR & Staff)');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

