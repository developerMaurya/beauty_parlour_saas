'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Wallet,
} from 'lucide-react';
import { studentService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { MobileBottomNav } from '@/components/shell/MobileBottomNav';

type StudentTab = 'overview' | 'courses' | 'attendance' | 'payments' | 'certificates';

export function StudentPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<StudentTab>('overview');
  const [courseFilter, setCourseFilter] = useState<'ALL' | 'PARLOUR' | 'SOFTWARE' | 'COMPUTER'>('ALL');
  const [dash, setDash] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [paymentData, setPaymentData] = useState<{ payments: any[]; installments: any[] }>({ payments: [], installments: [] });
  const [leaveForm, setLeaveForm] = useState({ leaveType: 'personal', fromDate: '', toDate: '', reason: '' });
  const [msg, setMsg] = useState('');

  async function loadAll() {
    const [d, c, cert, att, lv, pay, tst] = await Promise.allSettled([
      studentService.getDashboard(),
      studentService.getCourses(),
      studentService.getCertificates(),
      studentService.getAttendance(),
      studentService.getLeaves(),
      studentService.getPayments(),
      studentService.getTests(),
    ]);
    if (d.status === 'fulfilled') setDash(d.value?.data || null);
    if (c.status === 'fulfilled') setCourses(Array.isArray(c.value?.data) ? c.value.data : []);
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
    setMsg('Leave request submitted to Admin Coordinator!');
    loadAll();
  }

  const totalFees = Number(dash?.student?.totalFees || 0);
  const paidFees = Number(dash?.student?.paidAmount || 0);
  const dueFees = Math.max(0, totalFees - paidFees);
  const presentDays = attendance.filter((a) => String(a.status || '').toLowerCase() === 'present').length;

  return (
    <div style={{ minHeight: '100vh', background: '#F8F5F0' }} className="pb-24 lg:pb-12 text-[#09090B]">
      {/* Architectural Noir + Ivory App Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E0D5] bg-white/95 backdrop-blur-md">
        <div className="kashi-container flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/kashi-logo.png" alt="Kashi" className="h-9 w-auto rounded-lg border border-[#E6E0D5] bg-white p-0.5 object-contain" />
            <div className="leading-tight">
              <p className="text-xs font-black tracking-tight text-[#09090B] m-0">Kashi Academy &amp; Interns Portal</p>
              <p className="text-[11px] font-semibold text-zinc-500 m-0">{user?.name || 'Student Desk'}</p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1 rounded-xl border border-[#E6E0D5] bg-[#F8F5F0] p-1">
            {([
              { id: 'overview', label: 'Overview' },
              { id: 'courses', label: `Courses & Exams (${courses.length})` },
              { id: 'attendance', label: `Attendance & Leaves (${attendance.length})` },
              { id: 'payments', label: 'Fee Ledger' },
              { id: 'certificates', label: `Certificates (${certs.length})` },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold border-0 cursor-pointer transition ${
                  tab === item.id ? 'bg-[#09090B] text-white' : 'bg-transparent text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E0D5] bg-[#F8F5F0] px-3.5 py-2 text-xs font-bold text-[#09090B] cursor-pointer transition hover:bg-zinc-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="kashi-container pt-6 sm:pt-8 space-y-5">
        {/* Executive Identity Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#09090B] p-6 text-white shadow-lg">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12 border border-white/20">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white m-0">{user?.name || 'Academy Scholar'}</h1>
              <p className="text-xs text-zinc-300 mt-1 m-0">
                {dash?.student?.course || 'Certified Professional Program'} {dash?.student?.rollNumber ? `• Roll: ${dash.student.rollNumber}` : ''}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold text-white">
            {dash?.student?.vertical === 'COMPUTER'
              ? 'Computer Institute Track'
              : dash?.student?.vertical === 'SOFTWARE'
                ? 'RB Software Engineering Intern'
                : 'Golden Beauty Parlour Academy'}
          </span>
        </div>

        {msg && (
          <div className="rounded-2xl bg-[#09090B] px-4 py-3 text-xs font-bold text-white flex items-center justify-between">
            <span>{msg}</span>
            <button type="button" onClick={() => setMsg('')} className="border-0 bg-transparent text-white font-black cursor-pointer">✕</button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
            <p className="text-[11px] font-bold uppercase text-zinc-500 m-0">Enrolled Courses</p>
            <p className="mt-1 text-2xl font-black text-[#09090B] m-0">{dash?.coursesCount ?? courses.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
            <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-zinc-500 m-0">
              <CalendarCheck className="h-3.5 w-3.5" /> Attendance Logged
            </p>
            <p className="mt-1 text-2xl font-black text-[#09090B] m-0">{presentDays} Days</p>
          </div>
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
            <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-zinc-500 m-0">
              <Wallet className="h-3.5 w-3.5" /> Fees Paid / Due
            </p>
            <p className="mt-1 text-lg font-black text-emerald-700 m-0">
              ₹{paidFees.toLocaleString('en-IN')} <span className="text-xs font-bold text-rose-600">/ Due ₹{dueFees.toLocaleString('en-IN')}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
            <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-zinc-500 m-0">
              <Award className="h-3.5 w-3.5" /> Verified Certificates
            </p>
            <p className="mt-1 text-2xl font-black text-[#09090B] m-0">{certs.length}</p>
          </div>
        </div>

        {/* Practice Quotas Bar */}
        {tab === 'overview' && Array.isArray(dash?.student?.serviceQuotas) && dash.student.serviceQuotas.length > 0 && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
            <h2 className="text-sm font-black text-[#09090B] m-0">
              Practical Service Quotas ({dash.student.planName || 'Active Track'})
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {dash.student.serviceQuotas.map((q: any, idx: number) => {
                const total = Math.max(1, Number(q.totalLimit || 1));
                const rem = Math.max(0, Number(q.remainingLimit || 0));
                const pct = Math.min(100, Math.round((rem / total) * 100));
                return (
                  <div key={idx} className="rounded-xl border border-[#E6E0D5] bg-[#F8F5F0] p-3.5 text-xs">
                    <div className="flex justify-between font-bold text-[#09090B]">
                      <span>{q.serviceName}</span>
                      <span>{rem} / {total}</span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-zinc-200 overflow-hidden">
                      <div className="h-full bg-[#09090B] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Courses & Exams */}
        {(tab === 'overview' || tab === 'courses') && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-black text-[#09090B] m-0">
                <BookOpen className="h-4 w-4" /> Curriculum, Modules &amp; Assessments
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'PARLOUR', 'SOFTWARE', 'COMPUTER'] as const).map((trk) => (
                  <button
                    key={trk}
                    type="button"
                    onClick={() => setCourseFilter(trk)}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-bold border-0 cursor-pointer ${
                      courseFilter === trk ? 'bg-[#09090B] text-white' : 'bg-[#F8F5F0] text-zinc-600'
                    }`}
                  >
                    {trk === 'COMPUTER' ? 'Computer (CCC/Tally)' : trk}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {(courseFilter === 'ALL' ? courses : courses.filter((c) => c.vertical === courseFilter)).map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-4">
                  <span className="rounded bg-[#09090B] px-2 py-0.5 text-[10px] font-bold uppercase text-white">{c.vertical}</span>
                  <h3 className="mt-2 text-sm font-extrabold text-[#09090B] m-0">{c.name}</h3>
                  <p className="mt-1 text-xs text-zinc-600 m-0">{c.duration} Months • {c.totalClasses} Sessions</p>
                </div>
              ))}
            </div>
            {tests.length > 0 && (
              <div className="border-t border-zinc-100 pt-3">
                <p className="text-xs font-extrabold text-[#09090B] mb-2">Scheduled Tests &amp; Exams ({tests.length})</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {tests.map((t) => (
                    <div key={t.id} className="rounded-xl border border-[#E6E0D5] bg-white p-3 text-xs flex justify-between items-center">
                      <span><strong>{t.title}</strong> ({t.course?.name || 'Course'})</span>
                      <span className="font-bold text-zinc-600">{t.totalMarks} Marks • {t.durationMinutes}m</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Attendance & Leaves */}
        {tab === 'attendance' && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
              <h2 className="text-base font-black text-[#09090B] m-0">Daily Check-In / Attendance History</h2>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {attendance.map((a, idx) => (
                  <div key={a.id || idx} className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-3 text-xs flex justify-between items-center">
                    <span><strong>{a.date}</strong> {a.notes ? `• ${a.notes}` : ''}</span>
                    <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">{a.status}</span>
                  </div>
                ))}
                {attendance.length === 0 && <p className="text-xs text-zinc-500">Attendance logs synced by Admin will appear here.</p>}
              </div>
            </div>

            <form onSubmit={handleApplyLeave} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
              <h2 className="text-base font-black text-[#09090B] m-0">Apply for Leave ({leaves.length} requests)</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input type="date" required value={leaveForm.fromDate} onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })} className="rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3 py-2 text-xs" />
                <input type="date" required value={leaveForm.toDate} onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })} className="rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3 py-2 text-xs" />
              </div>
              <input required placeholder="Reason for leave..." value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} className="w-full rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3 py-2 text-xs" />
              <button type="submit" className="rounded-xl bg-[#09090B] border-0 px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer">Submit Leave Request</button>
              <div className="space-y-1.5 pt-2">
                {leaves.map((lv) => (
                  <div key={lv.id} className="text-xs flex justify-between border-b border-zinc-100 py-1.5">
                    <span>{String(lv.fromDate).slice(0, 10)} → {lv.reason}</span>
                    <strong className="uppercase">{lv.status}</strong>
                  </div>
                ))}
              </div>
            </form>
          </div>
        )}

        {/* Fee Ledger */}
        {tab === 'payments' && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
            <h2 className="flex items-center gap-2 text-base font-black text-[#09090B] m-0">
              <ClipboardList className="h-4 w-4" /> Fee Payments &amp; Installment Schedule
            </h2>
            <div className="space-y-2 text-xs">
              {paymentData.payments.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-3.5 flex justify-between items-center">
                  <div>
                    <strong className="text-[#09090B]">{p.receiptNumber || 'Fee Receipt'}</strong>
                    <div className="text-zinc-500 mt-0.5">{String(p.paymentDate).slice(0, 10)} • {p.paymentMethod}</div>
                  </div>
                  <strong className="text-sm text-emerald-700">₹{Number(p.finalAmount || p.amount).toLocaleString('en-IN')}</strong>
                </div>
              ))}
              {paymentData.payments.length === 0 && (
                <p className="text-xs text-zinc-500">Total Fee: ₹{totalFees.toLocaleString('en-IN')} • Paid: ₹{paidFees.toLocaleString('en-IN')} • Pending: ₹{dueFees.toLocaleString('en-IN')}</p>
              )}
            </div>
          </div>
        )}

        {/* Certificates */}
        {(tab === 'overview' || tab === 'certificates') && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-black text-[#09090B] m-0">
              <Award className="h-4 w-4" /> Earned Verified Certificates ({certs.length})
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {certs.map((cert: any, idx: number) => (
                <div key={cert.id || idx} className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold text-[#09090B] m-0">{cert.title || cert.courseName || 'Completion Certificate'}</p>
                    <p className="mt-1 text-xs text-zinc-500 m-0">Certificate No: {cert.certificateNumber || 'KASHI-CERT'} • Issued {String(cert.issueDate || cert.issuedAt || '').slice(0, 10)}</p>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                </div>
              ))}
              {certs.length === 0 && <p className="text-xs text-zinc-500">Certificates appear automatically once issued by Admin.</p>}
            </div>
          </div>
        )}
      </div>

      <MobileBottomNav
        items={[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard, active: tab === 'overview', onClick: () => setTab('overview') },
          { id: 'courses', label: 'Courses', icon: BookOpen, active: tab === 'courses', onClick: () => setTab('courses'), badge: courses.length || undefined },
          { id: 'attendance', label: 'Attend', icon: CalendarCheck, active: tab === 'attendance', onClick: () => setTab('attendance') },
          { id: 'payments', label: 'Fees', icon: Wallet, active: tab === 'payments', onClick: () => setTab('payments') },
          { id: 'certificates', label: 'Certs', icon: Award, active: tab === 'certificates', onClick: () => setTab('certificates'), badge: certs.length || undefined },
        ]}
      />
    </div>
  );
}
