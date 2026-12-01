/**
 * @file staffStudents.controller.js
 * @description Staff Parlour Academy Students CRUD, Admin Plan Auto-Quota Mapping,
 * Service Limit Management, Student Product Assignment, and Live Class Consumption APIs.
 * @module backend/src/modules/staff/students/staffStudents.controller
 */

import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { getTenantModel } from '../../../database/tenant/tenantModels.js';
import { sendSuccess, sendError, sendListResponse } from '../../../utils/response.utils.js';

export const DEFAULT_ADMIN_PARLOUR_PLANS = [
  {
    name: 'Basic Parlour Course',
    tier: 'Basic',
    price: 12000,
    discountPrice: 10500,
    durationMonths: 3,
    status: 'active',
    description: 'Foundation salon course covering threading, cleanup, waxing, basic haircut & simple nail care with strict service quotas.',
    includedServices: [
      {
        serviceName: 'Threading & Grooming',
        allowedUsage: 6,
        allowedSubServices: ['Eyebrow Arch Threading', 'Upper Lip & Forehead', 'Full Face Threading'],
        icon: '✂️',
      },
      {
        serviceName: 'Basic Skin & Cleanup',
        allowedUsage: 4,
        allowedSubServices: ['Herbal Fruit Clean-Up', 'D-Tan Glow Pack', 'Steam & Blackhead Extraction'],
        icon: '✨',
      },
      {
        serviceName: 'Basic Hair Care',
        allowedUsage: 4,
        allowedSubServices: ['Trimming & U-Cut', 'Head Oil Massage', 'Deep Conditioning Spa'],
        icon: '💇‍♀️',
      },
      {
        serviceName: 'Waxing Essentials',
        allowedUsage: 3,
        allowedSubServices: ['Full Arms Chocolate Wax', 'Half Legs Wax', 'Underarms Sensitive Wax'],
        icon: '🍯',
      },
    ],
  },
  {
    name: 'Advance Cosmetology Course',
    tier: 'Advanced',
    price: 25000,
    discountPrice: 22000,
    durationMonths: 6,
    status: 'active',
    description: 'Intermediate-to-advanced hair styling, keratin/color chemicals, nail extensions, and party makeup practicals.',
    includedServices: [
      {
        serviceName: 'Hair Styling & Cutting',
        allowedUsage: 5,
        allowedSubServices: ['Layer & Feather Cut', 'Curtain Bangs & Bob', 'Global Ammonia-free Color', 'Keratin Protein Wash', 'Smoothening Neutralizer'],
        icon: '💇‍♀️',
      },
      {
        serviceName: 'Nail Art & Extensions',
        allowedUsage: 4,
        allowedSubServices: ['Simple Line Minimalist Art', 'Classic French Tips', 'Gel Polish Extension', 'Chrome & Foil Art'],
        icon: '💅',
      },
      {
        serviceName: 'Party & HD Makeup',
        allowedUsage: 4,
        allowedSubServices: ['Soft Day HD Base', 'Smokey Glitter Eye', 'Contour & Highlight Sculpting', 'Lash & Brow Styling'],
        icon: '💄',
      },
      {
        serviceName: 'Advance Facials',
        allowedUsage: 4,
        allowedSubServices: ['O3+ Glow Whitening Facial', 'Hydra Vacuum Serum Prep', 'Collagen Anti-Aging Ritual'],
        icon: '✨',
      },
    ],
  },
  {
    name: 'Premium Bridal & Salon Pro',
    tier: 'Premium',
    price: 40000,
    discountPrice: 35000,
    durationMonths: 9,
    status: 'active',
    description: 'Complete master salon & bridal pro package with airbrush artistry, 3D bridal nails, chemical hair rebonding & full salon ops.',
    includedServices: [
      {
        serviceName: 'Bridal & Airbrush Makeup',
        allowedUsage: 5,
        allowedSubServices: ['24-hr Waterproof Bridal Base', 'Airbrush Silicon Bridal Art', 'Traditional Haldi/Mehndi Look', 'Bridal Saree & Dupatta Draping', 'Reception Glam Look'],
        icon: '👑',
      },
      {
        serviceName: 'Master Hair & Chemical',
        allowedUsage: 6,
        allowedSubServices: ['Layer & Multi-Step Styling', 'Balayage & Highlights', 'Keratin Rebonding Pro', 'Botox Hair Therapy', 'Ozone Hair Spa'],
        icon: '💇‍♀️',
      },
      {
        serviceName: '3D Bridal Nail Art',
        allowedUsage: 4,
        allowedSubServices: ['UV Gel Tip Extensions', '3D Bridal Stone & Glitter', 'Cat Eye Velvet Nails', 'French Ombre Overlay'],
        icon: '💅',
      },
      {
        serviceName: 'Luxury Skin & Bridal Facials',
        allowedUsage: 5,
        allowedSubServices: ['O3+ Bridal Radiance Kit', 'Hydra Vacuum Hyaluronic', '24K Gold Foil Facial', 'Body Polishing Ritual'],
        icon: '✨',
      },
    ],
  },
];

