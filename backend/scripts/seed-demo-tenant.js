#!/usr/bin/env node

/**
 * @file seed-demo-tenant.js
 * @description Bootstrap and seed a ready-to-use Demo Salon Tenant with Admin, Staff, Student, and Customer accounts.
 * Provides credentials for testing all portals without manual registration.
 *
 * Usage:
 *   node scripts/seed-demo-tenant.js
 *   npm run seed:demo
 */

import bcrypt from 'bcrypt';
import { connectCentralDB, disconnectCentralDB } from '../src/database/central/central.connection.js';
import { Tenant } from '../src/modules/superadmin/tenants/models/tenant.model.js';
import { SuperAdmin } from '../src/modules/auth/models/super-admin.model.js';
import { getTenantModel } from '../src/database/tenant/tenantModels.js';

export const seedDemoTenant = async () => {
  console.log('[SEED] Connecting to MongoDB...');
  await connectCentralDB();

  console.log('[SEED] Provisioning Demo Tenant: Blossom Luxury Beauty Parlour & Bridal Studio (blossom-salon)...');

  // 1. Create or Find Tenant
  let tenant = await Tenant.findOne({ slug: 'blossom-salon' });
  if (!tenant) {
    tenant = await Tenant.create({
      name: 'Blossom Luxury Beauty Parlour & Bridal Studio',
      slug: 'blossom-salon',
      code: 'BLOSSOM',
      businessType: 'parlour',
      theme: 'rose_gold_glamour',
      ownerName: 'Pooja Verma',
      email: 'admin@parlour.local',
      phone: '9876543210',
      status: 'active',
      databaseMode: 'shared',
      limits: {
        maxStaff: 50,
        maxBranches: 10,
        maxAppointmentsMonthly: 1000,
      },
    });
    console.log('[SEED] Tenant created:', tenant.name, `(${tenant._id})`);
  } else {
    tenant.name = 'Blossom Luxury Beauty Parlour & Bridal Studio';
    tenant.status = 'active';
    console.log('[SEED] Existing tenant found:', tenant.name, `(${tenant._id})`);
  }

  tenant.storageConfig = {
    allowCustomCloudflare: true,
    provider: 'platform_default',
  };
  tenant.domainAccess = {
    customDomainAllowed: true,
    isDomainActive: true,
    restrictedMessage: 'Connect to Super Admin for access to your website portal.',
  };
  tenant.databaseConfig = {
    ...tenant.databaseConfig,
    allowCustomDatabase: true,
    connectionStatus: 'connected',
  };
  tenant.securityConfig = {
    ipWhitelistEnabled: false,
    whitelistedIps: ['127.0.0.1', '::1'],
    whiteLabelEnabled: true,
  };
  await tenant.save();

  const tenantId = tenant._id.toString();
  const fakeReq = { tenantId, tenant };

  // 2. Models
  const BranchModel = getTenantModel(fakeReq, 'Branch');
  const TenantUserModel = getTenantModel(fakeReq, 'TenantUser');
  const StaffModel = getTenantModel(fakeReq, 'Staff');
  const StudentModel = getTenantModel(fakeReq, 'Student');
  const CustomerModel = getTenantModel(fakeReq, 'Customer');
  const CategoryModel = getTenantModel(fakeReq, 'ServiceCategory');
  const ServiceModel = getTenantModel(fakeReq, 'Service');
  const PackageModel = getTenantModel(fakeReq, 'Package');
  const CouponModel = getTenantModel(fakeReq, 'Coupon');
  const ProductModel = getTenantModel(fakeReq, 'Product');
  const CourseModel = getTenantModel(fakeReq, 'Course');
  const AppointmentModel = getTenantModel(fakeReq, 'Appointment');

  // 3. Seed Default Branch
  let branch = await BranchModel.findOne({ tenantId, isMain: true });
  if (!branch) {
    branch = await BranchModel.create({
      tenantId,
      name: 'Main Flagship Sanctuary - Bandra West',
      code: 'BLOSSOM-01',
      isMain: true,
      isDefault: true,
      status: 'active',
      phone: '9876543210',
      email: 'bandra@blossom.com',
      address: {
        street: '12 Linking Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        postalCode: '400050',
      },
    });
    console.log('[SEED] Branch created:', branch.name);
  }

  // Common Salt & Hashes
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash('Password@123', salt);
  const altAdminPasswordHash = await bcrypt.hash('Admin@123', salt);
  const staffPasswordHash = await bcrypt.hash('Staff@123', salt);
  const studentPasswordHash = await bcrypt.hash('Student@123', salt);
  const customerPasswordHash = await bcrypt.hash('Customer@123', salt);

  // 4. Seed Tenant Admin Users (Both admin@parlour.local and admin@blossom.com)
  const adminEmails = ['admin@parlour.local', 'admin@blossom.com'];
  for (const email of adminEmails) {
    let adminUser = await TenantUserModel.findOne({ tenantId, email });
    if (!adminUser) {
      adminUser = await TenantUserModel.create({
        tenantId,
        name: 'Master Salon Director',
        email,
        username: email.split('@')[0],
        phone: '9876543210',
        passwordHash: adminPasswordHash,
        role: 'ADMIN',
        status: 'active',
        branchId: branch._id,
        allowedBranches: [branch._id],
      });
      console.log(`[SEED] Tenant Admin User created: ${email}`);
    } else {
      adminUser.passwordHash = adminPasswordHash;
      adminUser.status = 'active';
      adminUser.branchId = branch._id;
      adminUser.allowedBranches = [branch._id];
      await adminUser.save();
      console.log(`[SEED] Tenant Admin User updated: ${email}`);
    }
  }

  // 5. Seed Staff Users & Full Parlour Staff Team
  const parlourStaffMembers = [
    {
      name: 'Suman Sharma',
      email: 'suman@blossom.com',
      username: 'suman_bridal',
      phone: '9876543201',
      designation: 'Senior Bridal Makeup Head & Cosmetologist',
      salary: 28000,
      gender: 'female',
      rating: 4.95,
      photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    },
    {
      name: 'Priya Patel',
      email: 'priya@blossom.com',
      username: 'priya_nail',
      phone: '9876543202',
      designation: 'Nail Art Specialist & Hair Stylist',
      salary: 24000,
      gender: 'female',
      rating: 4.88,
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
    {
      name: 'Rekha Maurya',
      email: 'rekha@blossom.com',
      username: 'rekha_spa',
      phone: '9876543203',
      designation: 'Skin Aesthetician & Spa Director',
      salary: 35000,
      gender: 'female',
      rating: 5.0,
      photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    },
    {
      name: 'Aarti Gupta',
      email: 'aarti@blossom.com',
      username: 'aarti_drape',
      phone: '9876543204',
      designation: 'Draping & Mehendi Artist',
      salary: 20000,
      gender: 'female',
      rating: 4.85,
      photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    },
    {
      name: 'Pooja Singh',
      email: 'pooja@blossom.com',
      username: 'pooja_asst',
      phone: '9876543205',
      designation: 'Junior Beautician & Academy Assistant',
      salary: 16000,
      gender: 'female',
      rating: 4.75,
      photo: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150',
    },
    {
      name: 'Rhea Sen',
      email: 'staff@blossom.com',
      username: 'rhea_stylist',
      phone: '9876543211',
      designation: 'Senior Creative Hair Stylist & Aesthetician',
      salary: 25000,
      gender: 'female',
      rating: 4.9,
      targetBusiness: 'PARLOUR',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    },
    {
      name: 'Aman Verma',
      email: 'aman.dev@kashiservice.com',
      username: 'aman_dev',
      phone: '9839188001',
      designation: 'Senior Full-Stack Cloud Engineer & Tech Lead',
      salary: 65000,
      gender: 'male',
      rating: 4.98,
      targetBusiness: 'SOFTWARE',
      photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    },
  ];

  for (const st of parlourStaffMembers) {
    let staffUser = await TenantUserModel.findOne({ tenantId, email: st.email });
    if (!staffUser) {
      staffUser = await TenantUserModel.create({
        tenantId,
        name: st.name,
        email: st.email,
        username: st.username,
        phone: st.phone,
        passwordHash: staffPasswordHash,
        role: 'STAFF',
        userType: 'STAFF',
        targetBusiness: st.targetBusiness || 'PARLOUR',
        status: 'active',
        branchId: branch._id,
      });
    } else {
      staffUser.passwordHash = staffPasswordHash;
      staffUser.role = 'STAFF';
      staffUser.userType = 'STAFF';
      staffUser.targetBusiness = st.targetBusiness || 'PARLOUR';
      staffUser.status = 'active';
      await staffUser.save();
    }

    let staffProfile = await StaffModel.findOne({ tenantId, email: st.email });
    if (!staffProfile) {
      staffProfile = await StaffModel.create({
        tenantId,
        userId: staffUser._id,
        branchId: branch._id,
        name: st.name,
        designation: st.designation,
        phone: st.phone,
        email: st.email,
        salary: st.salary,
        gender: st.gender,
        status: 'active',
        rating: st.rating,
        photo: st.photo,
      });
      console.log('[SEED] Staff profile created:', staffProfile.name, 'Salary: ₹' + st.salary);
    } else {
      staffProfile.salary = st.salary;
      staffProfile.designation = st.designation;
      staffProfile.photo = st.photo;
      await staffProfile.save();
    }
  }

  // 6. Seed Student User & Profile
  let studentUser = await TenantUserModel.findOne({ tenantId, email: 'student@blossom.com' });
  if (!studentUser) {
    studentUser = await TenantUserModel.create({
      tenantId,
      name: 'Ananya Gupta',
      email: 'student@blossom.com',
      username: 'ananya_academy',
      phone: '9876543212',
      passwordHash: studentPasswordHash,
      role: 'STUDENT',
      status: 'active',
      branchId: branch._id,
    });
  }
  let studentProfile = await StudentModel.findOne({ tenantId, email: 'student@blossom.com' });
  if (!studentProfile) {
    studentProfile = await StudentModel.create({
      tenantId,
      userId: studentUser._id,
      branchId: branch._id,
      studentId: 'STU-2026-001',
      admissionNumber: 'ADM-001',
      name: 'Ananya Gupta',
      phone: '9876543212',
      email: 'student@blossom.com',
      status: 'active',
      enrolledAt: new Date(),
    });
    console.log('[SEED] Student profile created:', studentProfile.name);
  }

  // 6b. Seed Initial DB Course Materials
  const CourseMaterialModel = getTenantModel(fakeReq, 'CourseMaterial');
  const existingMaterialCount = await CourseMaterialModel.countDocuments({ tenantId });
  if (existingMaterialCount === 0) {
    await CourseMaterialModel.create([
      {
        tenantId,
        title: 'Master Bridal HD Airbrush & Hair Artistry Complete Syllabus PDF',
        category: 'Syllabus',
        type: 'pdf',
        fileName: 'Bridal_HD_Airbrush_Course_Syllabus_2026.pdf',
        fileSize: '2.4 MB',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        description: 'Official 2026 Golden Beauty Parlour Academy curriculum syllabus covering skin prep, airbrush techniques, and bridal hairstyling modules.',
        uploadedBy: 'Master Admin',
        isDownloadable: true,
        visibility: 'all',
      },
      {
        tenantId,
        title: 'Skin Anatomy & Derma Facial Treatment Guide Chart',
        category: 'Study Notes',
        type: 'image',
        fileName: 'Skin_Anatomy_Facial_Treatment_Chart.jpg',
        fileSize: '1.2 MB',
        fileUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80',
        description: 'Visual reference chart for skin layers, cleansing strokes, and massage points for students.',
        uploadedBy: 'Master Admin',
        isDownloadable: true,
        visibility: 'all',
      },
    ]);
    console.log('[SEED] Initial Course materials seeded in DB');
  }

  // 7. Seed Customer Profile
  let customerProfile = await CustomerModel.findOne({ tenantId, phone: '9876543210' });
  if (!customerProfile) {
    customerProfile = await CustomerModel.create({
      tenantId,
      customerNumber: 'CUST-1001',
      name: 'Priya Sharma',
      phone: '9876543210',
      email: 'customer@blossom.com',
      passwordHash: customerPasswordHash,
      gender: 'female',
      preferredBranch: branch._id,
      status: 'ACTIVE',
      totalVisits: 3,
      totalSpent: 4500,
    });
    console.log('[SEED] Customer profile created:', customerProfile.name);
  }

  // 8. Seed Service Categories & Services
  const catNames = [
    { name: 'Hair Care & Styling', slug: 'hair-care', icon: '✂️' },
    { name: 'Skin & Organic Facials', slug: 'skin-facials', icon: '✨' },
    { name: 'Bridal & Party Makeover', slug: 'bridal-makeover', icon: '💄' },
    { name: 'Spa & Body Rejuvenation', slug: 'spa-body', icon: '🌿' },
  ];

  const createdCats = [];
  for (const c of catNames) {
    let catDoc = await CategoryModel.findOne({ tenantId, name: c.name });
    if (!catDoc) {
      catDoc = await CategoryModel.create({
        tenantId,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
        status: 'active',
        isActive: true,
      });
    }
    createdCats.push(catDoc);
  }

  const sampleServices = [
    {
      name: 'Signature Silk Blowout & Keratin Wash',
      categoryId: createdCats[0]._id,
      price: 1500,
      durationMinutes: 45,
      description: 'Luxe hair spa wash with organic Moroccan argan oil blowdry.',
    },
    {
      name: 'Gold Glow Radiance Facial',
      categoryId: createdCats[1]._id,
      price: 2500,
      durationMinutes: 60,
      description: '24K gold active botanical facial for instant party brightness.',
    },
    {
      name: 'Royal Bridal Couture Makeover',
      categoryId: createdCats[2]._id,
      price: 12000,
      durationMinutes: 180,
      description: 'HD Bridal makeup with jewelry setting, draping, and hair styling.',
    },
    {
      name: 'Aromatherapy Balinese Deep Tissue Massage',
      categoryId: createdCats[3]._id,
      price: 3200,
      durationMinutes: 60,
      description: 'Stress-relief massage with essential organic lavender oils.',
    },
  ];

  for (const s of sampleServices) {
    let sDoc = await ServiceModel.findOne({ tenantId, name: s.name });
    if (!sDoc) {
      await ServiceModel.create({
        tenantId,
        branchId: branch._id,
        ...s,
        isActive: true,
      });
      console.log(`[SEED] Service created: ${s.name}`);
    }
  }

  // 9. Seed Sample Package & Coupon
  let samplePkg = await PackageModel.findOne({ tenantId, name: 'Pre-Bridal Glow Ritual Package' });
  if (!samplePkg) {
    await PackageModel.create({
      tenantId,
      branchId: branch._id,
      name: 'Pre-Bridal Glow Ritual Package',
      description: 'Complete 5-stage pre-wedding glow treatments across 3 sessions.',
      price: 8500,
      originalPrice: 12000,
      validityDays: 90,
      status: 'active',
      isActive: true,
    });
    console.log('[SEED] Package created: Pre-Bridal Glow Ritual Package');
  }

  let sampleCoupon = await CouponModel.findOne({ tenantId, code: 'GLOW20' });
  if (!sampleCoupon) {
    await CouponModel.create({
      tenantId,
      code: 'GLOW20',
      description: '20% Flat Discount on all salon rituals above ₹2000',
      discountType: 'percentage',
      discountValue: 20,
      minimumAmount: 2000,
      maximumDiscount: 1000,
      status: 'active',
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    });
    console.log('[SEED] Coupon created: GLOW20');
  }

  // 10. Seed 5 Retail Products for Parlour POS & Inventory
  const sampleProducts = [
    {
      name: "L'Oréal Professionnel Serie Expert Absolut Repair Mask 500ml",
      sku: 'SKU-HAIR-001',
      barcode: '8901234567890',
      category: 'Hair Care',
      brand: "L'Oréal Professionnel",
      description: 'Deep nourishing hair repair treatment mask infused with Gold Quinoa and Wheat Protein.',
      costPrice: 650,
      sellingPrice: 1150,
      stockQuantity: 45,
      minStockAlert: 10,
      unit: 'pcs',
      status: 'active',
    },
    {
      name: 'MAC Studio Fix Fluid SPF 15 Foundation (NC25) 30ml',
      sku: 'SKU-MAKEUP-002',
      barcode: '8901234567891',
      category: 'Bridal & Makeup',
      brand: 'MAC Cosmetics',
      description: '24-hour long-wear matte finish foundation with oil control and flawless camera coverage.',
      costPrice: 2200,
      sellingPrice: 3600,
      stockQuantity: 28,
      minStockAlert: 8,
      unit: 'pcs',
      status: 'active',
    },
    {
      name: 'O3+ Bridal Oxygen Glowing Facial Kit with Micro-Derma Dermabasion',
      sku: 'SKU-SKIN-003',
      barcode: '8901234567892',
      category: 'Skin Care',
      brand: 'O3+ Professional',
      description: 'Complete 10-step bridal radiance and whitening salon facial treatment box.',
      costPrice: 1400,
      sellingPrice: 2850,
      stockQuantity: 34,
      minStockAlert: 6,
      unit: 'pcs',
      status: 'active',
    },
    {
      name: 'Moroccanoil Original Treatment Argan Oil 100ml',
      sku: 'SKU-SPA-004',
      barcode: '8901234567893',
      category: 'Hair Spa',
      brand: 'Moroccanoil',
      description: 'Ultra-light conditioning argan oil serum for instant silkiness and frizz-free finish.',
      costPrice: 2100,
      sellingPrice: 3400,
      stockQuantity: 19,
      minStockAlert: 5,
      unit: 'pcs',
      status: 'active',
    },
    {
      name: 'Streax Professional Canvoline Straightening & Neutralizing Cream Kit',
      sku: 'SKU-CHEM-005',
      barcode: '8901234567894',
      category: 'Chemical Treatments',
      brand: 'Streax Professional',
      description: 'Professional rebonding and smoothening intense shine salon duo kit.',
      costPrice: 750,
      sellingPrice: 1450,
      stockQuantity: 40,
      minStockAlert: 10,
      unit: 'pcs',
      status: 'active',
    },
  ];

  for (const prod of sampleProducts) {
    let pDoc = await ProductModel.findOne({ tenantId, sku: prod.sku });
    if (!pDoc) {
      await ProductModel.create({
        tenantId,
        branchId: branch._id,
        ...prod,
      });
      console.log(`[SEED] Product created: ${prod.name}`);
    }
  }

  // 11. Seed 5 Parlour Academy Students
  const parlourStudents = [
    {
      name: 'Pooja Tiwari',
      email: 'pooja.academy@gmail.com',
      phone: '9839188011',
      studentId: 'ACAD-2026-001',
      admissionNumber: 'ADM-26-001',
      course: 'Advanced Bridal HD Artistry & Styling Masterclass',
      totalAmount: 35000,
      paidAmount: 25000,
      status: 'active',
      notes: 'Specializes in Airbrush makeup and bridal hair updos.',
    },
    {
      name: 'Kavita Verma',
      email: 'kavita.beauty@gmail.com',
      phone: '9839188012',
      studentId: 'ACAD-2026-002',
      admissionNumber: 'ADM-26-002',
      course: 'Complete Cosmetology & Skin Aesthetics Diploma',
      totalAmount: 48000,
      paidAmount: 48000,
      status: 'active',
      notes: 'Top scorer in facial massage pressure point practicals.',
    },
    {
      name: 'Rupal Singh',
      email: 'rupal.glam@gmail.com',
      phone: '9839188013',
      studentId: 'ACAD-2026-003',
      admissionNumber: 'ADM-26-003',
      course: 'Nail Art, Extensions & Gel Polish Architecture',
      totalAmount: 22000,
      paidAmount: 15000,
      status: 'active',
      notes: 'Excellent precision in 3D acrylic sculpting.',
    },
    {
      name: 'Neha Pandey',
      email: 'neha.salon@gmail.com',
      phone: '9839188014',
      studentId: 'ACAD-2026-004',
      admissionNumber: 'ADM-26-004',
      course: 'Hair Chemical Rebonding, Balayage & Botoplex Tech',
      totalAmount: 38000,
      paidAmount: 20000,
      status: 'active',
      notes: 'Hands-on practice on ombre highlights and keratin.',
    },
    {
      name: 'Shweta Mishra',
      email: 'shweta.bridal@gmail.com',
      phone: '9839188015',
      studentId: 'ACAD-2026-005',
      admissionNumber: 'ADM-26-005',
      course: 'Traditional Rajasthani & Arabic Mehendi & Draping',
      totalAmount: 18000,
      paidAmount: 18000,
      status: 'active',
      notes: 'Awarded fastest bridal saree draper of the semester.',
    },
  ];

  for (const stu of parlourStudents) {
    let stuUser = await TenantUserModel.findOne({ tenantId, email: stu.email });
    if (!stuUser) {
      stuUser = await TenantUserModel.create({
        tenantId,
        name: stu.name,
        email: stu.email,
        phone: stu.phone,
        passwordHash: studentPasswordHash,
        role: 'STUDENT',
        userType: 'STUDENT',
        targetBusiness: 'PARLOUR',
        status: 'active',
        branchId: branch._id,
      });
    }

    let stuDoc = await StudentModel.findOne({ tenantId, studentId: stu.studentId });
    if (!stuDoc) {
      await StudentModel.create({
        tenantId,
        userId: stuUser._id,
        branchId: branch._id,
        studentId: stu.studentId,
        admissionNumber: stu.admissionNumber,
        name: stu.name,
        email: stu.email,
        phone: stu.phone,
        course: stu.course,
        totalAmount: stu.totalAmount,
        paidAmount: stu.paidAmount,
        status: stu.status,
        notes: stu.notes,
        joiningDate: new Date(),
      });
      console.log(`[SEED] Parlour Student created: ${stu.name}`);
    }
  }

  // 12. Seed 5 Software Tech Interns & Trainees
  const softwareInterns = [
    {
      name: 'Aditya Srivastava',
      email: 'aditya.dev@gmail.com',
      phone: '9839188776',
      studentId: 'DEV-INT-001',
      admissionNumber: 'INTERN-26-001',
      course: 'Full-Stack MERN Architecture & Microservices',
      totalAmount: 0,
      paidAmount: 0,
      status: 'active',
      notes: 'IIT (BHU) B.Tech CS 3rd Yr. Building React 19 micro-frontends and Redis caching.',
    },
    {
      name: 'Sneha Kumari',
      email: 'sneha.cloud@gmail.com',
      phone: '9839188777',
      studentId: 'DEV-INT-002',
      admissionNumber: 'INTERN-26-002',
      course: 'Python Generative AI, LangChain & LLM Agent Engineering',
      totalAmount: 0,
      paidAmount: 0,
      status: 'active',
      notes: 'NIT Allahabad B.Tech IT 4th Yr. Integrating RAG vectors with Qdrant.',
    },
    {
      name: 'Mohit Sharma',
      email: 'mohit.dev@gmail.com',
      phone: '9839188778',
      studentId: 'DEV-INT-003',
      admissionNumber: 'INTERN-26-003',
      course: 'DevOps, Docker, Kubernetes & AWS Serverless Pipelines',
      totalAmount: 0,
      paidAmount: 0,
      status: 'active',
      notes: 'Kashi Institute B.Tech CS 3rd Yr. Managing GitHub Actions CI/CD and Helm charts.',
    },
    {
      name: 'Anjali Patel',
      email: 'anjali.frontend@gmail.com',
      phone: '9839188779',
      studentId: 'DEV-INT-004',
      admissionNumber: 'INTERN-26-004',
      course: 'React 19, Next.js 15 & High-Performance UI/UX Systems',
      totalAmount: 0,
      paidAmount: 0,
      status: 'active',
      notes: 'BBD Lucknow MCA 2nd Yr. Specializing in Tailwind CSS and state sync.',
    },
    {
      name: 'Vikas Maurya',
      email: 'vikas.backend@gmail.com',
      phone: '9839188780',
      studentId: 'DEV-INT-005',
      admissionNumber: 'INTERN-26-005',
      course: 'Distributed Database Systems, MongoDB Sharding & Postgres SQL',
      totalAmount: 0,
      paidAmount: 0,
      status: 'active',
      notes: 'AKTU B.Tech CS 4th Yr. Index profiling and transaction safety.',
    },
  ];

  for (const intern of softwareInterns) {
    let internUser = await TenantUserModel.findOne({ tenantId, email: intern.email });
    if (!internUser) {
      internUser = await TenantUserModel.create({
        tenantId,
        name: intern.name,
        email: intern.email,
        phone: intern.phone,
        passwordHash: studentPasswordHash,
        role: 'STUDENT',
        userType: 'STUDENT',
        targetBusiness: 'SOFTWARE',
        status: 'active',
        branchId: branch._id,
      });
    }

    let internDoc = await StudentModel.findOne({ tenantId, studentId: intern.studentId });
    if (!internDoc) {
      await StudentModel.create({
        tenantId,
        userId: internUser._id,
        branchId: branch._id,
        studentId: intern.studentId,
        admissionNumber: intern.admissionNumber,
        name: intern.name,
        email: intern.email,
        phone: intern.phone,
        course: intern.course,
        totalAmount: intern.totalAmount,
        paidAmount: intern.paidAmount,
        status: intern.status,
        notes: intern.notes,
        joiningDate: new Date(),
      });
      console.log(`[SEED] Software Intern created: ${intern.name}`);
    }
  }

  // 13. Seed 5 Software Tech Courses ("Kya Course Padhana Hai")
  const softwareCourses = [
    {
      code: 'DEV-MERN-101',
      name: 'Full-Stack MERN Architecture & Enterprise Cloud Microservices',
      category: 'Software Engineering',
      duration: 6,
      durationUnit: 'months',
      totalClasses: 72,
      fee: 28000,
      skills: ['React 19', 'Node.js', 'Express.js', 'MongoDB Aggregations', 'JWT Security', 'Docker'],
      description: 'Industry-standard enterprise software development with microservices, Redis caching, and real-time sockets.',
      status: 'active',
    },
    {
      code: 'DEV-AI-201',
      name: 'Generative AI Engineering, RAG Pipelines & Autonomous Agents',
      category: 'Artificial Intelligence',
      duration: 4,
      durationUnit: 'months',
      totalClasses: 48,
      fee: 35000,
      skills: ['Python 3.12', 'LangChain', 'Llama 3', 'Qdrant Vector DB', 'OpenAI API', 'Hugging Face'],
      description: 'Hands-on production AI engineering: building embeddings, multi-agent frameworks, and vector search retrieval systems.',
      status: 'active',
    },
    {
      code: 'DEV-NEXT-301',
      name: 'Next.js 15 App Router, React 19 & High-Performance UI/UX Systems',
      category: 'Frontend Engineering',
      duration: 3,
      durationUnit: 'months',
      totalClasses: 36,
      fee: 18000,
      skills: ['Next.js 15', 'React Server Components', 'Tailwind CSS', 'TypeScript', 'Turbopack'],
      description: 'Modern front-end engineering focusing on Core Web Vitals, server components, and enterprise UI component design.',
      status: 'active',
    },
    {
      code: 'DEV-DEVOPS-401',
      name: 'Cloud DevOps, Kubernetes Orchestration & GitOps CI/CD Pipelines',
      category: 'DevOps & Cloud',
      duration: 4,
      durationUnit: 'months',
      totalClasses: 48,
      fee: 25000,
      skills: ['AWS (ECS, S3, IAM)', 'Docker', 'Kubernetes K8s', 'GitHub Actions', 'Terraform', 'Prometheus'],
      description: 'Zero-downtime infrastructure engineering: automated deployment pipelines, canary releases, and cluster monitoring.',
      status: 'active',
    },
    {
      code: 'DEV-DB-501',
      name: 'Distributed Database Systems, MongoDB Sharding & High-Concurrency Scaling',
      category: 'Data & Backend Architecture',
      duration: 3,
      durationUnit: 'months',
      totalClasses: 36,
      fee: 20000,
      skills: ['MongoDB Sharding', 'PostgreSQL', 'Redis Clusters', 'ACID Transactions', 'Query Optimization'],
      description: 'Backend database architecture: scaling multi-tenant databases, transactional consistency, and query optimization.',
      status: 'active',
    },
  ];

  for (const c of softwareCourses) {
    let cDoc = await CourseModel.findOne({ tenantId, code: c.code });
    if (!cDoc) {
      await CourseModel.create({
        tenantId,
        branchId: branch._id,
        ...c,
      });
      console.log(`[SEED] Software Course created: ${c.name}`);
    }
  }

  // 14. Seed 5 Client Appointments with Specialist Assignment
  const rheaStaff = await StaffModel.findOne({ tenantId, email: 'staff@blossom.com' });
  const sumanStaff = await StaffModel.findOne({ tenantId, email: 'suman@blossom.com' });
  const priyaStaff = await StaffModel.findOne({ tenantId, email: 'priya@blossom.com' });
  const rekhaStaff = await StaffModel.findOne({ tenantId, email: 'rekha@blossom.com' });
  const aartiStaff = await StaffModel.findOne({ tenantId, email: 'aarti@blossom.com' });

  const apptList = [
    {
      appointmentNumber: 'APT-2026-001',
      date: new Date().toISOString().split('T')[0],
      scheduledStartTime: '10:30',
      scheduledEndTime: '11:15',
      staffId: rheaStaff ? rheaStaff._id : null,
      status: 'CONFIRMED',
      serviceMode: 'IN_STORE',
      services: [
        {
          name: 'Signature Silk Blowout & Keratin Wash',
          price: 1500,
          durationMinutes: 45,
        },
      ],
      totalAmount: 1500,
      paidAmount: 1500,
    },
    {
      appointmentNumber: 'APT-2026-002',
      date: new Date().toISOString().split('T')[0],
      scheduledStartTime: '12:00',
      scheduledEndTime: '13:00',
      staffId: rekhaStaff ? rekhaStaff._id : null,
      status: 'IN_PROGRESS',
      serviceMode: 'IN_STORE',
      services: [
        {
          name: 'Gold Glow Radiance Facial',
          price: 2500,
          durationMinutes: 60,
        },
      ],
      totalAmount: 2500,
      paidAmount: 1000,
    },
    {
      appointmentNumber: 'APT-2026-003',
      date: new Date().toISOString().split('T')[0],
      scheduledStartTime: '14:30',
      scheduledEndTime: '17:30',
      staffId: sumanStaff ? sumanStaff._id : null,
      status: 'CONFIRMED',
      serviceMode: 'IN_STORE',
      services: [
        {
          name: 'Royal Bridal Couture Makeover',
          price: 12000,
          durationMinutes: 180,
        },
      ],
      totalAmount: 12000,
      paidAmount: 5000,
    },
    {
      appointmentNumber: 'APT-2026-004',
      date: new Date().toISOString().split('T')[0],
      scheduledStartTime: '18:00',
      scheduledEndTime: '19:00',
      staffId: priyaStaff ? priyaStaff._id : null,
      status: 'SCHEDULED',
      serviceMode: 'IN_STORE',
      services: [
        {
          name: 'Aromatherapy Balinese Deep Tissue Massage',
          price: 3200,
          durationMinutes: 60,
        },
      ],
      totalAmount: 3200,
      paidAmount: 0,
    },
    {
      appointmentNumber: 'APT-2026-005',
      date: new Date().toISOString().split('T')[0],
      scheduledStartTime: '19:30',
      scheduledEndTime: '20:30',
      staffId: aartiStaff ? aartiStaff._id : null,
      status: 'COMPLETED',
      serviceMode: 'HOME_SERVICE',
      services: [
        {
          name: 'Traditional Rajasthani Mehendi & Draping',
          price: 4500,
          durationMinutes: 60,
        },
      ],
      totalAmount: 4500,
      paidAmount: 4500,
    },
  ];

  for (const appt of apptList) {
    let aDoc = await AppointmentModel.findOne({ tenantId, appointmentNumber: appt.appointmentNumber });
    if (!aDoc) {
      await AppointmentModel.create({
        tenantId,
        branchId: branch._id,
        customerId: customerProfile._id,
        ...appt,
      });
      console.log(`[SEED] Appointment created: ${appt.appointmentNumber}`);
    }
  }

  // 9. Seed Master SuperAdmin User
  try {
    const superEmail = 'superadmin@beautysaas.local';
    const superPassword = 'SuperAdmin@Secure2026!';
    const passwordHash = await bcrypt.hash(superPassword, 10);
    let superadmin = await SuperAdmin.findOne({ email: superEmail });
    if (!superadmin) {
      superadmin = await SuperAdmin.create({
        name: 'Master Super Admin',
        email: superEmail,
        username: 'superadmin',
        passwordHash,
        role: 'superadmin',
        status: 'active',
        isEmailVerified: true,
      });
      console.log('[SEED] ✅ Master SuperAdmin seeded in MongoDB:', superadmin.email);
    } else {
      superadmin.passwordHash = passwordHash;
      superadmin.role = 'superadmin';
      superadmin.status = 'active';
      superadmin.isLocked = false;
      superadmin.failedLoginAttempts = 0;
      await superadmin.save();
      console.log('[SEED] ✅ Master SuperAdmin refreshed in MongoDB:', superadmin.email);
    }
  } catch (saErr) {
    console.warn('[SEED] SuperAdmin seeding warning:', saErr.message);
  }

  console.log('\n======================================================');
  console.log('🎉 DEMO TENANT SEEDING COMPLETED SUCCESSFULLY!');
  console.log('======================================================');
  console.log('\n--- 1. SALON / STUDIO ADMIN PORTAL (/admin/login) ---');
  console.log('  Salon Slug:   blossom-salon');
  console.log('  Email:        admin@parlour.local   (or admin@blossom.com)');
  console.log('  Password:     Password@123          (or Admin@123)');
  console.log('\n--- 2. STAFF PORTAL (/staff/login) ---');
  console.log('  Salon Slug:   blossom-salon');
  console.log('  Email/Phone:  staff@blossom.com  (or 9876543211)');
  console.log('  Password:     Staff@123');
  console.log('\n--- 3. STUDENT PORTAL (/student/login) ---');
  console.log('  Salon Slug:   blossom-salon');
  console.log('  Email:        student@blossom.com');
  console.log('  Password:     Student@123');
  console.log('\n--- 4. CUSTOMER PORTAL (/customer/login) ---');
  console.log('  Phone/Email:  9876543210  (or customer@blossom.com)');
  console.log('  Password:     Customer@123');
  console.log('======================================================\n');

  // Only disconnect if invoked directly as standalone script
  if (process.argv[1] && process.argv[1].endsWith('seed-demo-tenant.js')) {
    await disconnectCentralDB();
  }
};

if (process.argv[1] && process.argv[1].endsWith('seed-demo-tenant.js')) {
  seedDemoTenant()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[ERROR] Seeding failed:', err);
      process.exit(1);
    });
}
