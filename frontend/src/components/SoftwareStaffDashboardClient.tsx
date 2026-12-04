'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Code2,
  Clock,
  GraduationCap,
  RefreshCw,
  LogOut,
  Menu,
  X,
  Plus,
  Server,
  Cake,
  CheckCircle2,
  Wallet,
  CalendarOff,
  FileCode2,
  Zap,
} from 'lucide-react';
import { staffService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { MobileBottomNav } from '@/components/shell/MobileBottomNav';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';

type TabKey =
  | 'workspace'
  | 'interns'
  | 'tasks'
  | 'courses'
  | 'attendance'
  | 'leaves'
  | 'salary'
  | 'birthdays';

export function SoftwareStaffDashboardClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<TabKey>('workspace');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [softData, setSoftData] = useState<any>(null);
  const [interns, setInterns] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [todayAtt, setTodayAtt] = useState<any>(null);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [earnings, setEarnings] = useState<any>(null);
  const [birthdays, setBirthdays] = useState<any[]>([]);
  const [standupNote, setStandupNote] = useState('');
  const [standupPosted, setStandupPosted] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [showInternModal, setShowInternModal] = useState(false);
  const [internForm, setInternForm] = useState({
    name: '',
    phone: '',
    email: '',
    college: '',
    degree: 'B.Tech CSE',
    track: 'Full-Stack Next.js, TypeScript & NestJS Mastery',
    projectAssigned: '',
  });
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'casual',
    fromDate: '',
    toDate: '',
    reason: '',
  });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push('/staff/login');
      return;
    }
    loadAll();
  }, [ready, user, router]);

  async function loadAll() {
    setSyncing(true);
    try {
      const [sd, intRes, crsRes, attRes, todayRes, lvRes, earnRes, bdayRes] =
        await Promise.all([
          staffService.getSoftwareDashboard(),
          staffService.getSoftwareInterns(),
          staffService.getSoftwareCourses(),
          staffService.getAttendance(),
          staffService.getTodayAttendance(),
          staffService.getLeaves(),
          staffService.getEarnings(),
          staffService.getBirthdays(),
        ]);
      setSoftData(sd.data);
      setInterns(intRes.data || []);
      setCourses(crsRes.data || []);
      setAttendance(attRes.data || []);
      setTodayAtt(todayRes.data);
      setLeaves(lvRes.data || []);
      setEarnings(earnRes.data);
      setBirthdays(bdayRes.data || []);
    } catch {
      // handled cleanly on init
    } finally {
      setSyncing(false);
    }
  }

  async function handleClockToggle() {
    if (todayAtt?.checkIn && !todayAtt?.checkOut) {
      await staffService.checkOut('Punch out via software dashboard');
      setMsg('Checked out successfully!');
    } else {
      await staffService.checkIn('Punch in via software dashboard');
      setMsg('Checked in successfully! Duty timer started.');
    }
    await loadAll();
  }

  async function handleAddIntern(e: React.FormEvent) {
    e.preventDefault();
    await staffService.createSoftwareIntern(internForm);
    setShowInternModal(false);
    setInternForm({
      name: '',
      phone: '',
      email: '',
      college: '',
      degree: 'B.Tech CSE',
      track: 'Full-Stack Next.js, TypeScript & NestJS Mastery',
      projectAssigned: '',
    });
    setMsg('Tech Intern added to PostgreSQL!');
    await loadAll();
  }

  async function handleApplyLeave(e: React.FormEvent) {
    e.preventDefault();
    await staffService.applyLeave(leaveForm);
    setLeaveForm({ leaveType: 'casual', fromDate: '', toDate: '', reason: '' });
    setMsg('Leave request submitted!');
    await loadAll();
  }

  const isCheckedIn = Boolean(todayAtt?.checkIn && !todayAtt?.checkOut);
  const sprintTasks = softData?.sprintTasks || [];
  const clusters = softData?.clusterServices || [];

  const computedMetrics = [
    { label: 'Assigned Tasks', value: String(sprintTasks.length || 3), color: '#15803D' },
    { label: 'Active Interns', value: String(interns.length), color: '#831843' },
    { label: 'Courses & Tracks', value: String(courses.length), color: '#a55908' },
    { label: 'Duty Status', value: isCheckedIn ? 'Active' : 'Off Duty', color: isCheckedIn ? '#15803d' : '#64748b' },
  ];

  const sidebarGroups: Array<{
    heading: string;
    items: Array<{ key: TabKey; label: string; icon: typeof Code2 }>;
  }> = [
    {
      heading: 'RB SOFTWARE HUB DESK',
      items: [
        { key: 'workspace', label: 'Engineer Workspace', icon: Code2 },
        { key: 'interns', label: 'Training & Tech Interns', icon: GraduationCap },
        { key: 'tasks', label: 'Sprint & Tasks', icon: Zap },
        { key: 'courses', label: 'Courses & Syllabus', icon: FileCode2 },
      ],
    },
    {
      heading: 'ATTENDANCE & HR',
      items: [
        { key: 'attendance', label: 'Staff Attendance', icon: Clock },
        { key: 'leaves', label: 'Leave Requests', icon: CalendarOff },
        { key: 'salary', label: 'Salary & Payslips', icon: Wallet },
        { key: 'birthdays', label: 'Birthdays & Team', icon: Cake },
      ],
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', color: '#2e1039', display: 'flex' }}>
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', zIndex: 55 }}
        />
      )}

      {/* Luminous White Sidebar Matching Original StaffLayout */}
      <aside
        className={`portal-sidebar-drawer ${drawerOpen ? 'drawer-open' : ''}`}
        style={{
          width: '264px',
          flexShrink: 0,
          background: '#ffffff',
          borderRight: '1px solid #E5E7EB',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '1rem',
        }}
      >
        <div>
          <div
            style={{
              background: 'linear-gradient(135deg, #14532D 0%, #15803D 68%, #14532D 100%)',
              borderRadius: '14px',
              padding: '12px 14px',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              boxShadow: '0 6px 18px rgba(46, 7, 82, 0.16)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: '#ffffff', padding: '3px 5px', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
                <img src="/kashi-logo.png" alt="Kashi" style={{ height: '24px', width: 'auto', objectFit: 'contain' }} />
              </div>
              <div>
                <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.6px', color: '#16A34A', textTransform: 'uppercase' }}>
                  RB Software Hub
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: 800, marginTop: '1px' }}>
                  {user?.designation || 'Software Engineer'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="show-on-tablet-down-inline"
              style={{ background: 'rgba(255,255,255,0.16)', border: 'none', borderRadius: '8px', padding: '5px', color: '#fff', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {sidebarGroups.map((grp) => (
              <div key={grp.heading}>
                <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.08em', color: '#6B7280', padding: '0 8px 6px' }}>
                  {grp.heading}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setTab(item.key);
                          setDrawerOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          width: '100%',
                          padding: '9px 11px',
                          borderRadius: '10px',
                          border: active ? '1px solid #d7c7e4' : '1px solid transparent',
                          background: active ? '#ECFDF5' : 'transparent',
                          color: active ? '#15803D' : '#6B7280',
                          fontSize: '12.5px',
                          fontWeight: active ? 800 : 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Icon size={16} color={active ? '#15803D' : '#6B7280'} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #15803D 0%, #16A34A 100%)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '13px',
              }}
            >
              {(user?.name || 'A')[0]}
            </div>
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1F2937' }}>{user?.name || 'Aman Verma'}</div>
              <div style={{ fontSize: '10.5px', color: '#16A34A', fontWeight: 700 }}>{user?.employeeId || 'RB-DEV-01'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/staff/login');
            }}
            style={{ background: '#F8FAFC', border: '1px solid #E5E7EB', borderRadius: '8px', padding: '7px', color: '#15803D', cursor: 'pointer' }}
            title="Logout"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="portal-main-content staff-outlet-shell" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', background: '#F8FAFC' }}>
        {/* Responsive Top Header */}
        <div
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #E5E7EB',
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
                border: '1px solid #E5E7EB',
                background: '#ECFDF5',
                color: '#15803D',
                cursor: 'pointer',
              }}
            >
              <Menu size={18} />
            </button>
            <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#15803D' }}>
              Main Flagship Sanctuary • RB Software Division
            </span>
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              background: '#fdf4ff',
              border: '1px solid #f0abfc',
              color: '#15803D',
              fontSize: '11px',
              fontWeight: 800,
            }}
          >
            {isCheckedIn ? '● Clocked In' : '○ Off Duty'}
          </span>
        </div>

        <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: 'clamp(1rem, 2.5vw, 1.5rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {msg && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontSize: '12.5px', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
              <span>{msg}</span>
              <button type="button" onClick={() => setMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 800 }}>✕</button>
            </div>
          )}

          {/* Luminous White Workspace Header */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #E5E7EB',
              borderRadius: '16px',
              padding: 'clamp(1rem, 2.2vw, 1.35rem) clamp(1rem, 2.2vw, 1.5rem)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              boxShadow: '0 4px 18px rgba(58, 3, 78, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #15803D 0%, #831843 60%, #be185d 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  color: '#ffffff',
                }}
              >
                💻
              </div>
              <div>
                <h1 style={{ fontSize: 'clamp(1.15rem, 2.2vw, 1.45rem)', fontWeight: 900, color: '#1F2937', margin: 0 }}>
                  RB Software &amp; Tech Workspace
                </h1>
                <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '13px' }}>
                  <strong style={{ color: '#15803D' }}>{user?.name || 'Aman Verma'}</strong> • {user?.designation || 'Senior Full-Stack Engineer'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={loadAll}
                disabled={syncing}
                style={{
                  padding: '9px 14px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  background: '#F8FAFC',
                  color: '#334155',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                <span>Sync</span>
              </button>

              <button
                type="button"
                onClick={handleClockToggle}
                style={{
                  padding: '9px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: isCheckedIn
                    ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
                    : 'linear-gradient(135deg, #16a34a 0%, #059669 100%)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Clock size={15} />
                <span>{isCheckedIn ? 'Clock Out' : 'Clock In'}</span>
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="admin-kpi-grid">
            {computedMetrics.map((st) => (
              <div
                key={st.label}
                style={{
                  background: '#ffffff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  boxShadow: '0 2px 10px rgba(58, 3, 78, 0.03)',
                }}
              >
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
                  {st.label}
                </span>
                <span style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)', fontWeight: 900, color: st.color }}>
                  {st.value}
                </span>
              </div>
            ))}
          </div>

          {/* Workspace View */}
          {tab === 'workspace' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#1F2937', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                    <Code2 size={18} color="#831843" /> Active Tasks ({sprintTasks.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('tasks')}
                    style={{ background: 'none', border: 'none', color: '#be185d', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}
                  >
                    View All →
                  </button>
                </div>

                {sprintTasks.map((task: any) => (
                  <div
                    key={task.id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #E5E7EB',
                      borderRadius: '14px',
                      padding: '16px',
                      boxShadow: '0 2px 10px rgba(58, 3, 78, 0.03)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <div>
                        <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#831843', fontFamily: 'monospace' }}>
                          {task.id}
                        </span>
                        <h3 style={{ margin: '2px 0 0', fontSize: '14.5px', fontWeight: 800, color: '#1F2937' }}>
                          {task.title}
                        </h3>
                        <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
                          {task.project || 'Core Platform'} • {task.points || 5} pts
                        </p>
                      </div>
                      <span style={{ height: 'fit-content', padding: '3px 9px', borderRadius: '999px', background: '#fdf4ff', color: '#15803D', fontSize: '10.5px', fontWeight: 800 }}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Interns Quick Desk */}
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #E5E7EB',
                    borderRadius: '16px',
                    padding: '18px',
                    boxShadow: '0 4px 14px rgba(58, 3, 78, 0.04)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900, color: '#15803D', display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <GraduationCap size={18} color="#831843" /> Training &amp; Interns Desk
                    </h3>
                    <span style={{ padding: '2px 9px', borderRadius: '999px', background: '#fdf4ff', color: '#831843', fontSize: '11px', fontWeight: 800 }}>
                      {interns.length} Active
                    </span>
                  </div>
                  <p style={{ margin: '8px 0 12px', fontSize: '12.5px', color: '#64748b' }}>
                    Manage industrial training cohorts, assigned live projects, and syllabus tracks.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('interns')}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #15803D 0%, #831843 60%, #16A34A 100%)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '12.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Open Interns Desk &amp; Syllabus →
                  </button>
                </div>

                {/* Standup Log */}
                <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px' }}>
                  <h3 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 800, color: '#1F2937' }}>
                    Daily Standup &amp; Work Log
                  </h3>
                  <textarea
                    rows={3}
                    value={standupNote}
                    onChange={(e) => setStandupNote(e.target.value)}
                    placeholder="What did you ship today?"
                    style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12.5px', background: '#F8FAFC' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (standupNote.trim()) {
                        setStandupPosted(true);
                        setStandupNote('');
                      }
                    }}
                    style={{
                      marginTop: '8px',
                      width: '100%',
                      padding: '9px',
                      borderRadius: '10px',
                      border: 'none',
                      background: '#15803D',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: '12.5px',
                      cursor: 'pointer',
                    }}
                  >
                    {standupPosted ? 'Standup Logged ✓' : 'Post Daily Standup Log'}
                  </button>
                </div>

                {/* Cluster Health */}
                <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px' }}>
                  <h3 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 800, color: '#1F2937', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Server size={16} color="#15803d" /> Service Cluster Health
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                    {clusters.map((c: any) => (
                      <div key={c.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: '9px', background: '#F8FAFC', border: '1px solid #E5E7EB', fontSize: '12px' }}>
                        <span style={{ fontWeight: 600, color: '#334155' }}>{c.name}</span>
                        <span style={{ fontWeight: 800, color: '#15803d' }}>{c.latency}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Interns Tab */}
          {tab === 'interns' && (
            <ModernDataList
              title="Training, Computer & Tech Interns"
              subtitle="Indexed batch roster with fast search & pagination"
              rows={interns}
              getRowId={(i) => i._id || i.id}
              searchKeys={(i) => `${i.id} ${i.name} ${i.phone} ${i.college} ${i.track} ${i.projectAssigned}`}
              headerRight={
                <button
                  type="button"
                  onClick={() => setShowInternModal(true)}
                  className="kashi-btn-primary inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs cursor-pointer"
                >
                  <Plus size={14} /> Enroll Intern
                </button>
              }
              columns={[
                {
                  key: 'id',
                  label: 'ID',
                  render: (i) => <span className="mono-num font-extrabold text-[#15803D]">{i.id}</span>,
                },
                {
                  key: 'intern',
                  label: 'Intern Name',
                  sortValue: (i) => i.name,
                  render: (i) => (
                    <div>
                      <p className="font-bold text-[#1F2937]">{i.name}</p>
                      <p className="text-[11px] text-[#6B7280]">{i.phone}</p>
                    </div>
                  ),
                },
                {
                  key: 'college',
                  label: 'Institute & Track',
                  render: (i) => (
                    <div>
                      <p className="font-semibold text-[#1F2937]">{i.track}</p>
                      <p className="text-[11px] text-[#6B7280]">{i.college} ({i.degree})</p>
                    </div>
                  ),
                },
                {
                  key: 'project',
                  label: 'Assigned Project',
                  render: (i) => <span className="text-xs text-[#6B7280]">{i.projectAssigned || 'Live Training'}</span>,
                },
                {
                  key: 'status',
                  label: 'Status',
                  align: 'right',
                  render: (i) => (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-800">
                      {i.status}
                    </span>
                  ),
                },
              ]}
            />
          )}

          {/* Tasks Tab */}
          {tab === 'tasks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {sprintTasks.map((t: any) => (
                <div key={t.id} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '14px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#831843' }}>{t.id}</span>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#1F2937' }}>{t.title}</div>
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '999px', background: '#fdf4ff', color: '#15803D', fontSize: '11px', fontWeight: 800 }}>
                    <CheckCircle2 size={13} /> {t.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Courses Tab */}
          {tab === 'courses' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '14px' }}>
              {courses.map((c) => (
                <div key={c._id || c.id} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '14px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, color: '#831843' }}>
                    <span>{c.track}</span>
                    <span>₹{Number(c.fee)}</span>
                  </div>
                  <h3 style={{ margin: '6px 0 4px', fontSize: '15px', fontWeight: 800, color: '#1F2937' }}>{c.title}</h3>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>{c.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Attendance Tab */}
          {tab === 'attendance' && (
            <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 900 }}>Attendance History</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                {attendance.map((a) => (
                  <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E5E7EB' }}>
                    <strong>{a.date}</strong>
                    <span style={{ color: '#15803d', fontWeight: 800 }}>{a.status} ({a.workingHours || 0} hrs)</span>
                  </div>
                ))}
                {attendance.length === 0 && <p style={{ color: '#64748b', margin: 0 }}>Click Clock In to begin today&apos;s attendance log.</p>}
              </div>
            </div>
          )}

          {/* Leaves Tab */}
          {tab === 'leaves' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '16px' }}>
              <form onSubmit={handleApplyLeave} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 900 }}>Apply Leave</h3>
                <select value={leaveForm.leaveType} onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}>
                  <option value="casual">Casual Leave</option>
                  <option value="sick">Sick Leave</option>
                  <option value="earned">Earned Leave</option>
                </select>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input type="date" required value={leaveForm.fromDate} onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                  <input type="date" required value={leaveForm.toDate} onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                </div>
                <textarea rows={2} required placeholder="Reason..." value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#15803D', color: '#fff', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>
                  Submit Leave
                </button>
              </form>
              <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 900 }}>Leave History ({leaves.length})</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                  {leaves.map((lv) => (
                    <div key={lv.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 11px', borderRadius: '10px', border: '1px solid #E5E7EB' }}>
                      <span>{lv.leaveType} • {lv.reason}</span>
                      <strong style={{ color: '#a55908' }}>{lv.status}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Salary Tab */}
          {tab === 'salary' && (
            <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 900 }}>
                Salary &amp; Payslips (Base: ₹{Number(earnings?.baseSalary || 75000).toLocaleString('en-IN')})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                {(earnings?.payslips || []).map((ps: any) => (
                  <div key={ps.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', border: '1px solid #E5E7EB' }}>
                    <div>
                      <strong>{ps.month} {ps.year}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Base: ₹{Number(ps.baseSalary)} + Bonus: ₹{Number(ps.bonus || 0)}</div>
                    </div>
                    <strong style={{ color: '#15803d', fontSize: '14px' }}>₹{Number(ps.netAmount).toLocaleString('en-IN')}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Birthdays Tab */}
          {tab === 'birthdays' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: '12px' }}>
              {birthdays.map((b) => (
                <div key={b.id} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '14px', padding: '16px' }}>
                  <Cake size={22} color="#831843" />
                  <div style={{ fontWeight: 800, marginTop: '6px' }}>{b.name}</div>
                  <div style={{ fontSize: '11.5px', color: '#64748b' }}>{b.designation}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Enroll Tech Intern Modal */}
      <ModernModal open={showInternModal} onClose={() => setShowInternModal(false)} title="Enroll Tech Intern" subtitle="Assign internship cohort, project & repository tracking">
        <form onSubmit={handleAddIntern} className="space-y-3">
          <input required placeholder="Intern Name" value={internForm.name} onChange={(e) => setInternForm({ ...internForm, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#15803D]" />
          <input required placeholder="Phone" value={internForm.phone} onChange={(e) => setInternForm({ ...internForm, phone: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#15803D]" />
          <input placeholder="College / Institute" value={internForm.college} onChange={(e) => setInternForm({ ...internForm, college: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#15803D]" />
          <input placeholder="Project Assigned" value={internForm.projectAssigned} onChange={(e) => setInternForm({ ...internForm, projectAssigned: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs outline-none focus:border-[#15803D]" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowInternModal(false)} className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold text-[#6B7280] cursor-pointer">Cancel</button>
            <button type="submit" className="kashi-btn-primary border-0 px-5 py-2 text-xs cursor-pointer">Save Intern</button>
          </div>
        </form>
      </ModernModal>
      <MobileBottomNav
        items={[
          { id: 'workspace', label: 'Desk', icon: Code2, active: tab === 'workspace', onClick: () => setTab('workspace') },
          { id: 'interns', label: 'Interns', icon: GraduationCap, active: tab === 'interns', onClick: () => setTab('interns') },
          { id: 'tasks', label: 'Tasks', icon: FileCode2, active: tab === 'tasks', onClick: () => setTab('tasks') },
          { id: 'attendance', label: 'Check-In', icon: Clock, active: tab === 'attendance', onClick: () => setTab('attendance') },
          { id: 'more', label: 'More', icon: Menu, active: drawerOpen || ['courses', 'leaves', 'salary', 'birthdays'].includes(tab), onClick: () => setDrawerOpen(true) },
        ]}
      />
    </div>
  );
}