export const DEFAULT_SEED_STUDENTS = [
  {
    studentId: 'ACAD-2026-01',
    name: 'Ananya Tiwari',
    phone: '9839100201',
    email: 'ananya.tiwari@kashisalon.in',
    course: 'Advance Cosmetology Course',
    planTier: 'Advance Cosmetology Course',
    batch: 'Morning Pro Batch (10:00 AM – 01:00 PM)',
    totalAmount: 25000,
    paidAmount: 15000,
    status: 'active',
    usedPreset: [2, 1, 1, 1],
    notes: 'Strong progress in Hair Layer Cutting & Nail Extensions.',
  },
  {
    studentId: 'ACAD-2026-02',
    name: 'Shruti Maurya',
    phone: '9839100202',
    email: 'shruti.maurya@kashisalon.in',
    course: 'Basic Parlour Course',
    planTier: 'Basic Parlour Course',
    batch: 'Afternoon Batch (01:30 PM – 04:30 PM)',
    totalAmount: 12000,
    paidAmount: 8000,
    status: 'active',
    usedPreset: [3, 2, 1, 1],
    notes: 'Consistent attendance; learning facial cleanup & threading.',
  },
  {
    studentId: 'ACAD-2026-03',
    name: 'Nandini Gupta',
    phone: '9839100203',
    email: 'nandini.gupta@kashisalon.in',
    course: 'Premium Bridal & Salon Pro',
    planTier: 'Premium Bridal & Salon Pro',
    batch: 'Morning Pro Batch (10:00 AM – 01:00 PM)',
    totalAmount: 40000,
    paidAmount: 28000,
    status: 'active',
    usedPreset: [2, 2, 1, 2],
    notes: 'Preparing for bridal portfolio shoot next week.',
  },
  {
    studentId: 'ACAD-2026-04',
    name: 'Kajal Kushwaha',
    phone: '9839100204',
    email: 'kajal.kushwaha@kashisalon.in',
    course: 'Basic Parlour Course',
    planTier: 'Basic Parlour Course',
    batch: 'Evening Batch (04:30 PM – 07:30 PM)',
    totalAmount: 12000,
    paidAmount: 12000,
    status: 'active',
    usedPreset: [4, 2, 2, 2],
    notes: 'Full fee cleared; practicing basic hair spa & waxing.',
  },
  {
    studentId: 'ACAD-2026-05',
    name: 'Roshni Yadav',
    phone: '9839100205',
    email: 'roshni.yadav@kashisalon.in',
    course: 'Advance Cosmetology Course',
    planTier: 'Advance Cosmetology Course',
    batch: 'Afternoon Batch (01:30 PM – 04:30 PM)',
    totalAmount: 25000,
    paidAmount: 12500,
    status: 'enrolled',
    usedPreset: [1, 1, 0, 1],
    notes: 'New intake student focusing on color & party makeup modules.',
  },
];

/**
 * Convert an Admin ParlourPlan's includedServices into normalized student serviceQuotas
 */
