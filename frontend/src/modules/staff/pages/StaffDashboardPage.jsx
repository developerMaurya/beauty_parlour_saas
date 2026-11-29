/**
 * @file StaffDashboardPage.jsx
 * @description Dynamic, real-time dashboard for staff members.
 * Conforms to Phase 05 Section 3 & 54.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStaff } from '../../../context/StaffContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import * as dashApi from '../../../services/api/staff/dashboardFetcher.js';
import * as attApi from '../../../services/api/staff/attendanceFetcher.js';
import * as apptApi from '../../../services/api/staff/appointmentFetcher.js';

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

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [ovRes, apptRes, attRes] = await Promise.allSettled([
        dashApi.getOverview(),
        dashApi.getToday(),
        attApi.getTodayAttendance(),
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
    } catch (err) {
      console.warn('Dashboard load failed:', err?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Handle Quick Check-In / Check-Out
  const handleCheckIn = async () => {
    try {
      setClockLoading(true);
      const res = await attApi.checkIn({ notes: 'Clocked in via dashboard' });
      success('Checked in successfully! Have a great day.');
      setAttendanceToday(res?.data || { status: 'present', checkIn: new Date() });
    } catch (err) {
      toastError(err?.response?.data?.message || err?.message || 'Check-in failed');
    } finally {
      setClockLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setClockLoading(true);
      const res = await attApi.checkOut({ notes: 'Clocked out via dashboard' });
      success('Checked out successfully. Good job today!');
      setAttendanceToday(res?.data || { status: 'present', checkOut: new Date() });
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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', color: '#db2777' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '38px', marginBottom: '12px' }}>💄</div>
          <div style={{ fontWeight: '700', fontSize: '15px' }}>Loading Golden Beauty Parlour Sanctuary...</div>
        </div>
      </div>
    );
  }

  const isCheckedIn = attendanceToday?.checkIn && !attendanceToday?.checkOut;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Welcome Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 60%, #fae8ff 100%)',
          border: '1.5px solid #fbcfe8',
          borderRadius: '20px',
          padding: '24px 28px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          boxShadow: '0 10px 28px rgba(236, 72, 153, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #ec4899, #db2777)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              boxShadow: '0 8px 20px rgba(236, 72, 153, 0.3)',
              flexShrink: 0,
            }}
          >
            💄
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '24px', fontWeight: '800', margin: 0, color: '#831843' }}>
                Golden Beauty Parlour Sanctuary ✨
              </h1>
              <span
                style={{
                  background: '#fdf2f8',
                  color: '#be185d',
                  border: '1px solid #fbcfe8',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                }}
              >
                SPECIALIST ACTIVE
              </span>
            </div>
            <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
              Welcome back, <strong style={{ color: '#0f172a' }}>{staffProfile?.name || staffUser?.name || 'Stylist Specialist'}</strong> •{' '}
              <span style={{ color: '#be185d', fontWeight: '600' }}>{staffProfile?.designation || 'Master Cosmetologist'}</span> •{' '}
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Quick Attendance Widget */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '10px 16px',
              textAlign: 'right',
              fontSize: '13px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            }}
          >
            <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase', fontWeight: '700' }}>Duty Shift</div>
            <div style={{ fontWeight: '800', color: isCheckedIn ? '#059669' : '#d97706', marginTop: '2px' }}>
              {isCheckedIn ? '🟢 Active On Floor' : '⚪ Not Clocked In'}
            </div>
          </div>

          {!isCheckedIn ? (
            <button
              onClick={handleCheckIn}
              disabled={clockLoading}
              style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff',
                border: 'none',
                padding: '12px 22px',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '13.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 6px 18px rgba(16, 185, 129, 0.3)',
              }}
            >
              ⏱️ Clock In (Start Shift)
            </button>
          ) : (
            <button
              onClick={handleCheckOut}
              disabled={clockLoading}
              style={{
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                color: '#fff',
                border: 'none',
                padding: '12px 22px',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '13.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 6px 18px rgba(239, 68, 68, 0.3)',
              }}
            >
              🛑 Clock Out (End Shift)
            </button>
          )}
        </div>
      </div>

      {/* ── Employee Personal Birthday Celebration Card ── */}
      <div
        style={{
          background: 'linear-gradient(135deg, #faf5ff 0%, #fdf4ff 100%)',
          border: '1.5px solid #d8b4fe',
          borderRadius: '16px',
          padding: '20px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          boxShadow: '0 4px 16px rgba(126, 34, 206, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: '#f3e8ff',
              border: '1px solid #c084fc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
            }}
          >
            🎂
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '15px', fontWeight: '800', color: '#581c87' }}>
                Happy Birthday Season, {staffProfile?.name || staffUser?.name || 'Valued Specialist'}! 🎉
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: '800',
                  background: '#7e22ce',
                  color: '#ffffff',
                  padding: '2px 8px',
                  borderRadius: '10px',
                }}
              >
                SPECIALIST CELEBRATION
              </span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#6b21a8' }}>
              The Kashi Service executive team wishes you a wonderful year filled with health, joy and professional excellence!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => success('🎉 Birthday wishes acknowledged! Have an amazing day!')}
            style={{
              background: 'linear-gradient(135deg, #7e22ce, #9333ea)',
              color: '#ffffff',
              border: 'none',
              padding: '9px 18px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px rgba(126, 34, 206, 0.25)',
            }}
          >
            <span>🎈 Thank You & Celebrate</span>
          </button>
        </div>
      </div>

      {/* ── Parlour Quick Operations Launchpad ── */}
      <div
        style={{
          background: '#ffffff',
          border: '1.5px solid #fbcfe8',
          borderRadius: '18px',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          boxShadow: '0 6px 20px rgba(236, 72, 153, 0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: '800', color: '#be185d', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>⚡</span> Salon Specialist Desk & Client Management Shortcuts
          </div>
          <span style={{ fontSize: '12px', color: '#64748b' }}>Quick access to bookings, billing, students and services</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <button
            type="button"
            onClick={() => navigate('/staff/appointments')}
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: '#fdf2f8',
              border: '1px solid #fbcfe8',
              color: '#0f172a',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'left',
              transition: 'transform 0.15s ease',
            }}
          >
            <span style={{ fontSize: '20px' }}>📅</span>
            <div>
              <div style={{ fontWeight: '800', color: '#9d174d' }}>Appointments</div>
              <div style={{ fontSize: '11px', color: '#db2777' }}>Assign Specialist Stylist</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/staff/products')}
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#0f172a',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'left',
              transition: 'transform 0.15s ease',
            }}
          >
            <span style={{ fontSize: '20px' }}>🛍️</span>
            <div>
              <div style={{ fontWeight: '800', color: '#065f46' }}>Parlour Products</div>
              <div style={{ fontSize: '11px', color: '#059669' }}>POS Retail Billing & Stocks</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/staff/students')}
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: '#faf5ff',
              border: '1px solid #e9d5ff',
              color: '#0f172a',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'left',
              transition: 'transform 0.15s ease',
            }}
          >
            <span style={{ fontSize: '20px' }}>🎓</span>
            <div>
              <div style={{ fontWeight: '800', color: '#581c87' }}>Academy Students</div>
              <div style={{ fontSize: '11px', color: '#7e22ce' }}>Course Progress & Dues</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/staff/customers')}
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: '#f0f9ff',
              border: '1px solid #bae6fd',
              color: '#0f172a',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'left',
              transition: 'transform 0.15s ease',
            }}
          >
            <span style={{ fontSize: '20px' }}>👥</span>
            <div>
              <div style={{ fontWeight: '800', color: '#075985' }}>Customer CRM</div>
              <div style={{ fontSize: '11px', color: '#0284c7' }}>Loyalty & Client History</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/staff/services')}
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: '#fffbeb',
              border: '1px solid #fde68a',
              color: '#0f172a',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'left',
              transition: 'transform 0.15s ease',
            }}
          >
            <span style={{ fontSize: '20px' }}>✨</span>
            <div>
              <div style={{ fontWeight: '800', color: '#92400e' }}>Salon Services</div>
              <div style={{ fontSize: '11px', color: '#d97706' }}>Rates, Time & Rituals</div>
            </div>
          </button>
        </div>
      </div>

      {/* ── KPI Cards Grid ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
        }}
      >
        <div style={kpiCardStyle}>
          <div style={kpiIconStyle('#fdf2f8', '#db2777')}>✂️</div>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Today's Bookings</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
              {overview?.todayAppointmentsCount ?? todayAppts.length}
            </div>
          </div>
        </div>

        {hasPermission('home_service') && (
          <div style={kpiCardStyle}>
            <div style={kpiIconStyle('#eff6ff', '#2563eb')}>🚗</div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Home Visits</div>
              <div style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
                {overview?.todayHomeServicesCount ?? todayHome.length}
              </div>
            </div>
          </div>
        )}

        <div style={kpiCardStyle}>
          <div style={kpiIconStyle('#ecfdf5', '#059669')}>📋</div>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Active Tasks</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
              {overview?.pendingTasksCount ?? tasks.length}
            </div>
          </div>
        </div>

        <div style={kpiCardStyle}>
          <div style={kpiIconStyle('#fffbeb', '#d97706')}>💰</div>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Est. Commission</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
              ₹{overview?.monthCommission ?? '0'}
            </div>
          </div>
        </div>
      </div>

      {/* Announcements Banner if any */}
      {announcements.length > 0 && (
        <div
          style={{
            background: '#f0fdf4',
            border: '1.5px solid #bbf7d0',
            borderRadius: '14px',
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#15803d',
            fontSize: '14px',
          }}
        >
          <span style={{ fontSize: '20px' }}>📢</span>
          <div style={{ flex: 1 }}>
            <strong style={{ color: '#166534' }}>Notice:</strong> {announcements[0]?.title} — {announcements[0]?.content}
          </div>
        </div>
      )}

      {/* Main Content Sections: Appointments & Home Services */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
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
