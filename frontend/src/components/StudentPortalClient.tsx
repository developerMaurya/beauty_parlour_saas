'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Code2,
  ExternalLink,
  Folder,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { studentService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';

type StudentTab =
  | 'overview'
  | 'courses'
  | 'track'
  | 'attendance'
  | 'payments'
  | 'certificates'
  | 'support';

type TrackKey = 'PARLOUR' | 'SOFTWARE' | 'COMPUTER';

const TRACK_CONFIG: Record<
  TrackKey,
  {
    portalTitle: string;
    portalSubtitle: string;
    heroBadge: string;
    heroBg: string;
    accentColor: string;
    coursesLabel: string;
    trackMenuLabel: string;
    trackPageTitle: string;
    overviewTitle: string;
  }
> = {
  PARLOUR: {
    portalTitle: 'Golden Beauty Academy',
    portalSubtitle: 'PARLOUR & MAKEUP TRAINEE',
    heroBadge: 'Golden Beauty Parlour Academy',
    heroBg: 'linear-gradient(135deg, #4C0519 0%, #831843 55%, #1E293B 100%)',
    accentColor: '#DB2777',
    coursesLabel: 'Beauty Courses & Exams',
    trackMenuLabel: 'Beauty Kits & Chair Logs',
    trackPageTitle: 'Parlour Practice Quotas, Beauty Kits & Live Chair Logs',
    overviewTitle: 'Golden Beauty Academy — Studio Practical Overview',
  },
  SOFTWARE: {
    portalTitle: 'RB Software Intern Lab',
    portalSubtitle: 'SAAS ENGINEERING INTERN',
    heroBadge: 'RB Software Engineering Intern',
    heroBg: 'linear-gradient(135deg, #0C4A6E 0%, #0369A1 55%, #0F172A 100%)',
    accentColor: '#0284C7',
    coursesLabel: 'Tech Stack & Sprints',
    trackMenuLabel: 'GitHub, PRs & Stipend',
    trackPageTitle: 'RB Software — Engineering Sprints, GitHub & Intern Contract',
    overviewTitle: 'RB Software Intern — Sprints & Engineering Overview',
  },
  COMPUTER: {
    portalTitle: 'Kashi Computer Institute',
    portalSubtitle: 'DIPLOMA & TALLY SCHOLAR',
    heroBadge: 'Computer Institute Track',
    heroBg: 'linear-gradient(135deg, #1E1B4B 0%, #3730A3 55%, #0F172A 100%)',
    accentColor: '#4F46E5',
    coursesLabel: 'Diploma Courses & Mock Tests',
    trackMenuLabel: 'Lab Practice & Assignments',
    trackPageTitle: 'Computer Lab Assignments & Practical Submissions',
    overviewTitle: 'Computer Institute — Academic & Lab Overview',
  },
};

export function StudentPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<StudentTab>('overview');
  const [dash, setDash] = useState<any>(null);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);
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
    if (leaveForm.toDate < leaveForm.fromDate) {
      setMsg('Leave end date cannot be before its start date.');
      return;
    }
    await studentService.applyLeave(leaveForm);
    setLeaveForm({ leaveType: 'personal', fromDate: '', toDate: '', reason: '' });
    setLeaveModalOpen(false);
    setMsg('Leave record added.');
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

  const rawVertical = String(dash?.vertical || dash?.student?.vertical || 'PARLOUR').toUpperCase();
  const vertical: TrackKey =
    rawVertical === 'SOFTWARE' ? 'SOFTWARE' : rawVertical === 'COMPUTER' ? 'COMPUTER' : 'PARLOUR';
  const trackMeta = TRACK_CONFIG[vertical];

  const totalFees = Number(dash?.student?.totalFees || 0);
  const paidFees = Number(dash?.student?.paidAmount || 0);
  const dueFees = Math.max(0, totalFees - paidFees);
  const presentDays = attendance.filter((a) => String(a.status || '').toLowerCase() === 'present').length;
  const visibleCourses = courses.filter((c) => !c.vertical || String(c.vertical).toUpperCase() === vertical);
  const assignments: any[] = Array.isArray(dash?.assignments) ? dash.assignments : [];
  const announcements: any[] = Array.isArray(dash?.announcements) ? dash.announcements : [];
  const internContracts: any[] = Array.isArray(dash?.internContracts) ? dash.internContracts : [];
  const quotas: any[] = Array.isArray(dash?.student?.serviceQuotas) ? dash.student.serviceQuotas : [];
  const assignedProducts: any[] = Array.isArray(dash?.student?.assignedProducts) ? dash.student.assignedProducts : [];
  const liveClassLogs: any[] = Array.isArray(dash?.student?.liveClassLogs) ? dash.student.liveClassLogs : [];

  const TrackIcon = vertical === 'PARLOUR' ? Sparkles : vertical === 'SOFTWARE' ? Code2 : Briefcase;

  const sidebarSections: Array<{
    id: string;
    title: string;
    items: Array<{ id: StudentTab; label: string; icon: React.ElementType }>;
  }> = [
    {
      id: 'academics',
      title: `${vertical === 'PARLOUR' ? 'Beauty Academy' : vertical === 'SOFTWARE' ? 'Engineering Desk' : 'Institute Workspace'}`,
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'courses', label: `${trackMeta.coursesLabel} (${visibleCourses.length})`, icon: BookOpen },
        { id: 'track', label: trackMeta.trackMenuLabel, icon: TrackIcon },
        { id: 'attendance', label: `Attendance & Leave History (${attendance.length})`, icon: CalendarCheck },
      ],
    },
    {
      id: 'records',
      title: 'Fees & Credentials',
      items: [
        { id: 'payments', label: `${vertical === 'SOFTWARE' ? 'Stipend / Fee Ledger' : 'Fee Ledger'} (${paymentData.payments.length})`, icon: Wallet },
        { id: 'certificates', label: `Certificates (${certs.length})`, icon: Award },
        { id: 'support', label: `Help Desk (${requests.length})`, icon: HelpCircle },
      ],
    },
  ];

  const shellBg = darkTheme ? '#09090B' : '#F4F7FB';
  const textPrimary = darkTheme ? '#F1F5F9' : '#1E293B';
  const headerBg = darkTheme ? '#18181B' : '#FFFFFF';
  const headerBorder = darkTheme ? '#27272A' : '#E2E8F0';
  const cardAltBg = darkTheme ? '#27272A' : '#F8FAFC';
  const sidebarBg = 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)';
  const sidebarBorder = 'rgba(148, 163, 184, 0.16)';

  const activeTitle =
    tab === 'overview'
      ? trackMeta.overviewTitle
      : tab === 'courses'
        ? `${trackMeta.coursesLabel} & Assessments`
        : tab === 'track'
          ? trackMeta.trackPageTitle
          : tab === 'attendance'
            ? 'Daily Attendance & Academic Leave History'
            : tab === 'payments'
              ? 'Course Fee Ledger & Installments'
              : tab === 'certificates'
                ? 'Verified Completion Certificates'
                : 'Academic Help Desk & Coordinator Queries';

  return (
    <div
      className={`kashi-admin-shell flex min-h-screen lg:h-screen lg:overflow-hidden transition-colors ${darkTheme ? 'kashi-admin-dark' : ''}`}
      style={{ background: shellBg, color: textPrimary }}
    >
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.5)', zIndex: 55 }}
        />
      )}

      {/* Left Menu Sidebar (Matches Admin Panel Independent Scroller & Drawer) */}
      <aside
        className={`portal-sidebar-drawer lg:h-screen lg:overflow-hidden flex flex-col justify-between shrink-0 ${drawerOpen ? 'drawer-open' : ''}`}
        style={{
          width: '272px',
          background: sidebarBg,
          color: '#E2E8F0',
          borderRight: `1px solid ${sidebarBorder}`,
          padding: '1rem 0.85rem',
        }}
      >
        <div className="shrink-0">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 6px 12px',
              borderBottom: `1px solid ${sidebarBorder}`,
            }}
          >
            <Link href="/" className="flex items-center gap-2.5 no-underline">
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #E6E0D5',
                  borderRadius: '10px',
                  padding: '4px 6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img src="/kashi-logo.png" alt="Kashi" style={{ height: '26px', width: 'auto', objectFit: 'contain' }} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#F8FAFC' }}>{trackMeta.portalTitle}</div>
                <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 600, letterSpacing: '0.04em' }}>
                  {trackMeta.portalSubtitle}
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="show-on-tablet-down-inline"
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: 'none',
                borderRadius: '8px',
                padding: '5px',
                color: '#F1F5F9',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto pr-1 pt-3" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sidebarSections.map((sec) => (
            <div key={sec.id}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '6px 10px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.06)',
                  color: '#F1F5F9',
                  fontSize: '11.5px',
                  fontWeight: 600,
                }}
              >
                <Folder size={13} color="#818CF8" /> {sec.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', padding: '5px 0 0 6px' }}>
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setDrawerOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px',
                        padding: '8.5px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: active ? '#4F46E5' : 'transparent',
                        color: active ? '#FFFFFF' : '#CBD5E1',
                        fontSize: '12px',
                        fontWeight: active ? 600 : 500,
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <Icon size={14} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Sidebar Quick Actions */}
          <div style={{ paddingTop: '6px', borderTop: `1px solid ${sidebarBorder}`, display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button
              type="button"
              onClick={() => {
                setLeaveModalOpen(true);
                setDrawerOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 10px',
                borderRadius: '8px',
                border: `1px solid ${sidebarBorder}`,
                background: 'rgba(255,255,255,0.05)',
                color: '#E2E8F0',
                fontSize: '11.5px',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Plus size={14} /> Record Academic Leave
            </button>
            <button
              type="button"
              onClick={() => {
                setHelpModalOpen(true);
                setDrawerOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 10px',
                borderRadius: '8px',
                border: `1px solid ${sidebarBorder}`,
                background: 'rgba(255,255,255,0.05)',
                color: '#E2E8F0',
                fontSize: '11.5px',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <HelpCircle size={14} /> Ask Batch Coordinator
            </button>
          </div>
        </div>

        <div
          className="shrink-0 mt-2"
          style={{
            borderTop: `1px solid ${sidebarBorder}`,
            paddingTop: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div className="min-w-0 pr-2">
            <div className="truncate" style={{ fontSize: '12.5px', fontWeight: 600, color: '#F1F5F9' }}>
              {user?.name || 'Academy Scholar'}
            </div>
            <div className="truncate" style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 500 }}>
              {dash?.student?.rollNumber || dash?.student?.vertical || 'Active Track'}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              background: 'rgba(239, 68, 68, 0.16)',
              border: 'none',
              borderRadius: '8px',
              padding: '7px',
              color: '#f87171',
              cursor: 'pointer',
            }}
            title="Sign Out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Main Content — separate workspace scroller */}
      <div className="portal-main-content admin-outlet-shell flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-y-auto">
        <header
          style={{
            background: headerBg,
            borderBottom: `1px solid ${headerBorder}`,
            padding: '0.75rem clamp(1rem, 2.5vw, 1.5rem)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            position: 'sticky',
            top: 0,
            zIndex: 40,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="show-on-tablet-down-inline"
              style={{
                padding: '7px 10px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: cardAltBg,
                color: textPrimary,
                cursor: 'pointer',
              }}
              aria-label="Open Student Menu"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(1rem, 1.8vw, 1.15rem)', fontWeight: 600, color: textPrimary }}>
                {activeTitle}
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link
              href="/"
              className="desktop-web-only inline-flex items-center gap-1 no-underline"
              style={{
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: cardAltBg,
                color: textPrimary,
                fontSize: '11.5px',
                fontWeight: 500,
              }}
            >
              Public Hub <ExternalLink size={12} />
            </Link>
            <button
              type="button"
              onClick={() => setDarkTheme((p) => !p)}
              title={darkTheme ? 'Switch to Light Workspace' : 'Switch to Dark Workspace'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6.5px 12px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#334155' : '#EEF2FF',
                color: darkTheme ? '#F8FAFC' : '#3730A3',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {darkTheme ? <Sun size={14} /> : <Moon size={14} />}
              <span className="desktop-web-only">{darkTheme ? 'Light' : 'Dark'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: cardAltBg,
                color: textPrimary,
                fontSize: '11.5px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <LogOut size={13} />
              <span className="desktop-web-only">Sign Out</span>
            </button>
          </div>
        </header>

        <div style={{ padding: 'clamp(1rem, 2.5vw, 1.5rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Track-Tailored Identity Hero */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 text-white shadow-sm"
          style={{ background: trackMeta.heroBg }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-white/15 border border-white/25">
              {vertical === 'PARLOUR' ? (
                <Sparkles className="h-6 w-6 text-rose-200" />
              ) : vertical === 'SOFTWARE' ? (
                <Code2 className="h-6 w-6 text-sky-200" />
              ) : (
                <GraduationCap className="h-6 w-6 text-indigo-200" />
              )}
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-white m-0">{dash?.student?.name || user?.name || 'Academy Scholar'}</h1>
              <p className="text-xs text-slate-200 mt-1 m-0">
                {dash?.student?.course || trackMeta.portalTitle}
                {dash?.student?.batch ? ` • ${dash.student.batch}` : ''}
                {dash?.student?.studentId ? ` • ID: ${dash.student.studentId}` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white">
              {trackMeta.heroBadge}
            </span>
            <button
              type="button"
              onClick={() => setTab('track')}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white border border-white/25 cursor-pointer hover:bg-white/25"
            >
              <TrackIcon size={13} /> {trackMeta.trackMenuLabel}
            </button>
            <button
              type="button"
              onClick={() => setLeaveModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] border-0 cursor-pointer hover:bg-slate-100"
            >
              <Plus size={13} /> Record Leave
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
            <p className="text-[11px] font-semibold uppercase text-[#64748B] m-0">
              {vertical === 'SOFTWARE' ? 'Active Tech Tracks' : 'Enrolled Courses'}
            </p>
            <p className="mt-1 text-2xl font-semibold text-[#1E293B] m-0">{visibleCourses.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-[#64748B] m-0">
              <CalendarCheck className="h-3.5 w-3.5 text-indigo-600" /> Present Days
            </p>
            <p className="mt-1 text-2xl font-semibold text-[#1E293B] m-0">{presentDays} Days</p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-[#64748B] m-0">
              <Wallet className="h-3.5 w-3.5 text-emerald-600" /> {vertical === 'SOFTWARE' ? 'Program Fee / Balance' : 'Fees Paid / Due'}
            </p>
            <p className="mt-1 text-lg font-semibold text-emerald-700 m-0">
              ₹{paidFees.toLocaleString('en-IN')}{' '}
              <span className="text-xs font-medium text-rose-600">/ Due ₹{dueFees.toLocaleString('en-IN')}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-[#64748B] m-0">
              <Award className="h-3.5 w-3.5 text-amber-600" /> {vertical === 'PARLOUR' ? 'Kits & Quotas' : 'Tasks & Certs'}
            </p>
            <p className="mt-1 text-2xl font-semibold text-[#1E293B] m-0">
              {vertical === 'PARLOUR' ? quotas.length + assignedProducts.length : assignments.length + certs.length}
            </p>
          </div>
        </div>

        {/* OVERVIEW: Track-Specific Highlight Cards */}
        {tab === 'overview' && vertical === 'PARLOUR' && (quotas.length > 0 || assignedProducts.length > 0) && (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h2 className="text-sm font-semibold text-[#1E293B] m-0">
                Beauty Parlour Practical Service Quotas
              </h2>
              <div className="mt-3 space-y-2.5">
                {quotas.map((q: any, idx: number) => {
                  const total = Math.max(1, Number(q.allowedCount ?? q.totalLimit ?? 1));
                  const used = Number(q.usedCount ?? 0);
                  const rem = Math.max(0, q.remainingLimit != null ? Number(q.remainingLimit) : total - used);
                  const pct = Math.min(100, Math.round((rem / total) * 100));
                  return (
                    <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                      <div className="flex justify-between font-semibold text-[#1E293B]">
                        <span>{q.serviceName}</span>
                        <span>
                          {rem} left / {total} sessions
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div className="h-full bg-rose-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h2 className="text-sm font-semibold text-[#1E293B] m-0">
                Issued Beauty Kits & Recent Chair Demos
              </h2>
              <div className="mt-3 space-y-2">
                {assignedProducts.map((p: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#FFF1F2]/50 px-3 py-2 text-xs">
                    <span className="font-semibold text-[#1E293B]">{p.name} (Qty {p.qty || 1})</span>
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800">{p.status || 'Issued'}</span>
                  </div>
                ))}
                {liveClassLogs.map((l: any, idx: number) => (
                  <div key={`log-${idx}`} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs">
                    <div className="font-semibold text-[#1E293B]">{l.topic}</div>
                    <div className="text-[11px] text-[#64748B]">{l.date} • Mentor: {l.mentor}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'overview' && vertical === 'SOFTWARE' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h2 className="text-sm font-semibold text-[#1E293B] m-0">Assigned Engineering Project & Stack</h2>
              <p className="mt-2 text-xs font-semibold text-sky-700 m-0">
                {dash?.student?.projectAssigned || 'Kashi Multi-Vertical SaaS ERP & Cloud Media Vault'}
              </p>
              <p className="mt-1 text-xs text-[#64748B] m-0">
                College / Degree: {dash?.student?.college || 'Engineering Track'} {dash?.student?.degree ? `(${dash.student.degree})` : ''}
              </p>
              {dash?.student?.githubRepo && (
                <a
                  href={dash.student.githubRepo}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs font-semibold text-sky-800 no-underline"
                >
                  Open GitHub Repository <ExternalLink size={11} />
                </a>
              )}
              {Array.isArray(dash?.student?.skills) && dash.student.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {dash.student.skills.map((sk: string, i: number) => (
                    <span key={i} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {sk}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h2 className="text-sm font-semibold text-[#1E293B] m-0">Active Sprint Assignments ({assignments.length})</h2>
              <div className="mt-3 space-y-2">
                {assignments.length === 0 ? (
                  <p className="text-xs text-[#64748B] m-0">No active sprint assignments assigned yet.</p>
                ) : (
                  assignments.slice(0, 3).map((a: any) => (
                    <div key={a.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                      <div className="flex justify-between font-semibold text-[#1E293B]">
                        <span>{a.title}</span>
                        <span className="text-sky-700">Max {a.maxMarks}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#64748B] m-0">{a.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'overview' && announcements.length > 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] m-0">Academy Notices</h3>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {announcements.map((ann: any) => (
                <div key={ann.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                  <div className="font-semibold text-[#1E293B]">{ann.title}</div>
                  <div className="mt-1 text-[11px] text-[#64748B]">{ann.content}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OVERVIEW / COURSES & SCHEDULE */}
        {(tab === 'overview' || tab === 'courses') && (
          <div className="space-y-4">
            <ModernDataList
              title={`${trackMeta.coursesLabel} (${visibleCourses.length})`}
              subtitle={`Strictly filtered for ${trackMeta.portalTitle} — Click View on any course for syllabus & study modules`}
              rows={visibleCourses}
              getRowId={(c) => c.id}
              searchKeys={(c) => `${c.name || ''} ${c.category || ''}`}
              onViewRow={(c) => setSelectedCourse(c)}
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

        {/* TRACK WORKSPACE (Separated for Parlour vs Software vs Computer) */}
        {tab === 'track' && (
          <div className="space-y-4">
            {vertical === 'PARLOUR' && (
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <h2 className="text-sm font-semibold text-[#1E293B] m-0">Issued Beauty Kit & Tools Inventory</h2>
                  <div className="mt-3 space-y-2.5">
                    {assignedProducts.length === 0 ? (
                      <p className="text-xs text-[#64748B] m-0">Starter beauty kit details will appear once issued.</p>
                    ) : (
                      assignedProducts.map((p: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#FFF1F2]/50 p-3 text-xs">
                          <span className="font-semibold text-[#1E293B]">{p.name} (Qty {p.qty || 1})</span>
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-semibold text-rose-800">{p.status || 'Issued'}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <h2 className="text-sm font-semibold text-[#1E293B] m-0">Salon Chair Practical Demo Logs</h2>
                  <div className="mt-3 space-y-2.5">
                    {liveClassLogs.length === 0 ? (
                      <p className="text-xs text-[#64748B] m-0">Live salon demonstration logs will appear here.</p>
                    ) : (
                      liveClassLogs.map((l: any, idx: number) => (
                        <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                          <div className="font-semibold text-[#1E293B]">{l.topic}</div>
                          <div className="mt-1 text-[11px] text-[#64748B]">{l.date} • Senior Stylist: {l.mentor}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {vertical === 'SOFTWARE' && internContracts.length > 0 && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                <h2 className="text-sm font-semibold text-[#1E293B] m-0">RB Software Internship Contract & Stipend</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {internContracts.map((ct: any) => (
                    <div key={ct.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs space-y-1">
                      <div className="flex justify-between font-semibold text-[#1E293B]">
                        <span>{ct.program?.title || 'SaaS Engineering Internship'}</span>
                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">{ct.status}</span>
                      </div>
                      <p className="text-[#64748B] m-0">Stipend / Package: ₹{Number(ct.stipendOrFee || 0).toLocaleString('en-IN')}/mo • Conduct: {ct.conductRating}</p>
                      {ct.notes && <p className="text-[#64748B] m-0">{ct.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ModernDataList
              title={`${trackMeta.portalTitle} — Practical Tasks & Assignments (${assignments.length})`}
              rows={assignments}
              getRowId={(a) => a.id}
              searchKeys={(a) => `${a.title || ''} ${a.description || ''}`}
              columns={[
                {
                  key: 'title',
                  label: 'Assignment & Brief',
                  render: (a) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{a.title}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{a.description}</p>
                    </div>
                  ),
                },
                {
                  key: 'due',
                  label: 'Due & Max Marks',
                  render: (a) => (
                    <span className="mono-num text-xs font-semibold text-[#1E293B]">
                      {a.dueDate ? String(a.dueDate).slice(0, 10) : 'Ongoing'} • {a.maxMarks || 100} Marks
                    </span>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (a) => (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                      {a.submissions?.[0]?.status || a.status || 'ACTIVE'}
                    </span>
                  ),
                },
              ]}
            />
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
              title="Leave History"
              rows={leaves}
              getRowId={(lv) => lv.id}
              searchKeys={(lv) => `${lv.reason || ''} ${lv.status || ''}`}
              headerRight={
                <button
                  type="button"
                  onClick={() => setLeaveModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white border-0 cursor-pointer"
                >
                  <Plus size={13} /> Record Leave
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
      </div>

      {/* Leave record modal */}
      <ModernModal open={leaveModalOpen} onClose={() => setLeaveModalOpen(false)} title="Record Academic Leave">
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
              min={leaveForm.fromDate}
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
            Save Leave Record
          </button>
        </form>
      </ModernModal>

      {/* Course Syllabus & Modules Modal */}
      <ModernModal
        open={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        title={selectedCourse ? `${selectedCourse.name} — Course Syllabus` : 'Course Details'}
      >
        {selectedCourse && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-800">
                {selectedCourse.vertical}
              </span>
              <span className="text-[#64748B]">
                Duration: {selectedCourse.duration} Months • {selectedCourse.totalClasses} Sessions
              </span>
              <span className="font-semibold text-emerald-700">
                Fee: ₹{Number(selectedCourse.fee || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[#475569] m-0">{selectedCourse.description || 'Structured hands-on certification module.'}</p>
            <div>
              <h4 className="text-xs font-semibold text-[#1E293B] mb-1.5">Study Modules ({selectedCourse.modules?.length || 0})</h4>
              {Array.isArray(selectedCourse.modules) && selectedCourse.modules.length > 0 ? (
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
                  {selectedCourse.modules.map((m: any, i: number) => (
                    <div key={m.id || i} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                      <div className="font-semibold text-[#1E293B]">{i + 1}. {m.title || m.name}</div>
                      {m.description && <div className="text-[11px] text-[#64748B]">{m.description}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[#64748B] m-0">Syllabus sessions are delivered live at {trackMeta.portalTitle}.</p>
              )}
            </div>
          </div>
        )}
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