export const buildQuotasFromPlan = (plan, usedPreset = []) => {
  const included = Array.isArray(plan?.includedServices) ? plan.includedServices : [];
  if (included.length === 0) {
    // Fallback if StudentPlan uses courses/servicesCovered arrays
    const covered = Array.isArray(plan?.servicesCovered) ? plan.servicesCovered : [];
    return covered.map((srvName, idx) => ({
      serviceName: srvName,
      icon: '✨',
      totalQuota: 5,
      usedCount: Number(usedPreset[idx]) || 0,
      remainingCount: Math.max(0, 5 - (Number(usedPreset[idx]) || 0)),
      allowedSubServices: [srvName],
      features: [{ name: srvName, status: (Number(usedPreset[idx]) || 0) > 0 ? 'COMPLETED' : 'PENDING', date: null }],
    }));
  }

  return included.map((srv, idx) => {
    const total = Math.max(1, Number(srv.allowedUsage) || 1);
    const used = Math.min(total, Math.max(0, Number(usedPreset[idx]) || 0));
    const subList = Array.isArray(srv.allowedSubServices) && srv.allowedSubServices.length > 0
      ? srv.allowedSubServices
      : [srv.serviceName];

    return {
      serviceName: srv.serviceName,
      icon: srv.icon || '✨',
      totalQuota: total,
      usedCount: used,
      remainingCount: Math.max(0, total - used),
      allowedSubServices: subList,
      features: subList.map((topic, fIdx) => ({
        name: topic,
        status: fIdx < used ? 'COMPLETED' : 'PENDING',
        date: fIdx < used ? new Date().toISOString().slice(0, 10) : null,
      })),
    };
  });
};

const normalizeQuotaItem = (q) => {
  const totalQuota = Math.max(1, Number(q.totalQuota ?? q.allowedUsage ?? 1));
  const usedCount = Math.min(totalQuota, Math.max(0, Number(q.usedCount ?? q.completedCount ?? 0)));
  const remainingCount = Math.max(0, totalQuota - usedCount);
  const subList = Array.isArray(q.allowedSubServices) && q.allowedSubServices.length > 0
    ? q.allowedSubServices
    : Array.isArray(q.features)
    ? q.features.map((f) => f.name).filter(Boolean)
    : [q.serviceName];

  const features = Array.isArray(q.features) && q.features.length > 0
    ? q.features
    : subList.map((topic, fIdx) => ({
        name: topic,
        status: fIdx < usedCount ? 'COMPLETED' : 'PENDING',
        date: null,
      }));

  return {
    serviceName: q.serviceName || 'Salon Service',
    icon: q.icon || '✨',
    totalQuota,
    usedCount,
    remainingCount,
    allowedSubServices: subList,
    features,
  };
};

const serializeStudent = (doc) => {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const quotas = Array.isArray(obj.serviceQuotas) ? obj.serviceQuotas.map(normalizeQuotaItem) : [];
  const totalSessionsAllowed = quotas.reduce((s, q) => s + q.totalQuota, 0);
  const totalSessionsUsed = quotas.reduce((s, q) => s + q.usedCount, 0);

  return {
    ...obj,
    id: obj._id?.toString(),
    planName: obj.planName || obj.enrolledPlanDetails?.planName || obj.course || 'Custom Plan',
    totalAmount: Number(obj.totalAmount ?? obj.tuitionFee ?? 0),
    paidAmount: Number(obj.paidAmount ?? obj.paidFee ?? 0),
    serviceQuotas: quotas,
    assignedProducts: Array.isArray(obj.assignedProducts) ? obj.assignedProducts : [],
    liveClassLogs: Array.isArray(obj.liveClassLogs) ? obj.liveClassLogs : [],
    summary: {
      totalServices: quotas.length,
      totalSessionsAllowed,
      totalSessionsUsed,
      totalSessionsRemaining: Math.max(0, totalSessionsAllowed - totalSessionsUsed),
      assignedProductsCount: Array.isArray(obj.assignedProducts) ? obj.assignedProducts.length : 0,
    },
  };
};

/**
 * Ensure Admin's baseline ParlourPlans exist in DB for this tenant
 */
export const ensureTenantParlourPlans = async (req) => {
  const ParlourPlan = getTenantModel(req, 'ParlourPlan');
  const count = await ParlourPlan.countDocuments({ tenantId: req.tenantId });
  if (count === 0) {
    await ParlourPlan.insertMany(
      DEFAULT_ADMIN_PARLOUR_PLANS.map((p) => ({ ...p, tenantId: req.tenantId }))
    );
  }
  return ParlourPlan.find({ tenantId: req.tenantId, status: 'active' }).sort({ price: 1 });
};

