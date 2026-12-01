/**
 * @file StaffDashboardPage.jsx
 * @description Dynamic, real-time dashboard for staff members.
 * Conforms to Phase 05 Section 3 & 54.
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStaff } from '../../../context/StaffContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import * as dashApi from '../../../services/api/staff/dashboardFetcher.js';
import * as attApi from '../../../services/api/staff/attendanceFetcher.js';
import * as apptApi from '../../../services/api/staff/appointmentFetcher.js';
import { parlourQueueFetcher } from '../../../services/api/admin/adminApi.js';
import {
  clockInStaff,
  clockOutStaff,
  getMasterAttendance,
  getTodayDateStr,
} from '../../../services/hrSharedStorage.js';
import {
  Sparkles,
  Calendar,
  Clock,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Users,
  Scissors,
  Award,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Filter,
  Check,
  Plus,
  Play,
  RotateCcw
} from 'lucide-react';

export default function StaffDashboardPage() {
  const { staffUser, staffProfile, hasPermission } = useStaff();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [clockLoading, setClockLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const [todayAppts, setTodayAppts] = useState([]);
  const [todayHome, setTodayHome] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [attendanceToday, setAttendanceToday] = useState(null);
  const [birthdays, setBirthdays] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  // Live Queue & Customer Metric Data (DB-driven with clean zero defaults)
  const [queueItems, setQueueItems] = useState([]);
  const [queueStats, setQueueStats] = useState({
    totalToday: 0,
    workingCount: 0,
    readyCount: 0,
    pendingCount: 0,
    completedCount: 0,
  });

  // Client Filter state for metric widget ('TODAY' | 'MY_CLIENTS' | 'ALL' | 'UNASSIGNED')
  const [clientFilter, setClientFilter] = useState('TODAY');

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [ovRes, apptRes, attRes, queueRes] = await Promise.allSettled([
        dashApi.getOverview(),
        dashApi.getToday(),
        attApi.getTodayAttendance(),
        parlourQueueFetcher.getLiveQueue(),
      ]);

      if (ovRes.status === 'fulfilled' && ovRes.value?.data) {
        setOverview(ovRes.value.data);
      }
      if (apptRes.status === 'fulfilled' && apptRes.value?.data) {
        setTodayAppts(apptRes.value.data.appointments || []);
        setTodayHome(apptRes.value.data.homeServices || []);
        setTasks(apptRes.value.data.tasks || []);
        setBirthdays(apptRes.value.data.birthdays || []);
        setAnnouncements(apptRes.value.data.announcements || []);
      }
      if (attRes.status === 'fulfilled' && attRes.value?.data) {
        setAttendanceToday(attRes.value.data);
      }
      // Reconcile with shared attendance storage so Dashboard & Attendance page stay in sync
      const masterAtt = getMasterAttendance();
      const todayStr = getTodayDateStr();
      const myAttId = staffUser?._id || staffProfile?.staffId || 'STF-P-101';
      const myAttName = (staffProfile?.name || staffUser?.name || '').trim().toLowerCase();
      const localTodayRec = masterAtt.find(
        (r) => r.date === todayStr && (r.staffId === myAttId || (myAttName && (r.staffName || '').trim().toLowerCase() === myAttName))
      );
      if (localTodayRec) {
        setAttendanceToday((prev) => ({ ...(prev || {}), ...localTodayRec }));
      }
      if (queueRes.status === 'fulfilled' && queueRes.value?.data?.data) {
        const qData = queueRes.value.data.data;
        setQueueItems(qData.queue || []);
        if (qData.stats) {
          setQueueStats(qData.stats);
        }
      }
    } catch (err) {
      console.warn('Dashboard load failed:', err?.message);
    } finally {
      setLoading(false);
    }
  }, [staffUser?._id, staffProfile?.staffId, staffProfile?.name, staffUser?.name]);

  useEffect(() => {
    loadDashboardData();
    const onAttSync = () => loadDashboardData();
    window.addEventListener('staff_attendance_updated', onAttSync);
    return () => window.removeEventListener('staff_attendance_updated', onAttSync);
  }, [loadDashboardData]);

  // Handle Quick Check-In / Check-Out (syncs both shared ledger and backend API)
  const handleCheckIn = async () => {
    try {
      setClockLoading(true);
      const myId = staffUser?._id || staffProfile?.staffId || 'STF-P-101';
      const myName = staffProfile?.name || staffUser?.name || 'Staff Member';
      const myDept = (staffUser?.targetBusiness || 'PARLOUR').toUpperCase();
      clockInStaff({ staffId: myId, staffName: myName, department: myDept, notes: 'Clocked in via dashboard' });
      try {
        await attApi.checkIn({ notes: 'Clocked in via dashboard' });
      } catch (_) {
        // Shared HR store persists session when backend session is offline or already clocked
      }
      success('Checked in successfully! Duty timer started.');
      loadDashboardData();
    } catch (err) {
      toastError(err?.response?.data?.message || err?.message || 'Check-in failed');
    } finally {
      setClockLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setClockLoading(true);
      const myId = staffUser?._id || staffProfile?.staffId || 'STF-P-101';
      const myName = staffProfile?.name || staffUser?.name || 'Staff Member';
      clockOutStaff({ staffId: myId, staffName: myName, notes: 'Clocked out via dashboard' });
      try {
        await attApi.checkOut({ notes: 'Clocked out via dashboard' });
      } catch (_) {
        // Shared HR store calculates hours cleanly
      }
      success('Checked out successfully. Work hours updated.');
      loadDashboardData();
    } catch (err) {
      toastError(err?.response?.data?.message || err?.message || 'Check-out failed');
    } finally {
      setClockLoading(false);
    }
  };

  // Quick Appointment status update
  const handleApptAction = async (id, action) => {
    try {
      if (action === 'check-in') await apptApi.checkInAppointment(id);
      else if (action === 'start') await apptApi.startAppointment(id);
      else if (action === 'complete') await apptApi.completeAppointment(id);
      success(`Appointment ${action} updated!`);
      loadDashboardData();
    } catch (err) {
      toastError(err?.response?.data?.message || 'Action failed');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', color: '#831843' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '34px', marginBottom: '10px' }}>💄</div>
          <div style={{ fontWeight: '700', fontSize: '14.5px' }}>Loading Staff Workspace...</div>
        </div>
      </div>
    );
  }

  const isCheckedIn = !!(attendanceToday?.isActive || (attendanceToday?.checkIn && !attendanceToday?.checkOut));

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Clean Welcome & Duty Punch Header (Luminous White + Kashi Theme) */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #f1e4f3',
          borderRadius: '16px',
          padding: 'clamp(1rem, 2.2vw, 1.4rem) clamp(1rem, 2.2vw, 1.5rem)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          boxShadow: '0 4px 18px rgba(58, 3, 78, 0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#fdf4ff',
              border: '1px solid #f1e4f3',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              color: '#831843',
              flexShrink: 0,
            }}
          >
            💄
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ fontSize: 'clamp(1.15rem, 2.2vw, 1.45rem)', fontWeight: '900', margin: 0, color: '#1f0728' }}>
              Golden Beauty Parlour Desk
            </h1>
            <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '13px' }}>
              <strong style={{ color: '#3a034e' }}>{staffProfile?.name || staffUser?.name || 'Stylist Specialist'}</strong> •{' '}
              <span>{staffProfile?.designation || 'Salon Specialist'}</span> •{' '}
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Quick Attendance Widget */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div
            style={{
              background: '#fffdfa',
              border: '1px solid #f1e4f3',
              borderRadius: '10px',
              padding: '7px 12px',
              fontSize: '12.5px',
            }}
          >
            <span style={{ fontWeight: '800', color: isCheckedIn ? '#15803d' : '#a55908' }}>
              {isCheckedIn ? '● Active On Floor' : '○ Not Clocked In'}
            </span>
          </div>

          {!isCheckedIn ? (
            <button
              onClick={handleCheckIn}
              disabled={clockLoading}
              style={{
                background: 'linear-gradient(135deg, #16a34a 0%, #059669 100%)',
                color: '#fff',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
              }}
            >
              ⏱️ Clock In
            </button>
          ) : (
            <button
              onClick={handleCheckOut}
              disabled={clockLoading}
              style={{
                background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                color: '#fff',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)',
              }}
            >
              🛑 Clock Out
            </button>
          )}
        </div>
      </div>

      {/* ── KPI Cards Grid (2 cols Mobile, 3 cols Tablet, 4 cols Laptop) ── */}
      <div className="admin-kpi-grid">
        <div style={kpiCardStyle}>
          <div style={kpiIconStyle('#fdf2f8', '#831843')}>✂️</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Today's Bookings</div>
            <div style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', fontWeight: '900', color: '#1f0728' }}>
              {overview?.todayAppointmentsCount ?? todayAppts.length}
            </div>
          </div>
        </div>

        <div style={kpiCardStyle}>
          <div style={kpiIconStyle('#fffbeb', '#a55908')}>🚗</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Home Visits</div>
            <div style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', fontWeight: '900', color: '#1f0728' }}>
              {overview?.todayHomeServicesCount ?? todayHome.length}
            </div>
          </div>
        </div>

        <div style={kpiCardStyle}>
          <div style={kpiIconStyle('#ecfdf5', '#15803d')}>📋</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Active Tasks</div>
            <div style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', fontWeight: '900', color: '#1f0728' }}>
              {overview?.pendingTasksCount ?? tasks.length}
            </div>
          </div>
        </div>

        <div style={kpiCardStyle}>
          <div style={kpiIconStyle('#fdf4ff', '#3a034e')}>💰</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Est. Commission</div>
            <div style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', fontWeight: '900', color: '#831843' }}>
              ₹{overview?.monthCommission ?? '0'}
            </div>
          </div>
        </div>
      </div>

      {/* ── Live Customer Queue & Dynamic Client Metrics ── */}
      {(() => {
        const staffName = staffProfile?.name || staffUser?.name || 'Self';

        // Filtered queue items based on clientFilter selection
        const displayedQueue = queueItems.filter((item) => {
          if (clientFilter === 'MY_CLIENTS') {
            return (item.assignedStaff || '').toLowerCase().includes(staffName.toLowerCase());
          }
          if (clientFilter === 'UNASSIGNED') {
            const a = (item.assignedStaff || '').toLowerCase();
            return a.includes('self') || a.includes('assign later') || a.includes('unassigned') || !item.assignedStaff;
          }
          return true; // 'TODAY' or 'ALL'
        });

        const activeWorking = queueItems.find((t) => t.status === 'WORKING');
        const nextReady = queueItems.find((t) => t.status === 'READY');
        const myAssignedCount = queueItems.filter((t) => (t.assignedStaff || '').toLowerCase().includes(staffName.toLowerCase())).length;
        const unassignedCount = queueItems.filter((t) => {
          const a = (item => (item || '').toLowerCase())(t.assignedStaff);
          return a.includes('self') || a.includes('assign later') || a.includes('unassigned') || !t.assignedStaff;
        }).length;

        return (
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f1e4f3',
              borderRadius: '16px',
              padding: 'clamp(1rem, 2.2vw, 1.35rem)',
              boxShadow: '0 4px 18px rgba(58, 3, 78, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {/* Header + Filter Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: 'clamp(1rem, 1.8vw, 1.15rem)', fontWeight: '900', margin: 0, color: '#1f0728', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🎟️</span> Live Floor Customer Queue
              </h2>

              {/* Dynamic Filter Badges */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { id: 'TODAY', label: `Today (${queueItems.length})` },
                  { id: 'MY_CLIENTS', label: `Mine (${myAssignedCount})` },
                  { id: 'UNASSIGNED', label: `Unassigned (${unassignedCount})` },
                  { id: 'ALL', label: `All (${queueStats.totalToday || queueItems.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setClientFilter(f.id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: clientFilter === f.id ? '1px solid transparent' : '1px solid #e2e8f0',
                      background: clientFilter === f.id ? 'linear-gradient(135deg, #3a034e 0%, #831843 100%)' : '#fffdfa',
                      color: clientFilter === f.id ? '#ffffff' : '#475569',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    {f.label}
                  </button>
                ))}

                <button
                  onClick={() => navigate('/staff/my-work')}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '9px',
                    background: '#fdf2f8',
                    color: '#831843',
                    border: '1px solid #fbcfe8',
                    fontWeight: '800',
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span>My Assigned Work</span> →
                </button>
              </div>
            </div>

            {/* 3 Status Counters */}
            <div className="admin-kpi-grid-3">
              {/* Active Work Token */}
              <div style={{ background: '#fffdfa', border: '1px solid #f1e4f3', borderRadius: '14px', padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: '#831843', textTransform: 'uppercase' }}>
                    Serving Now
                  </span>
                  <span style={{ fontSize: '10px', background: '#831843', color: '#fff', padding: '2px 7px', borderRadius: '999px', fontWeight: '800' }}>
                    ACTIVE
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.5rem)', fontWeight: '900', color: '#3a034e' }}>
                    {activeWorking ? activeWorking.tokenNumber : '—'}
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#1f0728' }}>
                    {activeWorking ? activeWorking.customerName : 'No Active Client'}
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                  {activeWorking ? `${activeWorking.serviceName} (${activeWorking.startTime})` : 'Ready to pick next client'}
                </div>
              </div>

              {/* Up Next in Queue */}
              <div style={{ background: '#fffdfa', border: '1px solid #fde68a', borderRadius: '14px', padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: '#a55908', textTransform: 'uppercase' }}>
                    Up Next
                  </span>
                  <span style={{ fontSize: '10px', background: '#a55908', color: '#fff', padding: '2px 7px', borderRadius: '999px', fontWeight: '800' }}>
                    READY
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.5rem)', fontWeight: '900', color: '#78350f' }}>
                    {nextReady ? nextReady.tokenNumber : '—'}
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#1f0728' }}>
                    {nextReady ? nextReady.customerName : 'Queue Clear'}
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                  {nextReady ? `${nextReady.serviceName} (${nextReady.startTime})` : 'No waiting tokens'}
                </div>
              </div>

              {/* Filtered Queue Volume */}
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '14px', padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: '#15803d', textTransform: 'uppercase' }}>
                    {clientFilter === 'MY_CLIENTS' ? 'My Queue' : clientFilter === 'UNASSIGNED' ? 'Unassigned' : 'Floor Volume'}
                  </span>
                  <span style={{ fontSize: '10px', background: '#15803d', color: '#fff', padding: '2px 7px', borderRadius: '999px', fontWeight: '800' }}>
                    LIVE DB
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
                  <span style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.5rem)', fontWeight: '900', color: '#15803d' }}>
                    {displayedQueue.length} Clients
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '4px' }}>
                  {queueStats.workingCount || 0} Active • {queueStats.readyCount || 0} Ready • {queueStats.completedCount || 0} Done
                </div>
              </div>
            </div>

            {/* Quick Floor Queue Snapshot Table */}
            {displayedQueue.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 14px', color: '#64748b', fontSize: '13px', background: '#fffdfa', borderRadius: '12px', border: '1px dashed #f1e4f3' }}>
                No floor queue tokens found for the current filter.
              </div>
            ) : (
            <div className="responsive-table-wrap" style={{ border: '1px solid #f1e4f3', borderRadius: '12px', overflowX: 'auto' }}>
              <table style={{ width: '100%', minWidth: '860px', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: '#fffdfa', color: '#6b5b76', borderBottom: '1px solid #f1e4f3', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    <th style={{ padding: '10px 14px', whiteSpace: 'nowrap', width: '90px' }}>Token</th>
                    <th style={{ padding: '10px 14px', minWidth: '150px' }}>Customer</th>
                    <th style={{ padding: '10px 14px', whiteSpace: 'nowrap', width: '110px' }}>Channel</th>
                    <th style={{ padding: '10px 14px', minWidth: '170px' }}>Service</th>
                    <th style={{ padding: '10px 14px', whiteSpace: 'nowrap', minWidth: '135px' }}>Time & Slot</th>
                    <th style={{ padding: '10px 14px', minWidth: '135px' }}>Stylist</th>
                    <th style={{ padding: '10px 14px', whiteSpace: 'nowrap', width: '105px' }}>Status</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right', whiteSpace: 'nowrap', width: '140px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedQueue.slice(0, 5).map((q) => {
                    const isUnassigned = (q.assignedStaff || '').toLowerCase().includes('self') || (q.assignedStaff || '').toLowerCase().includes('assign later') || !q.assignedStaff;
                    const isOnline = q.bookingSource === 'ONLINE';

                    return (
                      <tr key={q.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                        <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                          <span style={{ fontWeight: '800', color: '#831843' }}>{q.tokenNumber}</span>
                        </td>
                        <td style={{ padding: '10px 14px', fontWeight: '700', color: '#1f0728' }}>
                          {q.customerName}
                        </td>
                        <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: '700',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              background: isOnline ? '#eff6ff' : '#fffbeb',
                              color: isOnline ? '#1d4ed8' : '#a55908',
                              border: `1px solid ${isOnline ? '#bfdbfe' : '#fde68a'}`,
                            }}
                          >
                            {isOnline ? 'Online' : 'Walk-in'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', color: '#475569' }}>
                          {q.serviceName}
                        </td>
                        <td style={{ padding: '10px 14px', color: '#64748b', whiteSpace: 'nowrap' }}>
                          {q.startTime} • {q.slotLabel || 'General'}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <span style={{ fontWeight: isUnassigned ? '600' : '700', color: isUnassigned ? '#a55908' : '#15803d' }}>
                            {q.assignedStaff || 'Unassigned'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: '700',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              background: q.status === 'WORKING' ? '#fdf2f8' : q.status === 'READY' ? '#fffbeb' : '#f8fafc',
                              color: q.status === 'WORKING' ? '#831843' : q.status === 'READY' ? '#a55908' : '#475569',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            {q.status}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          {isUnassigned ? (
                            <button
                              onClick={async () => {
                                try {
                                  await parlourQueueFetcher.updateQueueStatus(q.id, { assignedStaff: staffName });
                                  success(`Claimed customer ${q.customerName} for ${staffName}!`);
                                  loadDashboardData();
                                } catch (e) {
                                  toastError('Failed to claim customer');
                                }
                              }}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '7px',
                                border: '1px solid #fde68a',
                                background: '#fffbeb',
                                color: '#a55908',
                                fontWeight: '700',
                                fontSize: '11.5px',
                                cursor: 'pointer',
                              }}
                            >
                              Claim Client
                            </button>
                          ) : (
                            <button
                              onClick={() => navigate('/staff/my-work')}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '7px',
                                border: '1px solid #e2e8f0',
                                background: '#fffdfa',
                                color: '#3a034e',
                                fontWeight: '700',
                                fontSize: '11.5px',
                                cursor: 'pointer',
                              }}
                            >
                              Open Queue
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            )}
          </div>
        );
      })()}

      {/* Main Content Sections: Appointments & Home Services */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '18px' }}>
        {/* Salon Appointments */}
        <div style={sectionCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '17px', fontWeight: '800', margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>✂️</span> Today's In-Salon Appointments
            </h2>
            <Link to="/staff/appointments" style={{ color: '#db2777', fontSize: '13px', textDecoration: 'none', fontWeight: '700' }}>
              View All →
            </Link>
          </div>

          {todayAppts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px', color: '#64748b' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🛋️</div>
              <p style={{ margin: 0, fontSize: '14px' }}>No in-salon appointments scheduled for today.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {todayAppts.map((appt) => (
                <div
                  key={appt._id}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '16px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '15px' }}>
                      {appt.customer?.name || 'Walk-in Client'}
                    </div>
                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                      {appt.service?.name || (appt.services?.[0]?.name) || 'Salon Ritual'} • <strong style={{ color: '#db2777' }}>{appt.scheduledStartTime || appt.scheduledTime || 'Slot'}</strong>
                    </div>
                    <div style={{ marginTop: '6px' }}>
                      <span style={statusBadgeStyle(appt.status)}>{appt.status}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    {appt.status?.toLowerCase() === 'confirmed' && (
                      <button
                        onClick={() => handleApptAction(appt._id, 'check-in')}
                        style={actionBtnStyle('#2563eb')}
                      >
                        Check In
                      </button>
                    )}
                    {appt.status?.toLowerCase() === 'checked_in' && (
                      <button
                        onClick={() => handleApptAction(appt._id, 'start')}
                        style={actionBtnStyle('#059669')}
                      >
                        Start
                      </button>
                    )}
                    {appt.status?.toLowerCase() === 'working' && (
                      <button
                        onClick={() => handleApptAction(appt._id, 'complete')}
                        style={actionBtnStyle('#9333ea')}
                      >
                        Complete
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/staff/appointments`)}
                      style={actionBtnStyle('#475569')}
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Home Services / Tasks */}
        <div style={sectionCardStyle}>
          {hasPermission('home_service') ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '17px', fontWeight: '800', margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🚗</span> Today's Home Care Visits
                </h2>
                <Link to="/staff/home-services" style={{ color: '#2563eb', fontSize: '13px', textDecoration: 'none', fontWeight: '700' }}>
                  Manage Doorstep →
                </Link>
              </div>

              {todayHome.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px 16px', color: '#64748b' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>🏡</div>
                  <p style={{ margin: 0, fontSize: '14px' }}>No home visits scheduled today.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {todayHome.map((home) => (
                    <div
                      key={home._id}
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '14px',
                        padding: '16px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '15px' }}>
                          {home.customer?.name}
                        </div>
                        <div style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                          📍 {typeof home.customer?.address === 'object' && home.customer?.address
                            ? [home.customer.address.street, home.customer.address.city].filter(Boolean).join(', ') || 'Client Address'
                            : home.customer?.address || 'Client Address'}
                        </div>
                        <div style={{ marginTop: '6px' }}>
                          <span style={statusBadgeStyle(home.status)}>{home.status}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/staff/home-services/${home._id}`)}
                        style={actionBtnStyle('#2563eb')}
                      >
                        Open Journey →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {/* Daily Tasks for Non-Home Service Specialists */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '17px', fontWeight: '800', margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📋</span> Assigned Salon Tasks
                </h2>
                <Link to="/staff/tasks" style={{ color: '#059669', fontSize: '13px', textDecoration: 'none', fontWeight: '700' }}>
                  View All →
                </Link>
              </div>

              {tasks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px 16px', color: '#64748b' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>✨</div>
                  <p style={{ margin: 0, fontSize: '14px' }}>All caught up! No pending tasks.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {tasks.slice(0, 4).map((t) => (
                    <div
                      key={t._id}
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '14px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{t.title}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'Today'}</div>
                      </div>
                      <span style={statusBadgeStyle(t.status)}>{t.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const kpiCardStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '16px',
  padding: '20px 22px',
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)',
};

const kpiIconStyle = (bg, color) => ({
  width: '50px',
  height: '50px',
  borderRadius: '14px',
  background: bg,
  color: color,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '22px',
  boxShadow: `0 3px 8px ${color}20`,
});

const sectionCardStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '18px',
  padding: '24px',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)',
};

const actionBtnStyle = (color) => ({
  background: color,
  color: '#fff',
  border: 'none',
  padding: '7px 14px',
  borderRadius: '8px',
  fontSize: '12.5px',
  fontWeight: '700',
  cursor: 'pointer',
});

const statusBadgeStyle = (status) => {
  let bg = '#f1f5f9';
  let color = '#475569';
  const s = String(status || '').toLowerCase();
  if (s === 'confirmed' || s === 'accepted') {
    bg = '#eff6ff';
    color = '#2563eb';
  } else if (s === 'working' || s === 'in_progress') {
    bg = '#fdf2f8';
    color = '#db2777';
  } else if (s === 'completed') {
    bg = '#ecfdf5';
    color = '#059669';
  } else if (s === 'checked_in') {
    bg = '#fffbeb';
    color = '#d97706';
  }
  return {
    background: bg,
    color: color,
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
  };
};
