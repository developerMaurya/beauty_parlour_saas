/**
 * @file StaffStudentsPage.jsx
 * @description Parlour Academy Students Management for Salon Staff.
 * Full DB CRUD with Search, Course/Plan & Status Filters, Pagination,
 * Admin Plan Assignment (auto-assigns services & limits), Custom Service Limits,
 * Student Product Assignment (with live stock deduction), and Live Class Tracking (auto-decrements remaining count).
 * @module frontend/src/modules/staff/pages/StaffStudentsPage
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  X,
  Check,
  Package,
  Layers,
  PlayCircle,
  BookOpen,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Clock,
} from 'lucide-react';
import * as staffStudentApi from '../../../services/api/staff/studentFetcher.js';
import * as staffProductApi from '../../../services/api/staff/productFetcher.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { useStaff } from '../../../context/StaffContext.jsx';

export default function StaffStudentsPage() {
  const { success, error: toastError } = useToast();
  const { staffUser } = useStaff();

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [plans, setPlans] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlanFilter, setSelectedPlanFilter] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Create / Edit Student Modal
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [savingStudent, setSavingStudent] = useState(false);
  const [studentForm, setStudentForm] = useState({
    name: '',
    phone: '',
    email: '',
    planId: '',
    course: '',
    batch: 'Morning Pro Batch (10:00 AM – 01:00 PM)',
    totalAmount: 25000,
    paidAmount: 10000,
    status: 'active',
    notes: '',
  });

  // Active Selected Student Drawer/Modal (Details, Plan & Limits, Assign Product, Live Class)
  const [activeStudent, setActiveStudent] = useState(null);
  const [detailTab, setDetailTab] = useState('quotas'); // 'quotas' | 'plan' | 'products' | 'logs'
  const [actionBusy, setActionBusy] = useState(false);

  // Live Class Modal/Inline State
  const [liveClassForm, setLiveClassForm] = useState({ serviceName: '', topic: '', unitsUsed: 1, notes: '' });

  // Plan Assignment State
  const [chosenPlanId, setChosenPlanId] = useState('');
  const [resetUsageOnPlanChange, setResetUsageOnPlanChange] = useState(false);

  // Custom Service Limit Adder State
  const [newLimitForm, setNewLimitForm] = useState({ serviceName: '', totalQuota: 4, subTopics: '' });

  // Product Assignment State
  const [assignProdForm, setAssignProdForm] = useState({ productId: '', quantity: 1, notes: '' });

  const loadMeta = useCallback(async () => {
    try {
      const [pRes, prodRes] = await Promise.allSettled([
        staffStudentApi.getAvailablePlans(),
        staffProductApi.getProducts({ limit: 100 }),
      ]);
      if (pRes.status === 'fulfilled') {
        const list = Array.isArray(pRes.value?.data) ? pRes.value.data : pRes.value?.data?.items || [];
        setPlans(list);
      }
      if (prodRes.status === 'fulfilled') {
        const list = Array.isArray(prodRes.value?.data) ? prodRes.value.data : prodRes.value?.data?.items || [];
        setProducts(list);
      }
    } catch (e) {
      console.warn('Meta load warn:', e?.message);
    }
  }, []);

  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await staffStudentApi.getStudents({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm.trim() || undefined,
        course: selectedPlanFilter !== 'ALL' ? selectedPlanFilter : undefined,
        status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
      });

      const list = Array.isArray(res?.data) ? res.data : [];
      setStudents(list);
      if (res?.pagination) {
        setPagination(res.pagination);
      } else {
        setPagination({ page: currentPage, limit: itemsPerPage, total: list.length, totalPages: 1 });
      }
    } catch (err) {
      toastError(err?.message || 'Failed to load students from database');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, selectedPlanFilter, selectedStatus, toastError]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  // Sync activeStudent copy whenever students refresh
  const refreshActiveStudent = async (studentId) => {
    try {
      const res = await staffStudentApi.getStudent(studentId);
      if (res?.data) {
        setActiveStudent(res.data);
        setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      }
    } catch {
      loadStudents();
    }
  };

  const openCreateModal = () => {
    setEditingStudent(null);
    const defaultPlan = plans[0] || null;
    setStudentForm({
      name: '',
      phone: '',
      email: '',
      planId: defaultPlan?._id || '',
      course: defaultPlan?.name || 'Basic Parlour Course',
      batch: 'Morning Pro Batch (10:00 AM – 01:00 PM)',
      totalAmount: defaultPlan?.discountPrice || defaultPlan?.price || 12000,
      paidAmount: 5000,
      status: 'active',
      notes: '',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (stu) => {
    setEditingStudent(stu);
    setStudentForm({
      name: stu.name || '',
      phone: stu.phone || '',
      email: stu.email || '',
      planId: stu.planId || '',
      course: stu.course || stu.planName || '',
      batch: stu.batch || 'Morning Pro Batch (10:00 AM – 01:00 PM)',
      totalAmount: stu.totalAmount || 0,
      paidAmount: stu.paidAmount || 0,
      status: stu.status || 'active',
      notes: stu.notes || '',
    });
    setFormModalOpen(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    if (!studentForm.name.trim() || !studentForm.phone.trim()) {
      toastError('Student name and phone are required');
      return;
    }
    try {
      setSavingStudent(true);
      if (editingStudent) {
        await staffStudentApi.updateStudent(editingStudent._id, studentForm);
        success(`Updated ${studentForm.name}`);
      } else {
        await staffStudentApi.createStudent(studentForm);
        success(`Enrolled ${studentForm.name} with plan limits assigned!`);
      }
      setFormModalOpen(false);
      await loadStudents();
    } catch (err) {
      toastError(err?.message || 'Could not save student');
    } finally {
      setSavingStudent(false);
    }
  };

  const handleDeleteStudent = async (stu) => {
    if (!window.confirm(`Delete student "${stu.name}" (${stu.studentId}) from database?`)) return;
    try {
      await staffStudentApi.deleteStudent(stu._id);
      success(`Removed ${stu.name}`);
      if (activeStudent?._id === stu._id) setActiveStudent(null);
      loadStudents();
    } catch (err) {
      toastError(err?.message || 'Delete failed');
    }
  };

  const openStudentDetail = (stu, tab = 'quotas') => {
    setActiveStudent(stu);
    setDetailTab(tab);
    setChosenPlanId(stu.planId || plans[0]?._id || '');
    const firstQuota = stu.serviceQuotas?.[0];
    setLiveClassForm({
      serviceName: firstQuota?.serviceName || '',
      topic: firstQuota?.features?.find((f) => f.status !== 'COMPLETED')?.name || '',
      unitsUsed: 1,
      notes: '',
    });
    setAssignProdForm({
      productId: products[0]?._id || '',
      quantity: 1,
      notes: 'Practical training kit',
    });
  };

  const handleAssignPlan = async () => {
    if (!activeStudent || !chosenPlanId) {
      toastError('Select an Admin Plan first');
      return;
    }
    try {
      setActionBusy(true);
      const res = await staffStudentApi.assignPlanToStudent(activeStudent._id, {
        planId: chosenPlanId,
        resetUsage: resetUsageOnPlanChange,
      });
      if (res?.data) {
        setActiveStudent(res.data);
        setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      }
      success(res?.message || 'Admin Plan & Service Quotas assigned!');
      setDetailTab('quotas');
    } catch (err) {
      toastError(err?.message || 'Failed to assign plan');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddOrUpdateLimit = async (e) => {
    e.preventDefault();
    if (!activeStudent || !newLimitForm.serviceName.trim()) {
      toastError('Enter a service name');
      return;
    }
    try {
      setActionBusy(true);
      const topics = newLimitForm.subTopics
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await staffStudentApi.updateStudentServiceLimits(activeStudent._id, {
        addService: {
          serviceName: newLimitForm.serviceName.trim(),
          totalQuota: Math.max(1, Number(newLimitForm.totalQuota) || 1),
          allowedSubServices: topics.length > 0 ? topics : [newLimitForm.serviceName.trim()],
        },
      });
      if (res?.data) {
        setActiveStudent(res.data);
        setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      }
      setNewLimitForm({ serviceName: '', totalQuota: 4, subTopics: '' });
      success('Service quota limit saved!');
    } catch (err) {
      toastError(err?.message || 'Failed to update service limit');
    } finally {
      setActionBusy(false);
    }
  };

  const handleQuickUpdateQuotaMax = async (serviceName, nextMax) => {
    if (!activeStudent) return;
    const updated = (activeStudent.serviceQuotas || []).map((q) =>
      q.serviceName === serviceName
        ? { ...q, totalQuota: Math.max(q.usedCount || 0, Math.max(1, Number(nextMax) || 1)) }
        : q
    );
    try {
      setActionBusy(true);
      const res = await staffStudentApi.updateStudentServiceLimits(activeStudent._id, {
        serviceQuotas: updated,
      });
      if (res?.data) {
        setActiveStudent(res.data);
        setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      }
      success(`Updated usage limit for ${serviceName}`);
    } catch (err) {
      toastError(err?.message || 'Failed to adjust limit');
    } finally {
      setActionBusy(false);
    }
  };

  const handleRecordLiveClass = async (serviceOverride, topicOverride) => {
    if (!activeStudent) return;
    const serviceName = serviceOverride || liveClassForm.serviceName;
    const topic = topicOverride !== undefined ? topicOverride : liveClassForm.topic;
    if (!serviceName) {
      toastError('Select a service module to record the class');
      return;
    }
    try {
      setActionBusy(true);
      const res = await staffStudentApi.recordLiveClass(activeStudent._id, {
        serviceName,
        topic,
        unitsUsed: Number(liveClassForm.unitsUsed) || 1,
        notes: liveClassForm.notes || `Live practical taught by ${staffUser?.name || 'Salon Instructor'}`,
      });
      if (res?.data) {
        setActiveStudent(res.data);
        setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      }
      setLiveClassForm((prev) => ({ ...prev, topic: '', notes: '' }));
      success(res?.message || 'Live class recorded and remaining quota updated!');
    } catch (err) {
      toastError(err?.message || 'Quota limit reached or failed to log session');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAssignProduct = async (e) => {
    e.preventDefault();
    if (!activeStudent || !assignProdForm.productId) {
      toastError('Select a product to assign');
      return;
    }
    try {
      setActionBusy(true);
      const res = await staffStudentApi.assignProductToStudent(activeStudent._id, {
        productId: assignProdForm.productId,
        quantity: Number(assignProdForm.quantity) || 1,
        notes: assignProdForm.notes,
        deductStock: true,
      });
      if (res?.data) {
        setActiveStudent(res.data);
        setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      }
      await loadMeta(); // Refresh remaining product inventory
      success(res?.message || 'Product assigned & stock updated!');
    } catch (err) {
      toastError(err?.message || 'Failed to assign product');
    } finally {
      setActionBusy(false);
    }
  };

  const handleRemoveAssignedProduct = async (assignmentId) => {
    if (!activeStudent) return;
    try {
      setActionBusy(true);
      const res = await staffStudentApi.removeAssignedProduct(activeStudent._id, assignmentId);
      if (res?.data) {
        setActiveStudent(res.data);
        setStudents((prev) => prev.map((s) => (s._id === res.data._id ? res.data : s)));
      }
      success('Assigned product removed');
    } catch (err) {
      toastError(err?.message || 'Failed to remove product');
    } finally {
      setActionBusy(false);
    }
  };

  const selectedPlanPreview = plans.find((p) => p._id === chosenPlanId || p.id === chosenPlanId);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* ── TOP HEADER (Luminous White + Kashi Hairline) ── */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #f1e4f3',
          borderRadius: '16px',
          padding: '20px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          boxShadow: '0 2px 10px rgba(58, 3, 78, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '11px', background: '#fdf4ff', border: '1px solid #f1e4f3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
            🎓
          </div>
          <div>
            <h1 style={{ fontSize: 'clamp(1.1rem, 2vw, 1.35rem)', fontWeight: '800', color: '#1f0728', margin: 0 }}>
              Academy Students, Plans & Service Limits
            </h1>
            <p style={{ margin: '2px 0 0', color: '#6b5b76', fontSize: '13px' }}>
              Instructor: <strong style={{ color: '#3a034e' }}>{staffUser?.name || 'Senior Stylist'}</strong> • Manage students, Admin plan quotas, product kits & live class counts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          style={{
            padding: '10px 18px',
            borderRadius: '10px',
            background: '#3a034e',
            color: '#ffffff',
            border: 'none',
            fontWeight: '700',
            fontSize: '13px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <Plus size={15} />
          <span>Enroll Student</span>
        </button>
      </div>

      {/* ── SEARCH, FILTER & PAGINATION TOOLBAR ── */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '14px',
          border: '1px solid #f1e4f3',
          padding: '12px 16px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px',
          alignItems: 'center',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 0 }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '11px', top: '11px' }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search student name, roll ID, phone or course..."
            style={{
              width: '100%',
              padding: '9px 12px 9px 34px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              background: '#fffdfa',
              fontSize: '13px',
              outline: 'none',
              color: '#1f0728',
            }}
          />
        </div>

        <select
          value={selectedPlanFilter}
          onChange={(e) => {
            setSelectedPlanFilter(e.target.value);
            setCurrentPage(1);
          }}
          style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fffdfa', fontSize: '12.5px', fontWeight: '600', color: '#1f0728' }}
        >
          <option value="ALL">All Plans / Courses</option>
          {plans.map((p) => (
            <option key={p._id} value={p.name}>{p.name}</option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => {
            setSelectedStatus(e.target.value);
            setCurrentPage(1);
          }}
          style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fffdfa', fontSize: '12.5px', fontWeight: '600', color: '#1f0728' }}
        >
          <option value="ALL">All Status</option>
          <option value="active">Active</option>
          <option value="enrolled">Enrolled</option>
          <option value="completed">Completed</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchTerm('');
            setSelectedPlanFilter('ALL');
            setSelectedStatus('ALL');
            setCurrentPage(1);
          }}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff', color: '#475569', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
        >
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      {/* ── DB STUDENTS TABLE ── */}
      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f1e4f3', overflow: 'hidden', boxShadow: '0 2px 10px rgba(58, 3, 78, 0.04)' }}>
        <div className="responsive-table-wrap" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: '1020px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ background: '#fffdfa', borderBottom: '1px solid #f1e4f3', color: '#6b5b76', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                <th style={{ padding: '12px 14px', width: '115px', whiteSpace: 'nowrap' }}>Roll ID</th>
                <th style={{ padding: '12px 14px', minWidth: '190px' }}>Student & Contact</th>
                <th style={{ padding: '12px 14px', minWidth: '185px' }}>Assigned Plan & Batch</th>
                <th style={{ padding: '12px 14px', minWidth: '210px' }}>Service Quotas (Used / Left)</th>
                <th style={{ padding: '12px 14px', width: '125px', whiteSpace: 'nowrap' }}>Fees / Kit</th>
                <th style={{ padding: '12px 14px', width: '100px', whiteSpace: 'nowrap' }}>Status</th>
                <th style={{ padding: '12px 14px', minWidth: '210px', textAlign: 'right', whiteSpace: 'nowrap' }}>Manage Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ padding: '44px', textAlign: 'center', color: '#831843', fontWeight: '700' }}>
                    Loading students from MongoDB...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '44px', textAlign: 'center', color: '#64748b' }}>
                    No students match the selected filters.
                  </td>
                </tr>
              ) : (
                students.map((stu) => {
                  const quotas = stu.serviceQuotas || [];
                  const totalUsed = quotas.reduce((sum, q) => sum + (q.usedCount || 0), 0);
                  const totalAllowed = quotas.reduce((sum, q) => sum + (q.totalQuota || 0), 0);
                  const totalRemaining = Math.max(0, totalAllowed - totalUsed);
                  const due = Math.max(0, (stu.totalAmount || 0) - (stu.paidAmount || 0));

                  return (
                    <tr
                      key={stu._id}
                      onClick={() => openStudentDetail(stu, 'quotas')}
                      style={{ borderBottom: '1px solid #f8fafc', cursor: 'pointer', background: activeStudent?._id === stu._id ? '#fdf4ff' : 'transparent' }}
                    >
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <span style={{ fontWeight: '800', color: '#3a034e', background: '#fdf4ff', border: '1px solid #f1e4f3', padding: '3px 8px', borderRadius: '6px' }}>
                          {stu.studentId}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: '800', color: '#1f0728' }}>{stu.name}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                          📞 {stu.phone} {stu.email ? `• ${stu.email}` : ''}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: '700', color: '#831843' }}>{stu.planName || stu.course || 'No Plan Assigned'}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{stu.batch}</div>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {quotas.slice(0, 3).map((q, idx) => (
                            <span
                              key={idx}
                              style={{
                                fontSize: '10.5px',
                                fontWeight: '700',
                                padding: '2px 7px',
                                borderRadius: '6px',
                                background: q.remainingCount === 0 ? '#fef2f2' : '#fffdfa',
                                color: q.remainingCount === 0 ? '#b91c1c' : '#3a034e',
                                border: '1px solid #f1e4f3',
                              }}
                            >
                              {q.serviceName}: {q.usedCount}/{q.totalQuota} ({q.remainingCount} left)
                            </span>
                          ))}
                          {quotas.length === 0 && (
                            <span style={{ fontSize: '11px', color: '#a55908' }}>Assign plan to unlock quotas</span>
                          )}
                        </div>
                        <div style={{ fontSize: '11px', color: '#15803d', fontWeight: '700', marginTop: '3px' }}>
                          Remaining Classes: {totalRemaining} / {totalAllowed}
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: '700', color: '#1f0728' }}>
                          ₹{(stu.paidAmount || 0).toLocaleString('en-IN')} / ₹{(stu.totalAmount || 0).toLocaleString('en-IN')}
                        </div>
                        <div style={{ fontSize: '11px', color: due > 0 ? '#a55908' : '#15803d', fontWeight: '600' }}>
                          {due > 0 ? `Due ₹${due.toLocaleString('en-IN')}` : 'Fees Clear'} • {(stu.assignedProducts || []).length} Kits
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            fontSize: '10.5px',
                            fontWeight: '700',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            textTransform: 'uppercase',
                            background: stu.status === 'completed' ? '#ecfdf5' : '#fdf4ff',
                            color: stu.status === 'completed' ? '#15803d' : '#3a034e',
                            border: '1px solid #e2e8f0',
                          }}
                        >
                          {stu.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() => openStudentDetail(stu, 'quotas')}
                            style={{ padding: '5px 10px', borderRadius: '7px', border: 'none', background: '#3a034e', color: '#fff', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer' }}
                          >
                            Class / Plan
                          </button>
                          <button
                            type="button"
                            onClick={() => openStudentDetail(stu, 'products')}
                            style={{ padding: '5px 10px', borderRadius: '7px', border: '1px solid #f1e4f3', background: '#fffdfa', color: '#831843', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer' }}
                          >
                            + Product
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(stu)}
                            title="Edit Student"
                            style={{ padding: '5px 8px', borderRadius: '7px', border: '1px solid #e2e8f0', background: '#ffffff', color: '#475569', cursor: 'pointer' }}
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(stu)}
                            title="Delete Student"
                            style={{ padding: '5px 8px', borderRadius: '7px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── PAGINATION BAR ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', padding: '12px 18px', borderTop: '1px solid #f1e4f3', background: '#fffdfa' }}>
          <div style={{ fontSize: '12.5px', color: '#6b5b76', fontWeight: '600' }}>
            Page <strong style={{ color: '#3a034e' }}>{pagination.page}</strong> of{' '}
            <strong style={{ color: '#3a034e' }}>{pagination.totalPages}</strong> ({pagination.total} students in DB)
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#3a034e', fontSize: '12px', fontWeight: '700', cursor: pagination.page <= 1 ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
              style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#3a034e', fontSize: '12px', fontWeight: '700', cursor: pagination.page >= pagination.totalPages ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          STUDENT DETAIL / ASSIGN PLAN / SERVICE LIMITS / PRODUCTS / LIVE CLASS
         ══════════════════════════════════════════════════════════════════════ */}
      {activeStudent && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '16px',
            border: '1.5px solid #e9d5ff',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxShadow: '0 4px 18px rgba(58, 3, 78, 0.07)',
          }}
        >
          {/* Student Header & Close */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #f1e4f3', paddingBottom: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#1f0728' }}>
                  {activeStudent.name} ({activeStudent.studentId})
                </h2>
                <span style={{ fontSize: '11.5px', fontWeight: '700', background: '#fdf4ff', color: '#831843', border: '1px solid #f1e4f3', padding: '2px 9px', borderRadius: '999px' }}>
                  Plan: {activeStudent.planName || activeStudent.course}
                </span>
              </div>
              <div style={{ fontSize: '12.5px', color: '#6b5b76', marginTop: '3px' }}>
                📞 {activeStudent.phone} • Batch: {activeStudent.batch}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              {[
                { id: 'quotas', label: 'Live Class & Service Limits', icon: <PlayCircle size={14} /> },
                { id: 'plan', label: 'Assign Admin Plan', icon: <Layers size={14} /> },
                { id: 'products', label: `Assign Products (${activeStudent.assignedProducts?.length || 0})`, icon: <Package size={14} /> },
                { id: 'logs', label: `Class Logs (${activeStudent.liveClassLogs?.length || 0})`, icon: <Clock size={14} /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    border: detailTab === t.id ? '1px solid #3a034e' : '1px solid #e2e8f0',
                    background: detailTab === t.id ? '#3a034e' : '#fffdfa',
                    color: detailTab === t.id ? '#ffffff' : '#334155',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  {t.icon} {t.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setActiveStudent(null)}
                style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#475569', cursor: 'pointer' }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* TAB 1: LIVE CLASS DEDUCTION & SERVICE USAGE LIMITS */}
          {detailTab === 'quotas' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ background: '#fffdfa', border: '1px solid #f1e4f3', borderRadius: '12px', padding: '14px 16px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#3a034e', marginBottom: '8px' }}>
                  Record Live Practical Class (Automatically subtracts 1 from remaining limit)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '10px', alignItems: 'end' }}>
                  <div>
                    <label style={labelSm}>Service Module</label>
                    <select
                      value={liveClassForm.serviceName}
                      onChange={(e) => setLiveClassForm({ ...liveClassForm, serviceName: e.target.value, topic: '' })}
                      style={inputStyle}
                    >
                      <option value="">Select Service...</option>
                      {(activeStudent.serviceQuotas || []).map((q, i) => (
                        <option key={i} value={q.serviceName} disabled={q.remainingCount <= 0}>
                          {q.serviceName} ({q.remainingCount} of {q.totalQuota} left)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelSm}>Sub-Service / Topic Taught</label>
                    <input
                      type="text"
                      value={liveClassForm.topic}
                      onChange={(e) => setLiveClassForm({ ...liveClassForm, topic: e.target.value })}
                      placeholder="e.g. Layer Cut / French Tips"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelSm}>Class Note</label>
                    <input
                      type="text"
                      value={liveClassForm.notes}
                      onChange={(e) => setLiveClassForm({ ...liveClassForm, notes: e.target.value })}
                      placeholder="Remarks..."
                      style={inputStyle}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleRecordLiveClass()}
                    style={{ padding: '10px 14px', borderRadius: '8px', border: 'none', background: '#15803d', color: '#fff', fontWeight: '700', fontSize: '12.5px', cursor: 'pointer' }}
                  >
                    + Log Live Class (-1 Left)
                  </button>
                </div>
              </div>

              {/* Service Quota Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '12px' }}>
                {(activeStudent.serviceQuotas || []).map((q, idx) => {
                  const exhausted = q.remainingCount <= 0;
                  return (
                    <div key={idx} style={{ background: '#ffffff', border: `1px solid ${exhausted ? '#fecaca' : '#f1e4f3'}`, borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <div style={{ fontWeight: '800', fontSize: '13.5px', color: '#1f0728' }}>
                          {q.icon || '✨'} {q.serviceName}
                        </div>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: '800',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            background: exhausted ? '#fef2f2' : '#ecfdf5',
                            color: exhausted ? '#b91c1c' : '#15803d',
                          }}
                        >
                          {q.usedCount} Done • {q.remainingCount} Left / {q.totalQuota} Max
                        </span>
                      </div>

                      {/* Sub-topics checklist */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        {(q.features || []).map((feat, fIdx) => {
                          const done = feat.status === 'COMPLETED';
                          return (
                            <div
                              key={fIdx}
                              onClick={() => {
                                if (!done && !exhausted) handleRecordLiveClass(q.serviceName, feat.name);
                              }}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '6px 9px',
                                borderRadius: '7px',
                                background: done ? '#ecfdf5' : '#fffdfa',
                                border: `1px solid ${done ? '#bbf7d0' : '#f1e4f3'}`,
                                cursor: !done && !exhausted ? 'pointer' : 'default',
                                fontSize: '12px',
                              }}
                            >
                              <span style={{ color: done ? '#065f46' : '#1f0728', textDecoration: done ? 'line-through' : 'none', fontWeight: '600' }}>
                                {done ? '✓ ' : '○ '} {feat.name}
                              </span>
                              <span style={{ fontSize: '10.5px', fontWeight: '700', color: done ? '#15803d' : exhausted ? '#b91c1c' : '#3a034e' }}>
                                {done ? 'Done' : exhausted ? 'Limit Full' : 'Mark Taught'}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f8fafc', paddingTop: '8px', gap: '8px' }}>
                        <label style={{ fontSize: '11px', color: '#6b5b76', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          Max Limit:
                          <input
                            type="number"
                            min={q.usedCount || 1}
                            max={50}
                            defaultValue={q.totalQuota}
                            onBlur={(e) => {
                              const val = Number(e.target.value);
                              if (val && val !== q.totalQuota) handleQuickUpdateQuotaMax(q.serviceName, val);
                            }}
                            style={{ width: '58px', padding: '3px 6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                          />
                        </label>

                        <button
                          type="button"
                          disabled={exhausted || actionBusy}
                          onClick={() => handleRecordLiveClass(q.serviceName, '')}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '7px',
                            border: 'none',
                            background: exhausted ? '#e2e8f0' : '#3a034e',
                            color: exhausted ? '#64748b' : '#ffffff',
                            fontSize: '11.5px',
                            fontWeight: '700',
                            cursor: exhausted ? 'not-allowed' : 'pointer',
                          }}
                        >
                          {exhausted ? 'Limit Reached' : 'Complete 1 Class'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Custom Service Limit */}
              <form onSubmit={handleAddOrUpdateLimit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '10px', alignItems: 'end', padding: '14px', background: '#fffdfa', border: '1px solid #f1e4f3', borderRadius: '12px' }}>
                <div>
                  <label style={labelSm}>Add Custom Service Name</label>
                  <input
                    type="text"
                    value={newLimitForm.serviceName}
                    onChange={(e) => setNewLimitForm({ ...newLimitForm, serviceName: e.target.value })}
                    placeholder="e.g. Mehendi Art / Draping"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelSm}>Max Allowed Usage Limit</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newLimitForm.totalQuota}
                    onChange={(e) => setNewLimitForm({ ...newLimitForm, totalQuota: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelSm}>Sub-topics (comma separated)</label>
                  <input
                    type="text"
                    value={newLimitForm.subTopics}
                    onChange={(e) => setNewLimitForm({ ...newLimitForm, subTopics: e.target.value })}
                    placeholder="Arabic Mehendi, Bridal Full Hand"
                    style={inputStyle}
                  />
                </div>
                <button type="submit" disabled={actionBusy} style={{ padding: '10px 14px', borderRadius: '8px', border: 'none', background: '#831843', color: '#fff', fontWeight: '700', fontSize: '12.5px', cursor: 'pointer' }}>
                  + Add Service Limit
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: ASSIGN ADMIN PARLOUR PLAN */}
          {detailTab === 'plan' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ background: '#fffdfa', border: '1px solid #f1e4f3', borderRadius: '12px', padding: '14px' }}>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#3a034e', marginBottom: '10px' }}>
                  Select Admin Curated Plan (Auto-Assigns Services & Usage Limits)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '10px' }}>
                  {plans.map((plan) => {
                    const isSelected = chosenPlanId === plan._id || chosenPlanId === plan.id;
                    return (
                      <div
                        key={plan._id}
                        onClick={() => setChosenPlanId(plan._id)}
                        style={{
                          padding: '14px',
                          borderRadius: '12px',
                          border: isSelected ? '2px solid #3a034e' : '1px solid #e2e8f0',
                          background: isSelected ? '#fdf4ff' : '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: '14px', color: '#1f0728' }}>{plan.name}</strong>
                          <span style={{ fontSize: '11px', fontWeight: '800', color: '#831843' }}>₹{(plan.discountPrice || plan.price).toLocaleString('en-IN')}</span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#6b5b76', margin: '4px 0 8px' }}>{plan.description}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {(plan.includedServices || []).map((srv, idx) => (
                            <span key={idx} style={{ fontSize: '10.5px', background: '#fff', border: '1px solid #f1e4f3', padding: '2px 7px', borderRadius: '5px', fontWeight: '700', color: '#3a034e' }}>
                              {srv.serviceName}: {srv.allowedUsage}x
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selectedPlanPreview && (
                  <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderTop: '1px solid #f1e4f3', paddingTop: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#475569', fontWeight: '600' }}>
                      <input
                        type="checkbox"
                        checked={resetUsageOnPlanChange}
                        onChange={(e) => setResetUsageOnPlanChange(e.target.checked)}
                      />
                      Reset completed count to 0 when applying plan
                    </label>
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={handleAssignPlan}
                      style={{ padding: '10px 18px', borderRadius: '9px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: '700', fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Check size={15} /> Assign Plan & Sync Limits
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ASSIGN PRODUCTS TO STUDENT */}
          {detailTab === 'products' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <form onSubmit={handleAssignProduct} style={{ background: '#fffdfa', border: '1px solid #f1e4f3', borderRadius: '12px', padding: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '10px', alignItems: 'end' }}>
                <div>
                  <label style={labelSm}>Parlour Product (DB Inventory)</label>
                  <select
                    value={assignProdForm.productId}
                    onChange={(e) => setAssignProdForm({ ...assignProdForm, productId: e.target.value })}
                    style={inputStyle}
                    required
                  >
                    <option value="">Choose Product...</option>
                    {products.map((prod) => (
                      <option key={prod._id} value={prod._id} disabled={(prod.stockQuantity || 0) <= 0}>
                        {prod.name} (Stock: {prod.stockQuantity} {prod.unit || 'pcs'} • ₹{prod.sellingPrice})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelSm}>Quantity</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={assignProdForm.quantity}
                    onChange={(e) => setAssignProdForm({ ...assignProdForm, quantity: e.target.value })}
                    style={inputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={labelSm}>Kit / Practical Note</label>
                  <input
                    type="text"
                    value={assignProdForm.notes}
                    onChange={(e) => setAssignProdForm({ ...assignProdForm, notes: e.target.value })}
                    placeholder="e.g. Bridal class kit"
                    style={inputStyle}
                  />
                </div>
                <button type="submit" disabled={actionBusy} style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: '700', fontSize: '12.5px', cursor: 'pointer' }}>
                  + Assign Product to Student
                </button>
              </form>

              {(activeStudent.assignedProducts || []).length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', background: '#fffdfa', borderRadius: '10px', border: '1px dashed #e2e8f0' }}>
                  No parlour products assigned to this student yet.
                </div>
              ) : (
                <div className="responsive-table-wrap" style={{ overflowX: 'auto', border: '1px solid #f1e4f3', borderRadius: '12px' }}>
                  <table style={{ width: '100%', minWidth: '680px', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#fffdfa', borderBottom: '1px solid #f1e4f3', color: '#6b5b76', fontSize: '11px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '10px 14px' }}>Product</th>
                        <th style={{ padding: '10px 14px', width: '90px', whiteSpace: 'nowrap' }}>Qty</th>
                        <th style={{ padding: '10px 14px', width: '130px', whiteSpace: 'nowrap' }}>Assigned By</th>
                        <th style={{ padding: '10px 14px', width: '120px', whiteSpace: 'nowrap' }}>Date</th>
                        <th style={{ padding: '10px 14px', width: '90px', textAlign: 'right' }}>Remove</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeStudent.assignedProducts.map((item) => (
                        <tr key={item.assignmentId} style={{ borderBottom: '1px solid #f8fafc' }}>
                          <td style={{ padding: '10px 14px' }}>
                            <strong style={{ color: '#1f0728' }}>{item.productName}</strong>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>{item.category} • {item.notes}</div>
                          </td>
                          <td style={{ padding: '10px 14px', fontWeight: '700', whiteSpace: 'nowrap' }}>
                            {item.quantity} {item.unit || 'pcs'}
                          </td>
                          <td style={{ padding: '10px 14px', color: '#475569' }}>{item.assignedBy || 'Staff'}</td>
                          <td style={{ padding: '10px 14px', color: '#64748b', whiteSpace: 'nowrap' }}>
                            {item.assignedAt ? new Date(item.assignedAt).toLocaleDateString() : '—'}
                          </td>
                          <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                            <button
                              type="button"
                              onClick={() => handleRemoveAssignedProduct(item.assignmentId)}
                              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontSize: '11px', cursor: 'pointer' }}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LIVE CLASS LOGS */}
          {detailTab === 'logs' && (
            <div>
              {(activeStudent.liveClassLogs || []).length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', background: '#fffdfa', borderRadius: '10px', border: '1px dashed #e2e8f0' }}>
                  No live practical sessions logged yet.
                </div>
              ) : (
                <div className="responsive-table-wrap" style={{ overflowX: 'auto', border: '1px solid #f1e4f3', borderRadius: '12px' }}>
                  <table style={{ width: '100%', minWidth: '720px', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#fffdfa', borderBottom: '1px solid #f1e4f3', color: '#6b5b76', fontSize: '11px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '10px 14px', width: '130px', whiteSpace: 'nowrap' }}>Date</th>
                        <th style={{ padding: '10px 14px' }}>Service & Topic</th>
                        <th style={{ padding: '10px 14px', width: '110px', whiteSpace: 'nowrap' }}>Units / Left</th>
                        <th style={{ padding: '10px 14px', width: '140px' }}>Instructor</th>
                        <th style={{ padding: '10px 14px' }}>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeStudent.liveClassLogs.map((log, i) => (
                        <tr key={log.logId || i} style={{ borderBottom: '1px solid #f8fafc' }}>
                          <td style={{ padding: '10px 14px', whiteSpace: 'nowrap', color: '#475569' }}>
                            {log.date ? new Date(log.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                          </td>
                          <td style={{ padding: '10px 14px' }}>
                            <strong style={{ color: '#831843' }}>{log.serviceName}</strong>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>{log.topic}</div>
                          </td>
                          <td style={{ padding: '10px 14px', whiteSpace: 'nowrap', fontWeight: '700', color: '#15803d' }}>
                            -{log.unitsUsed || 1} ({log.remainingAfter ?? '—'} left)
                          </td>
                          <td style={{ padding: '10px 14px', color: '#1f0728' }}>{log.instructorName || 'Staff'}</td>
                          <td style={{ padding: '10px 14px', color: '#64748b' }}>{log.notes || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── MODAL: ENROLL / EDIT STUDENT ── */}
      {formModalOpen && (
        <div style={modalOverlayStyle} onClick={(e) => e.target === e.currentTarget && setFormModalOpen(false)}>
          <div style={modalCardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#1f0728' }}>
                {editingStudent ? `Edit Student (${editingStudent.studentId})` : 'Enroll New Academy Student'}
              </h2>
              <button type="button" onClick={() => setFormModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '10px' }}>
                <div>
                  <label style={labelSm}>Full Name *</label>
                  <input type="text" required value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>Phone Number *</label>
                  <input type="tel" required value={studentForm.phone} onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '10px' }}>
                <div>
                  <label style={labelSm}>Email</label>
                  <input type="email" value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>Assign Admin Plan (Auto Quotas)</label>
                  <select
                    value={studentForm.planId}
                    onChange={(e) => {
                      const p = plans.find((x) => x._id === e.target.value);
                      setStudentForm({
                        ...studentForm,
                        planId: e.target.value,
                        course: p ? p.name : studentForm.course,
                        totalAmount: p ? p.discountPrice || p.price : studentForm.totalAmount,
                      });
                    }}
                    style={inputStyle}
                  >
                    <option value="">Custom / Select Plan...</option>
                    {plans.map((p) => (
                      <option key={p._id} value={p._id}>{p.name} (₹{p.discountPrice || p.price})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: '10px' }}>
                <div>
                  <label style={labelSm}>Total Fee (₹)</label>
                  <input type="number" value={studentForm.totalAmount} onChange={(e) => setStudentForm({ ...studentForm, totalAmount: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>Paid Fee (₹)</label>
                  <input type="number" value={studentForm.paidAmount} onChange={(e) => setStudentForm({ ...studentForm, paidAmount: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelSm}>Status</label>
                  <select value={studentForm.status} onChange={(e) => setStudentForm({ ...studentForm, status: e.target.value })} style={inputStyle}>
                    <option value="active">Active</option>
                    <option value="enrolled">Enrolled</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={labelSm}>Batch Timing</label>
                <input type="text" value={studentForm.batch} onChange={(e) => setStudentForm({ ...studentForm, batch: e.target.value })} style={inputStyle} />
              </div>

              <div>
                <label style={labelSm}>Notes</label>
                <input type="text" value={studentForm.notes} onChange={(e) => setStudentForm({ ...studentForm, notes: e.target.value })} style={inputStyle} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                <button type="button" onClick={() => setFormModalOpen(false)} style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontWeight: '700', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={savingStudent} style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: '700', cursor: 'pointer' }}>
                  {savingStudent ? 'Saving...' : editingStudent ? 'Save Changes' : 'Enroll Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const labelSm = { display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#6b5b76', marginBottom: '4px' };
const inputStyle = { width: '100%', padding: '9px 11px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff', fontSize: '13px', color: '#1f0728', outline: 'none', boxSizing: 'border-box' };
const modalOverlayStyle = { position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' };
const modalCardStyle = { background: '#ffffff', borderRadius: '16px', border: '1px solid #f1e4f3', padding: '24px', width: '100%', maxWidth: '580px', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 40px rgba(0,0,0,0.18)' };