/**
 * Seed 5 initial Parlour Students into DB if tenant has 0 students
 */
export const ensureSeedStudentsForTenant = async (req) => {
  const plans = await ensureTenantParlourPlans(req);
  const Student = getTenantModel(req, 'Student');
  const existingCount = await Student.countDocuments({ tenantId: req.tenantId });
  if (existingCount > 0) {
    // Hydrate any Parlour students missing plan quotas
    const unhydrated = await Student.find({
      tenantId: req.tenantId,
      $or: [{ serviceQuotas: { $exists: false } }, { serviceQuotas: { $size: 0 } }],
    });
    for (const s of unhydrated) {
      const courseLow = (s.course || '').toLowerCase();
      if (courseLow.includes('mern') || courseLow.includes('software') || courseLow.includes('ai ') || courseLow.includes('devops') || courseLow.includes('next.js')) {
        continue;
      }
      const matchedPlan =
        plans.find((p) => courseLow.includes(p.tier.toLowerCase())) ||
        plans[1] ||
        plans[0];
      if (matchedPlan) {
        s.planId = s.planId || matchedPlan._id;
        s.planName = s.planName || matchedPlan.name;
        s.serviceQuotas = buildQuotasFromPlan(matchedPlan, [1, 1, 0, 1]);
        await s.save();
      }
    }
    return;
  }

  const TenantUser = getTenantModel(req, 'TenantUser');
  const Branch = getTenantModel(req, 'Branch');
  const branch = await Branch.findOne({ tenantId: req.tenantId });
  const branchId = req.currentBranchId || branch?._id || null;

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Student@123', salt);

  for (const seed of DEFAULT_SEED_STUDENTS) {
    let user = await TenantUser.findOne({
      tenantId: req.tenantId,
      $or: [{ phone: seed.phone }, { email: seed.email }],
    });
    if (!user) {
      user = await TenantUser.create({
        tenantId: req.tenantId,
        name: seed.name,
        email: seed.email,
        phone: seed.phone,
        username: seed.email.split('@')[0],
        passwordHash,
        role: 'STUDENT',
        branchId,
        status: 'active',
      });
    }

    const matchedPlan = plans.find((p) => p.name === seed.planTier) || plans[0];
    const quotas = matchedPlan ? buildQuotasFromPlan(matchedPlan, seed.usedPreset) : [];

    await Student.create({
      tenantId: req.tenantId,
      userId: user._id,
      studentId: seed.studentId,
      branchId,
      name: seed.name,
      phone: seed.phone,
      email: seed.email,
      course: matchedPlan ? matchedPlan.name : seed.course,
      batch: seed.batch,
      planId: matchedPlan?._id || null,
      planName: matchedPlan ? matchedPlan.name : seed.planTier,
      totalAmount: seed.totalAmount,
      paidAmount: seed.paidAmount,
      tuitionFee: seed.totalAmount,
      paidFee: seed.paidAmount,
      status: seed.status,
      notes: seed.notes,
      serviceQuotas: quotas,
      assignedProducts: [],
      liveClassLogs: [],
      enrolledPlanDetails: matchedPlan
        ? { planId: matchedPlan._id, planName: matchedPlan.name, tier: matchedPlan.tier, price: matchedPlan.price }
        : null,
    });
  }
};

// ==========================================
// 1. LIST STUDENTS (with Filters & Pagination)
// ==========================================
export const listStudents = async (req, res) => {
  try {
    await ensureSeedStudentsForTenant(req);

    const Student = getTenantModel(req, 'Student');
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { tenantId: req.tenantId };
    if (req.query.all !== 'true') {
      filter.course = {
        $not: /MERN|Generative AI|Next\.js|Cloud DevOps|Distributed Database|Software/i,
      };
    }
    if (req.query.status && req.query.status !== 'ALL' && req.query.status !== 'all') {
      filter.status = { $regex: `^${req.query.status}$`, $options: 'i' };
    }
    if (req.query.course && req.query.course !== 'ALL' && req.query.course !== 'all') {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { course: { $regex: req.query.course, $options: 'i' } },
          { planName: { $regex: req.query.course, $options: 'i' } },
        ],
      });
    }
    if (req.query.planId && mongoose.Types.ObjectId.isValid(req.query.planId)) {
      filter.planId = req.query.planId;
    }
    if (req.query.search && req.query.search.trim()) {
      const q = req.query.search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { studentId: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { course: { $regex: q, $options: 'i' } },
        { planName: { $regex: q, $options: 'i' } },
      ];
    }

    const [docs, total] = await Promise.all([
      Student.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Student.countDocuments(filter),
    ]);

    const items = docs.map(serializeStudent);
    return sendListResponse(res, items, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    return sendError(res, `Failed to list students: ${error.message}`, [], 500);
  }
};

