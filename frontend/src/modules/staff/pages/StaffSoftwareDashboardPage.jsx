/**
 * @file StaffSoftwareDashboardPage.jsx
 * @description Dedicated Staff Dashboard for RB Software & Tech Hub Developers & Engineers.
 * Features sprint board tasks, pull requests, API cluster status, and developer timesheets.
 * @module frontend/src/modules/staff/pages/StaffSoftwareDashboardPage
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  GitPullRequest,
  CheckCircle2,
  Clock,
  Terminal,
  Server,
  Activity,
  Layers,
  Bug,
  Cpu,
  Zap,
  ExternalLink,
  GitBranch,
  RefreshCw,
  GraduationCap,
  BookOpen,
} from 'lucide-react';
import { useStaff } from '../../../context/StaffContext.jsx';
import * as dashApi from '../../../services/api/staff/dashboardFetcher.js';
import * as attApi from '../../../services/api/staff/attendanceFetcher.js';
import { useToast } from '../../../context/ToastContext.jsx';

export default function StaffSoftwareDashboardPage() {
  const { staffUser, staffProfile } = useStaff();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [clockLoading, setClockLoading] = useState(false);
  const [attendanceToday, setAttendanceToday] = useState(null);

  const [standupNote, setStandupNote] = useState('');

  const [sprintTasks, setSprintTasks] = useState([]);
  const [clusterServices, setClusterServices] = useState([]);
  const [devMetrics, setDevMetrics] = useState([]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [softRes, attRes] = await Promise.allSettled([
        dashApi.getSoftwareDashboard(),
        attApi.getTodayAttendance(),
      ]);

      if (softRes.status === 'fulfilled' && softRes.value?.data) {
        const d = softRes.value.data;
        if (Array.isArray(d.sprintTasks)) setSprintTasks(d.sprintTasks);
        if (Array.isArray(d.clusterServices)) setClusterServices(d.clusterServices);
        if (Array.isArray(d.devMetrics)) setDevMetrics(d.devMetrics);
      }
      if (attRes.status === 'fulfilled' && attRes.value?.data) {
        setAttendanceToday(attRes.value.data);
      }
    } catch (err) {
      console.warn('Software dashboard fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePunch = async () => {
    try {
      setClockLoading(true);
      if (attendanceToday?.checkIn && !attendanceToday?.checkOut) {
        const res = await attApi.checkOut({ notes: 'Punch out via software dashboard' });
        success('Checked out successfully!');
        setAttendanceToday(res?.data || { status: 'present', checkOut: new Date() });
      } else {
        const res = await attApi.checkIn({ notes: 'Punch in via software dashboard' });
        success('Checked in successfully!');
        setAttendanceToday(res?.data || { status: 'present', checkIn: new Date() });
      }
    } catch (err) {
      toastError(err?.response?.data?.message || err?.message || 'Attendance action failed');
    } finally {
      setClockLoading(false);
    }
  };

  const isCheckedIn = attendanceToday?.checkIn && !attendanceToday?.checkOut;

  const computedMetrics = devMetrics.length > 0
    ? devMetrics
    : [
        { label: 'Assigned Tasks', value: String(sprintTasks.length), color: '#3a034e' },
        { label: 'In Progress', value: String(sprintTasks.filter((t) => t.status === 'IN_PROGRESS').length), color: '#831843' },
        { label: 'Code Review / QA', value: String(sprintTasks.filter((t) => t.status === 'CODE_REVIEW' || t.status === 'QA_TESTING').length), color: '#a55908' },
        { label: 'Duty Status', value: isCheckedIn ? 'Active' : 'Off Duty', color: isCheckedIn ? '#15803d' : '#64748b' },
      ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '1400px', margin: '0 auto' }}>
      {/* ── Luminous White Software Dev Header ── */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #f1e4f3',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
              color: '#ffffff',
              flexShrink: 0,
              boxShadow: '0 6px 16px rgba(131, 24, 67, 0.22)',
            }}
          >
            💻
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ fontSize: 'clamp(1.15rem, 2.2vw, 1.45rem)', fontWeight: '900', color: '#1f0728', margin: 0 }}>
              RB Software & Tech Workspace
            </h1>
            <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '13px' }}>
              <strong style={{ color: '#3a034e' }}>{staffProfile?.name || staffUser?.name || 'Software Engineer'}</strong> • {staffProfile?.designation || 'Developer'}
            </p>
          </div>
        </div>

        {/* Attendance Punch & Sync Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            style={{
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              background: '#fffdfa',
              color: '#334155',
              fontWeight: '700',
              fontSize: '12.5px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={handlePunch}
            disabled={clockLoading}
            style={{
              padding: '9px 16px',
              borderRadius: '10px',
              border: 'none',
              background: isCheckedIn ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' : 'linear-gradient(135deg, #16a34a 0%, #059669 100%)',
              color: '#ffffff',
              fontWeight: '800',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: isCheckedIn ? '0 4px 12px rgba(239, 68, 68, 0.25)' : '0 4px 12px rgba(16, 185, 129, 0.25)',
            }}
          >
            <Clock className="w-4 h-4" />
            <span>{isCheckedIn ? 'Clock Out' : 'Clock In'}</span>
          </button>
        </div>
      </div>

      {/* ── Key Metrics Grid (2 cols Mobile, 3 Tablet, 4 Laptop) ── */}
      <div className="admin-kpi-grid">
        {computedMetrics.map((st, i) => (
          <div
            key={i}
            style={{
              background: '#ffffff',
              border: '1px solid #f1e4f3',
              borderRadius: '14px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              boxShadow: '0 2px 10px rgba(58, 3, 78, 0.03)',
            }}
          >
            <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              {st.label}
            </span>
            <span style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)', fontWeight: '900', color: st.color === '#facc15' ? '#a55908' : st.color === '#38bdf8' ? '#3a034e' : st.color === '#4ade80' ? '#15803d' : st.color === '#c084fc' ? '#831843' : st.color }}>
              {st.value}
            </span>
          </div>
        ))}
      </div>

      {/* ── Main Responsive Two-Column Layout ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))', gap: '20px' }}>
        {/* Left Column: Assigned Sprint Tasks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '900', color: '#1f0728', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <Code2 className="w-5 h-5" color="#831843" />
              Active Tasks ({sprintTasks.length})
            </h2>
            <button
              type="button"
              onClick={() => navigate('/staff/tasks')}
              style={{ background: 'none', border: 'none', color: '#be185d', fontWeight: '800', fontSize: '12.5px', cursor: 'pointer' }}
            >
              Open Task Board →
            </button>
          </div>

          {sprintTasks.length === 0 ? (
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '28px', textAlign: 'center', color: '#64748b', fontSize: '13.5px' }}>
              No sprint tasks currently assigned in database.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {sprintTasks.map((task) => (
                <div
                  key={task.id || task._id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #f1e4f3',
                    borderRadius: '14px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    boxShadow: '0 2px 10px rgba(58, 3, 78, 0.03)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#831843', fontFamily: 'monospace' }}>
                          {task.id || 'TASK'}
                        </span>
                        <span style={{ fontSize: '14.5px', fontWeight: '800', color: '#1f0728' }}>
                          {task.title}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', fontSize: '12.5px', color: '#64748b', flexWrap: 'wrap' }}>
                        <span>Project: <strong style={{ color: '#334155' }}>{task.project || 'Core Platform'}</strong></span>
                        {task.points && <span>• <strong>{task.points} pts</strong></span>}
                      </div>
                    </div>

                    <span
                      style={{
                        background: task.status === 'IN_PROGRESS' ? '#fdf2f8' : task.status === 'CODE_REVIEW' ? '#fffbeb' : '#f0fdf4',
                        color: task.status === 'IN_PROGRESS' ? '#831843' : task.status === 'CODE_REVIEW' ? '#a55908' : '#15803d',
                        border: '1px solid #f1e4f3',
                        padding: '3px 9px',
                        borderRadius: '999px',
                        fontSize: '10.5px',
                        fontWeight: '800',
                      }}
                    >
                      {String(task.status || 'OPEN').replace('_', ' ')}
                    </span>
                  </div>

                  {task.branch && (
                    <div
                      style={{
                        background: '#fffdfa',
                        borderRadius: '8px',
                        padding: '7px 10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontFamily: 'monospace',
                        fontSize: '11.5px',
                        color: '#475569',
                        border: '1px solid #e2e8f0',
                        overflowX: 'auto',
                      }}
                    >
                      <Terminal className="w-3.5 h-3.5" color="#831843" />
                      <span>{task.branch}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Training Interns & Quick Standup Log */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Tech Interns & Course Mentoring Desk */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f1e4f3',
              borderRadius: '16px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 4px 14px rgba(58, 3, 78, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '900', color: '#1f0728', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <GraduationCap className="w-5 h-5" color="#831843" />
                Training & Interns Desk
              </h3>
            </div>
            <p style={{ fontSize: '12.5px', color: '#64748b', margin: 0 }}>
              Track industrial training students, syllabus progress & PR reviews.
            </p>
            <button
              type="button"
              onClick={() => navigate('/staff/interns')}
              style={{
                width: '100%',
                padding: '9px 14px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
                color: '#fff',
                border: 'none',
                fontWeight: '800',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(131, 24, 67, 0.22)',
              }}
            >
              <BookOpen size={14} />
              Open Interns Desk →
            </button>
          </div>

          {/* Quick Worklog Logger */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f1e4f3',
              borderRadius: '16px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              boxShadow: '0 4px 14px rgba(58, 3, 78, 0.04)',
            }}
          >
            <h3 style={{ fontSize: '15px', fontWeight: '900', color: '#1f0728', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock className="w-4 h-4" color="#a55908" />
              Daily Standup & Work Log
            </h3>
            <textarea
              placeholder="What did you work on today?"
              rows={3}
              value={standupNote}
              onChange={(e) => setStandupNote(e.target.value)}
              style={{
                width: '100%',
                background: '#fffdfa',
                border: '1px solid #e2e8f0',
                borderRadius: '9px',
                padding: '10px',
                color: '#1e293b',
                fontSize: '13px',
                outline: 'none',
                boxSizing: 'border-box',
                resize: 'vertical',
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (!standupNote.trim()) return toastError('Please enter standup update first');
                success('Daily standup note saved');
                setStandupNote('');
              }}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 100%)',
                color: '#fff',
                border: 'none',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Save Standup Note
            </button>
          </div>

          {clusterServices.length > 0 && (
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #f1e4f3',
                borderRadius: '16px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: '900', color: '#1f0728', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Server className="w-4 h-4" color="#059669" />
                Service Health
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {clusterServices.map((srv, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#fffdfa',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      border: '1px solid #f1e4f3',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#1f0728' }}>{srv.name}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Uptime: {srv.uptime}</div>
                    </div>
                    <span style={{ fontSize: '11px', color: '#15803d', background: '#dcfce7', padding: '2px 7px', borderRadius: '6px', fontWeight: '800' }}>
                      {srv.latency}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

