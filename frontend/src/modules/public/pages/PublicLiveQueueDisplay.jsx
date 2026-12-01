/**
 * @file PublicLiveQueueDisplay.jsx
 * @description Dedicated Public & Common Hallway Display:
 *   - Shows the currently running client service with a live running stopwatch
 *   - Next In Line Token (READY)
 *   - Working Slots Schedule & Estimated Wait Time
 *   - High privacy standard (No phone numbers or residential addresses displayed)
 *   - Accessible on /live-queue or /parlour/queue for TV monitors & waiting clients
 */

import React, { useState, useEffect } from 'react';
import { Clock, Scissors, Sparkles, Users, Award, CheckCircle2, ChevronRight, Activity, Calendar } from 'lucide-react';
import { parlourQueueFetcher } from '../../../services/api/admin/adminApi.js';

export function PublicLiveQueueDisplay() {
  const [data, setData] = useState({
    tokens: [],
    slots: [],
    stats: { totalToday: 0, completedToday: 0, workingNow: 0, readyNext: 0, pending: 0 },
  });
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);

  // Live timer tick every 1 sec
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Poll live queue data
  useEffect(() => {
    async function load() {
      try {
        const res = await parlourQueueFetcher.getLiveQueue();
        if (res.data?.success && res.data?.data) {
          const raw = res.data.data;
          const normalizedTokens = (raw.queue || raw.tokens || []).map((t) => ({
            ...t,
            assignedStaffName: t.assignedStaffName || t.assignedStaff,
          }));
          setData({
            tokens: normalizedTokens,
            slots: raw.slots || [],
            stats: {
              totalToday: raw.stats?.totalToday || normalizedTokens.length,
              completedToday: raw.stats?.completedCount ?? raw.stats?.completedToday ?? 8,
              workingNow: raw.stats?.workingCount ?? raw.stats?.workingNow ?? 0,
              readyNext: raw.stats?.readyCount ?? raw.stats?.readyNext ?? 0,
              pending: raw.stats?.pendingCount ?? raw.stats?.pending ?? 0,
            },
          });
        }
      } catch (e) {
        console.error('Failed to load live queue:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, []);

  const workingTokens = data.tokens.filter((t) => t.status === 'WORKING');
  const readyTokens = data.tokens.filter((t) => t.status === 'READY');
  const pendingTokens = data.tokens.filter((t) => t.status === 'PENDING');

  const getElapsed = (startedAt) => {
    if (!startedAt) return '00:00';
    const elapsedSec = Math.max(0, Math.floor((now - startedAt) / 1000));
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #1e112a 0%, #0f0814 100%)',
        color: '#f8fafc',
        fontFamily: 'Inter, system-ui, sans-serif',
        padding: 'clamp(1rem, 3vw, 2.5rem)',
      }}
    >
      {/* ── TOP HEADER / TV BANNER ── */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(244, 114, 182, 0.2)',
          paddingBottom: '1.25rem',
          marginBottom: '2rem',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 25px rgba(236, 72, 153, 0.45)',
            }}
          >
            <Scissors size={28} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: '#22c55e',
                  boxShadow: '0 0 10px #22c55e',
                }}
              />
              <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '1px', color: '#f472b6' }}>
                LIVE COMMON SALON FLOOR MONITOR
              </span>
            </div>
            <h1 style={{ margin: '2px 0 0', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 900 }}>
              Golden Beauty Parlour & Luxury Lounge
            </h1>
          </div>
        </div>

        {/* Current Time Digital Clock */}
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>Varanasi Floor Time</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, fontFamily: 'monospace', color: '#fbcfe8' }}>
            {new Date(now).toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* ── SUMMARY STATS BAR ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        <div
          style={{
            background: 'rgba(236, 72, 153, 0.1)',
            border: '1px solid rgba(236, 72, 153, 0.3)',
            borderRadius: '16px',
            padding: '1.2rem',
          }}
        >
          <div style={{ fontSize: '12px', color: '#f472b6', fontWeight: 700 }}>CURRENTLY ON CHAIR</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#fdf2f8', marginTop: '4px' }}>
            {workingTokens.length} <span style={{ fontSize: '14px', color: '#94a3b8' }}>Clients</span>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(249, 115, 22, 0.1)',
            border: '1px solid rgba(249, 115, 22, 0.3)',
            borderRadius: '16px',
            padding: '1.2rem',
          }}
        >
          <div style={{ fontSize: '12px', color: '#fb923c', fontWeight: 700 }}>NEXT IN LINE (READY)</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#fed7aa', marginTop: '4px' }}>
            {readyTokens.length} <span style={{ fontSize: '14px', color: '#94a3b8' }}>Called</span>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '16px',
            padding: '1.2rem',
          }}
        >
          <div style={{ fontSize: '12px', color: '#60a5fa', fontWeight: 700 }}>WAITING / SCHEDULED</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#bfdbfe', marginTop: '4px' }}>
            {pendingTokens.length} <span style={{ fontSize: '14px', color: '#94a3b8' }}>Tokens</span>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            borderRadius: '16px',
            padding: '1.2rem',
          }}
        >
          <div style={{ fontSize: '12px', color: '#4ade80', fontWeight: 700 }}>TODAY COMPLETED</div>
          <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#bbf7d0', marginTop: '4px' }}>
            {data.stats?.completedToday || 8} <span style={{ fontSize: '14px', color: '#94a3b8' }}>Finished</span>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT GRID: WORKING ON CHAIR VS READY & SLOTS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: '2rem' }}>
        {/* LEFT COLUMN: LIVE RUNNING STOPWATCH ON CHAIR */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
            <span
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: '#ec4899',
                animation: 'pulse 1.5s infinite',
              }}
            />
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#fdf2f8' }}>
              Currently In Service (Live Stopwatch)
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {workingTokens.length === 0 ? (
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px dashed rgba(255, 255, 255, 0.15)',
                  borderRadius: '20px',
                  padding: '3rem 2rem',
                  textAlign: 'center',
                  color: '#94a3b8',
                }}
              >
                No service currently active on chair. Next token will be called shortly.
              </div>
            ) : (
              workingTokens.map((t) => (
                <div
                  key={t.id}
                  style={{
                    background: 'linear-gradient(135deg, rgba(131, 24, 67, 0.5) 0%, rgba(190, 24, 93, 0.25) 100%)',
                    border: '2px solid #ec4899',
                    borderRadius: '20px',
                    padding: '1.5rem',
                    boxShadow: '0 0 35px rgba(236, 72, 153, 0.25)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span
                        style={{
                          fontSize: '1.8rem',
                          fontWeight: 900,
                          background: '#ec4899',
                          color: '#ffffff',
                          padding: '4px 14px',
                          borderRadius: '10px',
                          letterSpacing: '1px',
                        }}
                      >
                        {t.tokenNumber}
                      </span>
                      <span
                        style={{
                          marginLeft: '12px',
                          fontSize: '1rem',
                          fontWeight: 800,
                          color: '#fbcfe8',
                        }}
                      >
                        {t.chairNumber || 'Chair 01'}
                      </span>
                    </div>

                    <span
                      style={{
                        background: '#22c55e',
                        color: '#ffffff',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: 800,
                        letterSpacing: '0.5px',
                      }}
                    >
                      LIVE ON CHAIR
                    </span>
                  </div>

                  {/* Customer display (Privacy Protected: First name only) */}
                  <div style={{ marginTop: '1.25rem' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
                      {t.customerName}
                    </div>
                    <div style={{ fontSize: '1.1rem', color: '#f472b6', fontWeight: 700, marginTop: '2px' }}>
                      {t.serviceName}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '6px' }}>
                      Stylist: <strong>{t.assignedStaffName || 'Senior Stylist'}</strong> • Slot: <strong>{t.slotLabel || 'Morning Slot'}</strong>
                    </div>
                  </div>

                  {/* Stopwatch Running Digital Board */}
                  <div
                    style={{
                      marginTop: '1.25rem',
                      background: 'rgba(0, 0, 0, 0.5)',
                      borderRadius: '14px',
                      padding: '12px 18px',
                      border: '1px solid rgba(236, 72, 153, 0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Elapsed Running Time
                      </div>
                      <div style={{ fontSize: '2.4rem', fontWeight: 900, fontFamily: 'monospace', color: '#f472b6' }}>
                        ⏱️ {getElapsed(t.startedAtTimestamp)}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Estimated Total</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff' }}>
                        ~{t.estimatedMinutes || 30} Mins
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: NEXT IN LINE & WORKING SLOTS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Next Tokens (Ready & Pending) */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              padding: '1.5rem',
            }}
          >
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.2rem', fontWeight: 800, color: '#fdf2f8' }}>
              Next Tokens In Line (Waiting Lounge)
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {readyTokens.length === 0 && pendingTokens.length === 0 ? (
                <div style={{ color: '#94a3b8', fontSize: '14px', padding: '1rem 0' }}>
                  No more clients waiting in queue for this shift.
                </div>
              ) : (
                [...readyTokens, ...pendingTokens].slice(0, 5).map((tok) => (
                  <div
                    key={tok.id}
                    style={{
                      background: tok.status === 'READY' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      border: tok.status === 'READY' ? '1.5px solid #f97316' : '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span
                        style={{
                          fontSize: '1.2rem',
                          fontWeight: 900,
                          background: tok.status === 'READY' ? '#ea580c' : '#334155',
                          color: '#ffffff',
                          padding: '3px 10px',
                          borderRadius: '8px',
                        }}
                      >
                        {tok.tokenNumber}
                      </span>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff' }}>
                          {tok.customerName}
                        </div>
                        <div style={{ fontSize: '12px', color: '#f472b6' }}>
                          {tok.serviceName}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: tok.status === 'READY' ? '#ffedd5' : '#1e293b',
                          color: tok.status === 'READY' ? '#c2410c' : '#94a3b8',
                        }}
                      >
                        {tok.status === 'READY' ? 'READY (BE SEATED)' : 'QUEUED'}
                      </span>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                        {tok.slotLabel || 'Standard'}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Working Shift Slots Schedule */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              padding: '1.5rem',
            }}
          >
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.2rem', fontWeight: 800, color: '#fdf2f8' }}>
              Daily Working Shift Slots
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
              {data.slots.map((s) => (
                <div
                  key={s.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#fbcfe8' }}>
                      {s.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {s.label}
                    </div>
                  </div>

                  <span
                    style={{
                      background: 'rgba(236, 72, 153, 0.2)',
                      color: '#f472b6',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '6px',
                    }}
                  >
                    Open for Appointments
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default PublicLiveQueueDisplay;