// ==========================================
// 2. GET SINGLE STUDENT
// ==========================================
export const getStudentById = async (req, res) => {
  try {
    const Student = getTenantModel(req, 'Student');
    const student = await Student.findOne({ _id: req.params.studentId, tenantId: req.tenantId });
    if (!student) return sendError(res, 'Student not found', [], 404);
    return sendSuccess(res, 'Student details fetched', serializeStudent(student));
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};

// ==========================================
// 3. CREATE STUDENT (with Auto-Plan Services & Quotas)
// ==========================================
export const createStudent = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      course,
      planId,
      batch,
      totalAmount,
      paidAmount,
      notes,
      status,
      password,
    } = req.body;

    if (!name?.trim() || !phone?.trim()) {
      return sendError(res, 'Student name and phone number are required', [], 400);
    }

    const Student = getTenantModel(req, 'Student');
    const TenantUser = getTenantModel(req, 'TenantUser');
    const ParlourPlan = getTenantModel(req, 'ParlourPlan');
    const Branch = getTenantModel(req, 'Branch');

    const dup = await Student.findOne({ tenantId: req.tenantId, phone: phone.trim() });
    if (dup) {
      return sendError(res, `Student with phone ${phone.trim()} already exists (${dup.name})`, [], 409);
    }

    let branchId = req.currentBranchId || req.staff?.branchId || null;
    if (!branchId) {
      const b = await Branch.findOne({ tenantId: req.tenantId });
      if (b) branchId = b._id;
    }

    let user = await TenantUser.findOne({
      tenantId: req.tenantId,
      $or: [{ phone: phone.trim() }, ...(email?.trim() ? [{ email: email.trim().toLowerCase() }] : [])],
    });
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password || 'Student@123', salt);
      user = await TenantUser.create({
        tenantId: req.tenantId,
        name: name.trim(),
        email: email?.trim() ? email.trim().toLowerCase() : null,
        phone: phone.trim(),
        username: email?.trim() ? email.trim().split('@')[0] : `stu_${Date.now()}`,
        passwordHash,
        role: 'STUDENT',
        branchId,
        status: 'active',
      });
    }

    let matchedPlan = null;
    if (planId && mongoose.Types.ObjectId.isValid(planId)) {
      matchedPlan = await ParlourPlan.findOne({ _id: planId, tenantId: req.tenantId });
    } else if (course) {
      matchedPlan = await ParlourPlan.findOne({ tenantId: req.tenantId, name: course });
    }

    const quotas = matchedPlan ? buildQuotasFromPlan(matchedPlan) : [];
    const totalCount = await Student.countDocuments({ tenantId: req.tenantId });
    const studentCode = `ACAD-2026-${String(totalCount + 1).padStart(2, '0')}`;
    const feeTotal = Number(totalAmount ?? matchedPlan?.price ?? 0);
    const feePaid = Number(paidAmount ?? 0);

    const created = await Student.create({
      tenantId: req.tenantId,
      userId: user._id,
      studentId: studentCode,
      branchId,
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim()?.toLowerCase() || '',
      course: matchedPlan?.name || course?.trim() || 'Basic Parlour Course',
      batch: batch || 'Morning Pro Batch (10:00 AM – 01:00 PM)',
      planId: matchedPlan?._id || null,
      planName: matchedPlan?.name || course?.trim() || '',
      totalAmount: feeTotal,
      paidAmount: feePaid,
      tuitionFee: feeTotal,
      paidFee: feePaid,
      status: status || 'active',
      notes: notes || '',
      serviceQuotas: quotas,
      assignedProducts: [],
      liveClassLogs: [],
      enrolledPlanDetails: matchedPlan
        ? { planId: matchedPlan._id, planName: matchedPlan.name, tier: matchedPlan.tier, price: matchedPlan.price }
        : null,
    });

    return sendSuccess(res, 'Student enrolled successfully', serializeStudent(created), 201);
  } catch (error) {
    return sendError(res, `Failed to enroll student: ${error.message}`, [], 500);
  }
};

