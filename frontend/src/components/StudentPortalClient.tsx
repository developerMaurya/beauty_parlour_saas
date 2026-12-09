'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Plus,
  Wallet,
} from 'lucide-react';
import { studentService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';

type StudentTab =
  | 'overview'
  | 'courses'
  | 'attendance'
  | 'payments'
  | 'certificates'
  | 'support';

export function StudentPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<StudentTab>('overview');
  const [courseFilter, setCourseFilter] = useState<'ALL' | 'PARLOUR' | 'SOFTWARE' | 'COMPUTER'>('ALL');
  const [dash, setDash] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [paymentData, setPaymentData] = useState<{ payments: any[]; installments: any[] }>({
    payments: [],
    installments: [],
  });
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState({ leaveType: 'personal', fromDate: '', toDate: '', reason: '' });
  const [helpForm, setHelpForm] = useState({ requestType: 'ACADEMIC_DOUBT', subject: '', details: '' });
  const [msg, setMsg] = useState('');

  async function loadAll() {
    const [d, c, sch, cert, att, lv, pay, tst, reqs] = await Promise.allSettled([
      studentService.getDashboard(),
      studentService.getCourses(),
      studentService.getSchedule(),
      studentService.getCertificates(),
      studentService.getAttendance(),
      studentService.getLeaves(),
      studentService.getPayments(),
      studentService.getTests(),
      studentService.getRequests(),
    ]);
    if (d.status === 'fulfilled') setDash(d.value?.data || null);
    if (c.status === 'fulfilled') setCourses(Array.isArray(c.value?.data) ? c.value.data : []);
    if (sch.status === 'fulfilled') setSchedule(Array.isArray(sch.value?.data) ? sch.value.data : []);
    if (cert.status === 'fulfilled') setCerts(Array.isArray(cert.value?.data) ? cert.value.data : []);
    if (att.status === 'fulfilled') setAttendance(Array.isArray(att.value?.data) ? att.value.data : []);
    if (lv.status === 'fulfilled') setLeaves(Array.isArray(lv.value?.data) ? lv.value.data : []);
    if (pay.status === 'fulfilled' && pay.value?.data) {
      setPaymentData({
        payments: Array.isArray(pay.value.data.payments) ? pay.value.data.payments : [],
        installments: Array.isArray(pay.value.data.installments) ? pay.value.data.installments : [],
      });
    }
    if (tst.status === 'fulfilled') setTests(Array.isArray(tst.value?.data) ? tst.value.data : []);
    if (reqs.status === 'fulfilled') setRequests(Array.isArray(reqs.value?.data) ? reqs.value.data : []);
  }

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push('/student/login');
      return;
    }
    loadAll();
  }, [ready, user, router]);

  const handleLogout = () => {
    logout();
    router.push('/student/login');
  };

  async function handleApplyLeave(e: React.FormEvent) {
    e.preventDefault();
    if (!leaveForm.fromDate || !leaveForm.toDate) return;
    await studentService.applyLeave(leaveForm);
    setLeaveForm({ leaveType: 'personal', fromDate: '', toDate: '', reason: '' });
    setLeaveModalOpen(false);
    setMsg('Leave request submitted to Coordinator!');
    loadAll();
  }

  async function handleSubmitHelp(e: React.FormEvent) {
    e.preventDefault();
    if (!helpForm.subject.trim()) return;
    await studentService.createRequest(helpForm);
    setHelpForm({ requestType: 'ACADEMIC_DOUBT', subject: '', details: '' });
    setHelpModalOpen(false);
    setMsg('Coordinator help request submitted!');
    loadAll();
  }

  const totalFees = Number(dash?.student?.totalFees || 0);
  const paidFees = Number(dash?.student?.paidAmount || 0);
  const dueFees = Math.max(0, totalFees - paidFees);
  const presentDays = attendance.filter((a) => String(a.status || '').toLowerCase() === 'present').length;
  const visibleCourses = courseFilter === 'ALL' ? courses : courses.filter((c) => c.vertical === courseFilter);

  const navItems: Array<{ id: StudentTab; label: string; icon: React.ElementType }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'courses', label: `Courses & Exams (${courses.length})`, icon: BookOpen },
    { id: 'attendance', label: `Attendance & Leaves (${attendance.length})`, icon: CalendarCheck },
    { id: 'payments', label: `Fee Ledger (${paymentData.payments.length})`, icon: Wallet },
    { id: 'certificates', label: `Certificates (${certs.length})`, icon: Award },
    { id: 'support', label: `Help Desk (${requests.length})`, icon: HelpCircle },
  ];

  return (
    <div className="kashi-admin-shell min-h-screen bg-[#F4F7FB] pb-12 text-[#1E293B]">
      {/* Unified Header Navigation (Works Identically Across Mobile & Desktop) */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="kashi-container flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 no-underline">
              <img
                src="/kashi-logo.png"
                alt="Kashi"
                className="h-9 w-auto rounded-lg border border-[#E2E8F0] bg-white p-0.5 object-contain"
              />
              <div className="leading-tight">
                <p className="text-xs font-semibold tracking-tight text-[#1E293B] m-0">
                  Kashi Academy &amp; Interns Portal
                </p>
                <p className="text-[11px] text-[#64748B] m-0">
                  {user?.name || 'Student Workspace'} {dash?.student?.rollNumber ? `• ${dash.student.rollNumber}` : ''}
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#1E293B] no-underline hover:bg-slate-100"
            >
              Public Hub
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#1E293B] cursor-pointer hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Scrollable Web Tab Bar Across All Devices */}
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="kashi-container app-scroll-pills py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium cursor-pointer transition whitespace-nowrap ${
                    active
                      ? 'border-0 bg-[#4F46E5] text-white shadow-xs'
                      : 'border border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="kashi-container pt-6 space-y-5">
        {/* Clean Midnight Slate Identity Hero */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 text-white shadow-sm"
          style={{ background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)' }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-indigo-500/20 border border-indigo-400/30">
              <GraduationCap className="h-6 w-6 text-indigo-300" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-white m-0">{user?.name || 'Academy Scholar'}</h1>
              <p className="text-xs text-slate-300 mt-1 m-0">
                {dash?.student?.course || 'Certified Professional Program'}
                {dash?.student?.rollNumber ? ` • Roll No: ${dash.student.rollNumber}` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3.5 py-1.5 text-xs font-medium text-indigo-100">
              {dash?.student?.vertical === 'COMPUTER'
                ? 'Computer Institute Track'
                : dash?.student?.vertical === 'SOFTWARE'
                  ? 'RB Software Engineering Intern'
                  : 'Golden Beauty Parlour Academy'}
            </span>
            <button
              type="button"
              onClick={() => setLeaveModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] border-0 cursor-pointer hover:bg-slate-100"
            >
              <Plus size={13} /> Apply Leave
            </button>
          </div>
        </div>

        {msg && (
          <div className="rounded-xl bg-[#4F46E5] px-4 py-3 text-xs font-medium text-white flex items-center justify-between">
            <span>{msg}</span>
            <button type="button" onClick={() => setMsg('')} className="border-0 bg-transparent text-white font-semibold cursor-pointer">
              ✕
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase text-[#64748B] m-0">Enrolled Courses</p>
            <p className="mt-1 text-2xl font-semibold text-[#1E293B] m-0">{dash?.coursesCount ?? courses.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-[#64748B] m-0">
              <CalendarCheck className="h-3.5 w-3.5 text-indigo-600" /> Present Days
            </p>
            <p className="mt-1 text-2xl font-semibold text-[#1E293B] m-0">{presentDays} Days</p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-[#64748B] m-0">
              <Wallet className="h-3.5 w-3.5 text-emerald-600" /> Fees Paid / Due
            </p>
            <p className="mt-1 text-lg font-semibold text-emerald-700 m-0">
              ₹{paidFees.toLocaleString('en-IN')}{' '}
              <span className="text-xs font-medium text-rose-600">/ Due ₹{dueFees.toLocaleString('en-IN')}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-[#64748B] m-0">
              <Award className="h-3.5 w-3.5 text-amber-600" /> Certificates
            </p>
            <p className="mt-1 text-2xl font-semibold text-[#1E293B] m-0">{certs.length}</p>
          </div>
        </div>

        {/* Practice Quotas Bar */}
        {tab === 'overview' && Array.isArray(dash?.student?.serviceQuotas) && dash.student.serviceQuotas.length > 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#1E293B] m-0">
              Practical Service Quotas ({dash.student.planName || 'Active Track'})
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {dash.student.serviceQuotas.map((q: any, idx: number) => {
                const total = Math.max(1, Number(q.totalLimit || 1));
                const rem = Math.max(0, Number(q.remainingLimit || 0));
                const pct = Math.min(100, Math.round((rem / total) * 100));
                return (
                  <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                    <div className="flex justify-between font-semibold text-[#1E293B]">
                      <span>{q.serviceName}</span>
                      <span>
                        {rem} / {total}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-[#4F46E5] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* OVERVIEW / COURSES & SCHEDULE */}
        {(tab === 'overview' || tab === 'courses') && (
          <div className="space-y-4">
            <ModernDataList
              title="Curriculum, Courses & Study Modules"
              subtitle="Click View on any course to inspect syllabus modules and study materials"
              rows={visibleCourses}
              getRowId={(c) => c.id}
              searchKeys={(c) => `${c.name || ''} ${c.vertical || ''} ${c.category || ''}`}
              headerRight={
                <div className="flex flex-wrap gap-1.5">
                  {(['ALL', 'PARLOUR', 'SOFTWARE', 'COMPUTER'] as const).map((trk) => (
                    <button
                      key={trk}
                      type="button"
                      onClick={() => setCourseFilter(trk)}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium border cursor-pointer ${
                        courseFilter === trk
                          ? 'border-[#4F46E5] bg-[#4F46E5] text-white'
                          : 'border-[#E2E8F0] bg-white text-[#64748B]'
                      }`}
                    >
                      {trk === 'COMPUTER' ? 'Computer' : trk}
                    </button>
                  ))}
                </div>
              }
              columns={[
                {
                  key: 'name',
                  label: 'Course & Track',
                  sortValue: (c) => c.name || '',
                  render: (c) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{c.name}</p>
                      <p className="text-[11px] text-[#64748B] m-0">
                        {c.vertical} • {c.duration} Months • {c.totalClasses} Sessions
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'fee',
                  label: 'Course Fee',
                  render: (c) => (
                    <span className="mono-num font-semibold text-[#1E293B]">
                      ₹{Number(c.fee || 0).toLocaleString('en-IN')}
                    </span>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: () => (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                      ACTIVE
                    </span>
                  ),
                },
              ]}
            />

            {tab === 'courses' && (
              <div className="grid gap-4 lg:grid-cols-2">
                <ModernDataList
                  title="Class Timetable & Sessions"
                  rows={schedule}
                  getRowId={(s, idx) => s.id || String(idx)}
                  searchKeys={(s) => `${s.topic || ''} ${s.course?.name || ''} ${s.dayOfWeek || ''}`}
                  columns={[
                    {
                      key: 'cls',
                      label: 'Session & Course',
                      render: (s) => (
                        <div>
                          <p className="font-semibold text-[#1E293B] m-0">{s.topic || s.course?.name || 'Batch Class'}</p>
                          <p className="text-[11px] text-[#64748B] m-0">
                            {s.dayOfWeek || s.date || 'Scheduled'} • {s.startTime || '10:00 AM'}
                          </p>
                        </div>
                      ),
                    },
                    {
                      key: 'status',
                      label: 'Status',
                      render: (s) => (
                        <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                          {s.status || 'SCHEDULED'}
                        </span>
                      ),
                    },
                  ]}
                />

                <ModernDataList
                  title="Exams & Practical Assessments"
                  rows={tests}
                  getRowId={(t) => t.id}
                  searchKeys={(t) => `${t.title || ''} ${t.course?.name || ''}`}
                  columns={[
                    {
                      key: 'test',
                      label: 'Assessment',
                      render: (t) => (
                        <div>
                          <p className="font-semibold text-[#1E293B] m-0">{t.title}</p>
                          <p className="text-[11px] text-[#64748B] m-0">
                            {t.course?.name || 'Course'} • {t.durationMinutes || 60} mins
                          </p>
                        </div>
                      ),
                    },
                    {
                      key: 'marks',
                      label: 'Max / Pass Marks',
                      render: (t) => (
                        <span className="mono-num font-semibold text-[#1E293B]">
                          {t.totalMarks} / {t.passingMarks || 40}
                        </span>
                      ),
                    },
                    {
                      key: 'status',
                      label: 'Status',
                      render: () => (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                          READY
                        </span>
                      ),
                    },
                  ]}
                />
              </div>
            )}
          </div>
        )}

        {/* ATTENDANCE & LEAVES */}
        {tab === 'attendance' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <ModernDataList
              title="Daily Attendance Log"
              rows={attendance}
              getRowId={(a, idx) => a.id || String(idx)}
              searchKeys={(a) => `${a.date || ''} ${a.status || ''} ${a.notes || ''}`}
              columns={[
                {
                  key: 'date',
                  label: 'Date & Remarks',
                  render: (a) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{a.date}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{a.notes || 'Regular batch session'}</p>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (a) => (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        String(a.status).toLowerCase() === 'present'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {a.status}
                    </span>
                  ),
                },
              ]}
            />

            <ModernDataList
              title="Leave Requests History"
              rows={leaves}
              getRowId={(lv) => lv.id}
              searchKeys={(lv) => `${lv.reason || ''} ${lv.status || ''}`}
              headerRight={
                <button
                  type="button"
                  onClick={() => setLeaveModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white border-0 cursor-pointer"
                >
                  <Plus size={13} /> Apply Leave
                </button>
              }
              columns={[
                {
                  key: 'reason',
                  label: 'Dates & Reason',
                  render: (lv) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{lv.reason}</p>
                      <p className="text-[11px] text-[#64748B] m-0">
                        {String(lv.fromDate).slice(0, 10)} → {String(lv.toDate).slice(0, 10)}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (lv) => (
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      {lv.status || 'PENDING'}
                    </span>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* FEE LEDGER & INSTALLMENTS */}
        {tab === 'payments' && (
          <div className="space-y-4">
            <ModernDataList
              title="Fee Payments & Receipts Ledger"
              subtitle={`Total Course Fee: ₹${totalFees.toLocaleString('en-IN')} • Paid: ₹${paidFees.toLocaleString('en-IN')} • Balance Due: ₹${dueFees.toLocaleString('en-IN')}`}
              rows={paymentData.payments}
              getRowId={(p) => p.id}
              searchKeys={(p) => `${p.receiptNumber || ''} ${p.paymentMethod || ''}`}
              columns={[
                {
                  key: 'receipt',
                  label: 'Receipt & Mode',
                  render: (p) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{p.receiptNumber || 'Fee Receipt'}</p>
                      <p className="text-[11px] text-[#64748B] m-0">
                        {String(p.paymentDate).slice(0, 10)} • {p.paymentMethod}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'amount',
                  label: 'Paid Amount',
                  render: (p) => (
                    <span className="mono-num font-semibold text-emerald-700">
                      ₹{Number(p.finalAmount || p.amount || 0).toLocaleString('en-IN')}
                    </span>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: () => (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                      PAID
                    </span>
                  ),
                },
              ]}
            />

            {paymentData.installments.length > 0 && (
              <ModernDataList
                title="Installment Schedule"
                rows={paymentData.installments}
                getRowId={(ins) => ins.id}
                searchKeys={(ins) => `${ins.installmentNumber || ''} ${ins.status || ''}`}
                columns={[
                  {
                    key: 'inst',
                    label: 'Installment & Due Date',
                    render: (ins) => (
                      <div>
                        <p className="font-semibold text-[#1E293B] m-0">Installment #{ins.installmentNumber}</p>
                        <p className="text-[11px] text-[#64748B] m-0">Due: {String(ins.dueDate).slice(0, 10)}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'amt',
                    label: 'Amount',
                    render: (ins) => <span className="mono-num font-semibold">₹{Number(ins.amount || 0).toLocaleString('en-IN')}</span>,
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    render: (ins) => (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800">
                        {ins.status}
                      </span>
                    ),
                  },
                ]}
              />
            )}
          </div>
        )}

        {/* CERTIFICATES */}
        {(tab === 'overview' || tab === 'certificates') && (
          <ModernDataList
            title="Verified Completion Certificates"
            subtitle="Certificates issued automatically upon course & practical completion"
            rows={certs}
            getRowId={(cert, idx) => cert.id || String(idx)}
            searchKeys={(cert) => `${cert.title || cert.courseName || ''} ${cert.certificateNumber || ''}`}
            columns={[
              {
                key: 'cert',
                label: 'Certificate & Course',
                render: (cert) => (
                  <div>
                    <p className="font-semibold text-[#1E293B] m-0">{cert.title || cert.courseName || 'Completion Certificate'}</p>
                    <p className="text-[11px] text-[#64748B] m-0">
                      No: {cert.certificateNumber || 'KASHI-CERT'} • Issued {String(cert.issueDate || cert.issuedAt || '').slice(0, 10)}
                    </p>
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Verification',
                render: () => (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                    <CheckCircle2 size={11} /> VERIFIED
                  </span>
                ),
              },
            ]}
          />
        )}

        {/* ACADEMIC SUPPORT DESK */}
        {tab === 'support' && (
          <ModernDataList
            title="Student Academic Help Desk & Coordinator Requests"
            rows={requests}
            getRowId={(r) => r.id}
            searchKeys={(r) => `${r.subject || ''} ${r.requestType || ''} ${r.details || ''}`}
            headerRight={
              <button
                type="button"
                onClick={() => setHelpModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white border-0 cursor-pointer"
              >
                <Plus size={13} /> Ask Coordinator
              </button>
            }
            columns={[
              {
                key: 'subj',
                label: 'Subject & Details',
                render: (r) => (
                  <div>
                    <p className="font-semibold text-[#1E293B] m-0">{r.subject}</p>
                    <p className="text-[11px] text-[#64748B] m-0">{r.requestType} • {r.details}</p>
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => (
                  <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                    {r.status || 'OPEN'}
                  </span>
                ),
              },
            ]}
          />
        )}
      </div>

      {/* Apply Leave Modal */}
      <ModernModal open={leaveModalOpen} onClose={() => setLeaveModalOpen(false)} title="Apply for Academic Leave">
        <form onSubmit={handleApplyLeave} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="date"
              required
              value={leaveForm.fromDate}
              onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
            <input
              type="date"
              required
              value={leaveForm.toDate}
              onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
          </div>
          <input
            required
            placeholder="Reason for leave *"
            value={leaveForm.reason}
            onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            Submit Leave Request
          </button>
        </form>
      </ModernModal>

      {/* Ask Coordinator Modal */}
      <ModernModal open={helpModalOpen} onClose={() => setHelpModalOpen(false)} title="Ask Academy / Batch Coordinator">
        <form onSubmit={handleSubmitHelp} className="space-y-3">
          <select
            value={helpForm.requestType}
            onChange={(e) => setHelpForm({ ...helpForm, requestType: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
          >
            <option value="ACADEMIC_DOUBT">Academic / Batch Timing Doubt</option>
            <option value="PRACTICAL_SESSION">Extra Practical Kit / Chair Request</option>
            <option value="CERTIFICATE_NAME">Certificate Name / Detail Check</option>
            <option value="FEE_INSTALLMENT">Fee Installment Query</option>
          </select>
          <input
            required
            placeholder="Subject *"
            value={helpForm.subject}
            onChange={(e) => setHelpForm({ ...helpForm, subject: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
          />
          <textarea
            rows={3}
            placeholder="Describe your request..."
            value={helpForm.details}
            onChange={(e) => setHelpForm({ ...helpForm, details: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            Send Request
          </button>
        </form>
      </ModernModal>
    </div>
  );
}