// ==========================================
// 4. UPDATE STUDENT
// ==========================================
export const updateStudent = async (req, res) => {
  try {
    const Student = getTenantModel(req, 'Student');
    const student = await Student.findOne({ _id: req.params.studentId, tenantId: req.tenantId });
    if (!student) return sendError(res, 'Student not found', [], 404);

    const allowed = ['name', 'phone', 'email', 'course', 'batch', 'planName', 'status', 'notes'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        student[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key];
      }
    }
    if (req.body.totalAmount !== undefined) {
      student.totalAmount = Number(req.body.totalAmount) || 0;
      student.tuitionFee = student.totalAmount;
    }
    if (req.body.paidAmount !== undefined) {
      student.paidAmount = Number(req.body.paidAmount) || 0;
      student.paidFee = student.paidAmount;
    }
    if (Array.isArray(req.body.serviceQuotas)) {
      student.serviceQuotas = req.body.serviceQuotas.map(normalizeQuotaItem);
    }

    await student.save();
    return sendSuccess(res, 'Student updated successfully', serializeStudent(student));
  } catch (error) {
    return sendError(res, `Failed to update student: ${error.message}`, [], 500);
  }
};

// ==========================================
// 5. DELETE STUDENT
// ==========================================
export const deleteStudent = async (req, res) => {
  try {
    const Student = getTenantModel(req, 'Student');
    const deleted = await Student.findOneAndDelete({ _id: req.params.studentId, tenantId: req.tenantId });
    if (!deleted) return sendError(res, 'Student not found', [], 404);
    return sendSuccess(res, 'Student deleted successfully', { id: deleted._id });
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};

// ==========================================
// 6. LIST ADMIN PARLOUR PLANS (For Staff Assignment)
// ==========================================
export const listAvailablePlans = async (req, res) => {
  try {
    const plans = await ensureTenantParlourPlans(req);
    const formatted = plans.map((p) => ({
      ...p.toObject(),
      id: p._id.toString(),
    }));
    return sendSuccess(res, 'Available admin parlour plans fetched', formatted);
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};

// ==========================================
// 7. ASSIGN ADMIN PLAN TO STUDENT (Auto-Assign Services & Limits)
// ==========================================
export const assignPlanToStudent = async (req, res) => {
  try {
    const { planId, resetUsage } = req.body;
    if (!planId || !mongoose.Types.ObjectId.isValid(planId)) {
      return sendError(res, 'Valid Admin planId is required', [], 400);
    }

    const Student = getTenantModel(req, 'Student');
    const ParlourPlan = getTenantModel(req, 'ParlourPlan');

    const [student, plan] = await Promise.all([
      Student.findOne({ _id: req.params.studentId, tenantId: req.tenantId }),
      ParlourPlan.findOne({ _id: planId, tenantId: req.tenantId }),
    ]);

    if (!student) return sendError(res, 'Student not found', [], 404);
    if (!plan) return sendError(res, 'Selected Admin Parlour Plan not found', [], 404);

    // Map plan services & limits automatically (optionally carry over existing usage count by serviceName)
    const oldQuotas = Array.isArray(student.serviceQuotas) ? student.serviceQuotas : [];
    const presetUsed = (plan.includedServices || []).map((srv) => {
      if (resetUsage) return 0;
      const prev = oldQuotas.find((q) => q.serviceName === srv.serviceName);
      return Number(prev?.usedCount ?? prev?.completedCount ?? 0);
    });

    student.planId = plan._id;
    student.planName = plan.name;
    student.course = plan.name;
    if (!student.totalAmount) {
      student.totalAmount = Number(plan.discountPrice || plan.price || 0);
      student.tuitionFee = student.totalAmount;
    }
    student.serviceQuotas = buildQuotasFromPlan(plan, presetUsed);
    student.enrolledPlanDetails = {
      planId: plan._id,
      planName: plan.name,
      tier: plan.tier,
      price: plan.price,
      assignedAt: new Date().toISOString(),
    };

    await student.save();
    return sendSuccess(
      res,
      `Plan "${plan.name}" assigned! ${student.serviceQuotas.length} service limits configured automatically.`,
      serializeStudent(student)
    );
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};

// ==========================================
// 8. UPDATE / CUSTOMIZE STUDENT SERVICE LIMITS
// ==========================================
export const updateStudentServiceLimits = async (req, res) => {
  try {
    const { serviceQuotas, addService } = req.body;
    const Student = getTenantModel(req, 'Student');
    const student = await Student.findOne({ _id: req.params.studentId, tenantId: req.tenantId });
    if (!student) return sendError(res, 'Student not found', [], 404);

    let current = Array.isArray(student.serviceQuotas) ? student.serviceQuotas.map(normalizeQuotaItem) : [];

    if (Array.isArray(serviceQuotas)) {
      current = serviceQuotas.map(normalizeQuotaItem);
    } else if (addService?.serviceName) {
      const idx = current.findIndex(
        (q) => q.serviceName.toLowerCase() === addService.serviceName.trim().toLowerCase()
      );
      const nextQuota = normalizeQuotaItem({
        serviceName: addService.serviceName.trim(),
        icon: addService.icon || '✨',
        totalQuota: Number(addService.totalQuota || 3),
        usedCount: idx >= 0 ? current[idx].usedCount : Number(addService.usedCount || 0),
        allowedSubServices: Array.isArray(addService.allowedSubServices) && addService.allowedSubServices.length > 0
          ? addService.allowedSubServices
          : [addService.serviceName.trim()],
      });
      if (idx >= 0) current[idx] = nextQuota;
      else current.push(nextQuota);
    }

    student.serviceQuotas = current;
    await student.save();
    return sendSuccess(res, 'Service limits updated successfully', serializeStudent(student));
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};

// ==========================================
// 9. ASSIGN PRODUCT TO STUDENT (With Stock Check & Deduction)
// ==========================================
export const assignProductToStudent = async (req, res) => {
  try {
    const { productId, quantity = 1, notes = '', deductStock = true } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return sendError(res, 'Valid productId is required', [], 400);
    }

    const Student = getTenantModel(req, 'Student');
    const Product = getTenantModel(req, 'Product');
    const InventoryTransaction = getTenantModel(req, 'InventoryTransaction');

    const [student, product] = await Promise.all([
      Student.findOne({ _id: req.params.studentId, tenantId: req.tenantId }),
      Product.findOne({ _id: productId, tenantId: req.tenantId }),
    ]);

    if (!student) return sendError(res, 'Student not found', [], 404);
    if (!product) return sendError(res, 'Product not found', [], 404);

    if (deductStock && (product.stockQuantity || 0) < qty) {
      return sendError(
        res,
        `Insufficient stock for ${product.name}. Available: ${product.stockQuantity || 0} ${product.unit || 'pcs'}`,
        [],
        400
      );
    }

    if (deductStock) {
      const prevStock = product.stockQuantity || 0;
      product.stockQuantity = prevStock - qty;
      await product.save();

      await InventoryTransaction.create({
        tenantId: req.tenantId,
        productId: product._id,
        branchId: req.currentBranchId || product.branchId || null,
        type: 'STOCK_OUT',
        quantity: qty,
        previousStock: prevStock,
        currentStock: product.stockQuantity,
        reason: `Assigned to Student ${student.name} (${student.studentId})`,
        performedBy: req.staffId || null,
      });
    }

    const assignedEntry = {
      assignmentId: `ASG-${Date.now().toString().slice(-6)}`,
      productId: product._id.toString(),
      productName: product.name,
      sku: product.sku,
      category: product.category,
      unit: product.unit || 'pcs',
      unitPrice: product.sellingPrice || 0,
      quantity: qty,
      assignedAt: new Date().toISOString(),
      assignedBy: req.staff?.name || 'Salon Staff',
      notes: notes || 'Academy practical training kit',
    };

    const existing = Array.isArray(student.assignedProducts) ? [...student.assignedProducts] : [];
    existing.unshift(assignedEntry);
    student.assignedProducts = existing;
    await student.save();

    return sendSuccess(
      res,
      `Assigned ${qty} ${product.unit || 'pcs'} of "${product.name}" to ${student.name}`,
      serializeStudent(student),
      201
    );
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};

export const removeAssignedProductFromStudent = async (req, res) => {
  try {
    const Student = getTenantModel(req, 'Student');
    const student = await Student.findOne({ _id: req.params.studentId, tenantId: req.tenantId });
    if (!student) return sendError(res, 'Student not found', [], 404);

    const assignmentId = req.params.assignmentId;
    student.assignedProducts = (student.assignedProducts || []).filter(
      (item) => item.assignmentId !== assignmentId
    );
    await student.save();
    return sendSuccess(res, 'Assigned product removed', serializeStudent(student));
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};

// ==========================================
// 10. RECORD LIVE CLASS / PRACTICAL SESSION (Auto-Decrement Limit)
// ==========================================
export const recordLiveClassUsage = async (req, res) => {
  try {
    const { serviceName, topic = '', unitsUsed = 1, notes = '' } = req.body;
    const units = Math.max(1, Number(unitsUsed) || 1);

    if (!serviceName?.trim()) {
      return sendError(res, 'Service name is required to log a live practical class', [], 400);
    }

    const Student = getTenantModel(req, 'Student');
    const student = await Student.findOne({ _id: req.params.studentId, tenantId: req.tenantId });
    if (!student) return sendError(res, 'Student not found', [], 404);

    const quotas = Array.isArray(student.serviceQuotas) ? student.serviceQuotas.map(normalizeQuotaItem) : [];
    const idx = quotas.findIndex(
      (q) => q.serviceName.toLowerCase() === serviceName.trim().toLowerCase()
    );

    if (idx < 0) {
      return sendError(res, `Service "${serviceName}" is not assigned to ${student.name}'s current plan`, [], 400);
    }

    const target = quotas[idx];
    if (target.usedCount + units > target.totalQuota) {
      return sendError(
        res,
        `Service limit reached for "${target.serviceName}"! Allowed: ${target.totalQuota}, Remaining: ${target.remainingCount}. Cannot exceed plan quota.`,
        [],
        400
      );
    }

    target.usedCount += units;
    target.remainingCount = Math.max(0, target.totalQuota - target.usedCount);

    // Mark matching topic or next pending topic COMPLETED
    const todayStr = new Date().toISOString().slice(0, 10);
    if (Array.isArray(target.features)) {
      let marked = 0;
      target.features = target.features.map((feat) => {
        if (marked < units && topic && feat.name.toLowerCase() === topic.trim().toLowerCase() && feat.status !== 'COMPLETED') {
          marked += 1;
          return { ...feat, status: 'COMPLETED', date: todayStr };
        }
        return feat;
      });
      if (marked < units) {
        target.features = target.features.map((feat) => {
          if (marked < units && feat.status !== 'COMPLETED') {
            marked += 1;
            return { ...feat, status: 'COMPLETED', date: todayStr };
          }
          return feat;
        });
      }
    }

    quotas[idx] = target;
    student.serviceQuotas = quotas;

    const logEntry = {
      logId: `CLS-${Date.now().toString().slice(-6)}`,
      serviceName: target.serviceName,
      topic: topic || target.allowedSubServices?.[0] || target.serviceName,
      unitsUsed: units,
      remainingAfter: target.remainingCount,
      instructorName: req.staff?.name || 'Salon Trainer',
      instructorId: req.staffId?.toString() || null,
      date: new Date().toISOString(),
      notes: notes || 'Live practical training session completed',
    };

    const logs = Array.isArray(student.liveClassLogs) ? [...student.liveClassLogs] : [];
    logs.unshift(logEntry);
    student.liveClassLogs = logs;

    await student.save();
    return sendSuccess(
      res,
      `Live session logged for ${target.serviceName}! ${target.remainingCount} of ${target.totalQuota} remaining.`,
      serializeStudent(student)
    );
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};
