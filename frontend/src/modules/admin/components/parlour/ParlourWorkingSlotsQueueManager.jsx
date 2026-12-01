/**
 * @file ParlourWorkingSlotsQueueManager.jsx
 * @description Admin Live Floor Management:
 *   - Configure & manage Customer Working Time Slots (09:00 AM - 01:00 PM, 01:00 PM - 05:00 PM, 05:00 PM - 08:00 PM)
 *   - Live Floor Queue Monitor with running stopwatch for WORKING customers
 *   - Walk-in Quick Entry (Name, Phone, Address, Slot, Service, Chair, Assignee)
 *   - Status Updates (READY, WORKING, COMPLETED, CANCELLED)
 *   - Daily Customer Summary & Work Volume Counter
 */

import React, { useState, useEffect } from 'react';
import {
  Clock,
  Users,
  Play,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  Sparkles,
  Phone,
  MapPin,
  Scissors,
  Check,
  ChevronRight,
  Sliders,
  Calendar,
  Layers,
  Activity,
  Tv
} from 'lucide-react';
import { parlourQueueFetcher } from '../../../../services/api/admin/adminApi.js';

export function ParlourWorkingSlotsQueueManager({ showToast }) {
  const [activeSubTab, setActiveSubTab] = useState('QUEUE'); // 'QUEUE' | 'SLOTS'
  const [queueData, setQueueData] = useState({
    tokens: [],
    slots: [],
    stats: { totalToday: 0, completedToday: 0, workingNow: 0, readyNext: 0, pending: 0 }
  });
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now());

  // Slot creation state
  const [showAddSlotModal, setShowAddSlotModal] = useState(false);
  const [newSlot, setNewSlot] = useState({
    title: '',
    startTime: '09:00',
    endTime: '13:00',
    label: 'Morning Slot (09:00 AM – 01:00 PM)',
    capacity: 10,
    isActive: true,
  });

  // Walk-in modal state
  const [showWalkinModal, setShowWalkinModal] = useState(false);
  const [walkinForm, setWalkinForm] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    slotId: '',
    serviceName: 'Threading & Eyebrow Shaping',
    serviceCategory: 'Eyebrows',
    assignedStaffName: 'Pooja Stylist',
    chairNumber: 'Chair 01',
    estimatedMinutes: 20,
    notes: '',
  });

  // Start service modal state
  const [serviceActionModal, setServiceActionModal] = useState({
    open: false,
    token: null,
    chairNumber: 'Chair 01',
    estimatedMinutes: 30,
  });

  // Stopwatch interval
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch queue and slots
  const fetchQueueData = async () => {
    try {
      setLoading(true);
      const res = await parlourQueueFetcher.getLiveQueue();
      if (res.data?.success && res.data?.data) {
        const raw = res.data.data;
        const normalizedTokens = (raw.queue || raw.tokens || []).map((t) => ({
          ...t,
          assignedStaffName: t.assignedStaffName || t.assignedStaff,
          customerPhone: t.customerPhone || t.phone,
          customerAddress: t.customerAddress || t.address,
        }));
        setQueueData({
          tokens: normalizedTokens,
          slots: raw.slots || [],
          stats: {
            totalToday: raw.stats?.totalToday || normalizedTokens.length,
            completedToday: raw.stats?.completedCount ?? raw.stats?.completedToday ?? 0,
            workingNow: raw.stats?.workingCount ?? raw.stats?.workingNow ?? 0,
            readyNext: raw.stats?.readyCount ?? raw.stats?.readyNext ?? 0,
            pending: raw.stats?.pendingCount ?? raw.stats?.pending ?? 0,
          },
        });
      }
    } catch (err) {
      console.error('Failed to load parlour queue data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueueData();
    const interval = setInterval(fetchQueueData, 12000); // Polling every 12s
    return () => clearInterval(interval);
  }, []);

  // Create slot handler
  const handleCreateSlot = async (e) => {
    e.preventDefault();
    if (!newSlot.title || !newSlot.startTime || !newSlot.endTime) {
      showToast?.('Please enter slot title, start time and end time');
      return;
    }
    try {
      const payload = {
        ...newSlot,
        label: `${newSlot.title} (${newSlot.startTime} – ${newSlot.endTime})`,
      };
      const res = await parlourQueueFetcher.createWorkingSlot(payload);
      if (res.data?.success) {
        showToast?.('Slot created successfully!');
        setShowAddSlotModal(false);
        setNewSlot({
          title: '',
          startTime: '09:00',
          endTime: '13:00',
          label: '',
          capacity: 10,
          isActive: true,
        });
        fetchQueueData();
      }
    } catch (err) {
      showToast?.('Failed to create working slot');
    }
  };

  // Delete slot handler
  const handleDeleteSlot = async (id) => {
    if (!window.confirm('Are you sure you want to delete this working slot?')) return;
    try {
      const res = await parlourQueueFetcher.deleteWorkingSlot(id);
      if (res.data?.success) {
        showToast?.('Working slot removed');
        fetchQueueData();
      }
    } catch (err) {
      showToast?.('Failed to delete slot');
    }
  };

  // Add Walk-in customer handler
  const handleAddWalkin = async (e) => {
    e.preventDefault();
    if (!walkinForm.customerName || !walkinForm.customerPhone) {
      showToast?.('Please enter Customer Name and Phone Number');
      return;
    }
    try {
      const res = await parlourQueueFetcher.addWalkinCustomer(walkinForm);
      if (res.data?.success) {
        showToast?.(`Walk-in Token ${res.data.data?.tokenNumber || ''} generated successfully!`);
        setShowWalkinModal(false);
        setWalkinForm({
          customerName: '',
          customerPhone: '',
          customerAddress: '',
          slotId: queueData.slots?.[0]?.id || '',
          serviceName: 'Threading & Eyebrow Shaping',
          serviceCategory: 'Eyebrows',
          assignedStaffName: 'Pooja Stylist',
          chairNumber: 'Chair 01',
          estimatedMinutes: 20,
          notes: '',
        });
        fetchQueueData();
      }
    } catch (err) {
      showToast?.('Failed to add walk-in customer');
    }
  };

  // Update status handler
  const handleUpdateStatus = async (tokenId, status, extra = {}) => {
    try {
      const res = await parlourQueueFetcher.updateQueueStatus(tokenId, {
        status,
        ...extra,
      });
      if (res.data?.success) {
        showToast?.(`Token updated to ${status}`);
        fetchQueueData();
      }
    } catch (err) {
      showToast?.('Failed to update status');
    }
  };

  // Calculate live stopwatch duration
  const getElapsedDisplay = (startedAtTimestamp) => {
    if (!startedAtTimestamp) return '00:00';
    const elapsedSec = Math.max(0, Math.floor((now - startedAtTimestamp) / 1000));
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const activeWorking = queueData.tokens.filter((t) => t.status === 'WORKING');
  const readyNext = queueData.tokens.filter((t) => t.status === 'READY');
  const pendingTokens = queueData.tokens.filter((t) => t.status === 'PENDING');
  const completedTokens = queueData.tokens.filter((t) => t.status === 'COMPLETED');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── TOP HEADER / CONTROLS (Luminous White Kashi Theme) ── */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '16px',
          padding: '1.25rem 1.5rem',
          color: '#1f0728',
          border: '1px solid #f1e4f3',
          boxShadow: '0 4px 20px rgba(58, 3, 78, 0.05)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 6px 16px rgba(131, 24, 67, 0.22)',
              }}
            >
              <Clock size={22} color="#ffffff" />
            </div>
            <div>
              <h2 style={{ fontSize: 'clamp(1.15rem, 2.2vw, 1.4rem)', fontWeight: 900, margin: 0, color: '#1f0728' }}>
                Live Salon Floor & Working Slots Hub
              </h2>
              <p style={{ margin: '3px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                Real-time service stopwatch, token broadcast, customer walk-in booking & shift slot scheduler.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveSubTab('QUEUE')}
            style={{
              padding: '8px 15px',
              borderRadius: '10px',
              border: activeSubTab === 'QUEUE' ? '1px solid transparent' : '1px solid #e2e8f0',
              background: activeSubTab === 'QUEUE' ? 'linear-gradient(135deg, #3a034e 0%, #831843 100%)' : '#fffdfa',
              color: activeSubTab === 'QUEUE' ? '#ffffff' : '#334155',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              transition: 'all 0.2s ease',
            }}
          >
            <Activity size={16} /> Live Floor Queue
          </button>

          <button
            onClick={() => setActiveSubTab('SLOTS')}
            style={{
              padding: '8px 15px',
              borderRadius: '10px',
              border: activeSubTab === 'SLOTS' ? '1px solid transparent' : '1px solid #e2e8f0',
              background: activeSubTab === 'SLOTS' ? 'linear-gradient(135deg, #3a034e 0%, #831843 100%)' : '#fffdfa',
              color: activeSubTab === 'SLOTS' ? '#ffffff' : '#334155',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              transition: 'all 0.2s ease',
            }}
          >
            <Sliders size={16} /> Manage Working Slots ({queueData.slots?.length || 0})
          </button>

          <button
            onClick={() => setShowWalkinModal(true)}
            style={{
              padding: '8px 16px',
              borderRadius: '10px',
              border: '1px solid #fde68a',
              background: '#fffbeb',
              color: '#a55908',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              boxShadow: '0 2px 8px rgba(165, 89, 8, 0.1)',
            }}
          >
            <Plus size={16} /> Direct Walk-in Entry
          </button>

          <button
            onClick={fetchQueueData}
            style={{
              padding: '8px',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              background: '#fffdfa',
              color: '#475569',
              cursor: 'pointer',
            }}
            title="Refresh Floor Data"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* ── METRIC CARDS ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
          gap: '1rem',
        }}
      >
        {/* Working Now */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: '14px',
            padding: '1.2rem',
            border: '1px solid #fbcfe8',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            borderLeft: '5px solid #ec4899',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b' }}>Currently Serving</span>
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#ec4899',
                boxShadow: '0 0 8px #ec4899',
                display: activeWorking.length > 0 ? 'inline-block' : 'none',
              }}
            />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#be185d', marginTop: '6px' }}>
            {activeWorking.length} <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#94a3b8' }}>Chairs</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            Active Live Timers Ticking
          </div>
        </div>

        {/* Ready Next */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: '14px',
            padding: '1.2rem',
            border: '1px solid #fed7aa',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            borderLeft: '5px solid #f97316',
          }}
        >
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b' }}>Ready Next In Line</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ea580c', marginTop: '6px' }}>
            {readyNext.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            Assigned & Called to Waiting Lounge
          </div>
        </div>

        {/* Pending In Queue */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: '14px',
            padding: '1.2rem',
            border: '1px solid #e2e8f0',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            borderLeft: '5px solid #3b82f6',
          }}
        >
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b' }}>Waiting / Scheduled</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e40af', marginTop: '6px' }}>
            {pendingTokens.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            Tokens Queued for Slots
          </div>
        </div>

        {/* Completed Today */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: '14px',
            padding: '1.2rem',
            border: '1px solid #bbf7d0',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            borderLeft: '5px solid #22c55e',
          }}
        >
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b' }}>Total Served Today</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#15803d', marginTop: '6px' }}>
            {queueData.stats?.completedToday || completedTokens.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            Satisfied Beautification Clients
          </div>
        </div>
      </div>

      {/* ── TAB CONTENT ── */}
      {activeSubTab === 'QUEUE' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Active Live Working Chairs (Top Live Highlight) */}
          {activeWorking.length > 0 && (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '1.25rem',
                border: '1px solid #f472b6',
                boxShadow: '0 4px 15px rgba(236, 72, 153, 0.12)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                  paddingBottom: '0.75rem',
                  borderBottom: '1px dashed #fbcfe8',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: '#ec4899',
                      animation: 'pulse 1.5s infinite',
                    }}
                  />
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#831843' }}>
                    Active Services On Chairs (Live Running Stopwatch)
                  </h3>
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    background: '#fdf2f8',
                    color: '#be185d',
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontWeight: 700,
                  }}
                >
                  Public Common Broadcast
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
                  gap: '1rem',
                }}
              >
                {activeWorking.map((token) => {
                  const elapsedDisplay = getElapsedDisplay(token.startedAtTimestamp);
                  const isOvertime =
                    token.startedAtTimestamp &&
                    (now - token.startedAtTimestamp) / 60000 > (token.estimatedMinutes || 30);

                  return (
                    <div
                      key={token.id}
                      style={{
                        background: '#fdf2f8',
                        borderRadius: '14px',
                        padding: '1rem',
                        border: '1.5px solid #f472b6',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <span
                              style={{
                                display: 'inline-block',
                                background: '#831843',
                                color: '#ffffff',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 800,
                                letterSpacing: '0.5px',
                              }}
                            >
                              {token.tokenNumber}
                            </span>
                            <span
                              style={{
                                marginLeft: '8px',
                                fontSize: '13px',
                                fontWeight: 700,
                                color: '#be185d',
                              }}
                            >
                              {token.chairNumber || 'Chair 01'}
                            </span>
                          </div>
                          <span
                            style={{
                              fontSize: '11px',
                              background: '#ec4899',
                              color: '#ffffff',
                              padding: '2px 8px',
                              borderRadius: '10px',
                              fontWeight: 700,
                            }}
                          >
                            WORKING
                          </span>
                        </div>

                        <div style={{ marginTop: '10px' }}>
                          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#1e293b' }}>
                            {token.customerName}
                          </h4>
                          <p style={{ margin: '3px 0 0', fontSize: '0.85rem', color: '#be185d', fontWeight: 600 }}>
                            {token.serviceName}
                          </p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px', fontSize: '0.78rem', color: '#64748b' }}>
                            <span>Stylist: <strong>{token.assignedStaffName}</strong></span>
                            <span>Slot: <strong>{token.slotLabel || 'Standard'}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Live Running Stopwatch Banner */}
                      <div
                        style={{
                          marginTop: '12px',
                          background: '#ffffff',
                          borderRadius: '10px',
                          padding: '10px 14px',
                          border: isOvertime ? '1.5px solid #ef4444' : '1px solid #fbcfe8',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                            Live Elapsed Time
                          </div>
                          <div
                            style={{
                              fontFamily: 'monospace',
                              fontSize: '1.4rem',
                              fontWeight: 900,
                              color: isOvertime ? '#dc2626' : '#831843',
                            }}
                          >
                            ⏱️ {elapsedDisplay}
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            Approx: <strong>{token.estimatedMinutes || 30} mins</strong>
                          </div>
                          <button
                            onClick={() => handleUpdateStatus(token.id, 'COMPLETED')}
                            style={{
                              marginTop: '4px',
                              padding: '5px 12px',
                              borderRadius: '8px',
                              border: 'none',
                              background: '#22c55e',
                              color: '#ffffff',
                              fontWeight: 700,
                              fontSize: '11px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <Check size={13} /> Complete Service
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Master Queue Table */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '1.25rem',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#1e293b' }}>
                  Floor Queue Roster & Service Tokens
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                  Total {queueData.tokens.length} tokens registered for today's salon sessions
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setShowWalkinModal(true)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid #be185d',
                    background: '#fdf2f8',
                    color: '#be185d',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Plus size={14} /> New Token
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', color: '#475569', textAlign: 'left', borderBottom: '1.5px solid #e2e8f0' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Token</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Customer Info</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Service</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Slot / Chair</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Stylist</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>Status</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {queueData.tokens.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                        No tokens registered yet. Click "+ Direct Walk-in Entry" to register a client.
                      </td>
                    </tr>
                  ) : (
                    queueData.tokens.map((token) => (
                      <tr
                        key={token.id}
                        style={{
                          borderBottom: '1px solid #f1f5f9',
                          background: token.status === 'WORKING' ? '#fff5f7' : '#ffffff',
                        }}
                      >
                        {/* Token Number */}
                        <td style={{ padding: '10px 12px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: '#831843',
                              color: '#ffffff',
                              fontWeight: 800,
                              fontSize: '12px',
                            }}
                          >
                            {token.tokenNumber}
                          </span>
                        </td>

                        {/* Customer */}
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ fontWeight: 700, color: '#1e293b' }}>{token.customerName}</div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>
                            📞 {token.customerPhone} {token.customerAddress ? `• 📍 ${token.customerAddress}` : ''}
                          </div>
                        </td>

                        {/* Service */}
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ fontWeight: 600, color: '#be185d' }}>{token.serviceName}</div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                            Approx {token.estimatedMinutes || 25} mins
                          </div>
                        </td>

                        {/* Slot / Chair */}
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                            {token.slotLabel || 'Morning Slot'}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>
                            {token.chairNumber || 'Unassigned Chair'}
                          </div>
                        </td>

                        {/* Stylist */}
                        <td style={{ padding: '10px 12px' }}>
                          <span style={{ fontSize: '12px', color: '#334155', fontWeight: 600 }}>
                            {token.assignedStaffName || 'Any Available'}
                          </span>
                        </td>

                        {/* Status */}
                        <td style={{ padding: '10px 12px' }}>
                          {token.status === 'WORKING' && (
                            <span
                              style={{
                                background: '#ec4899',
                                color: '#ffffff',
                                padding: '3px 9px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: 800,
                              }}
                            >
                              WORKING ({getElapsedDisplay(token.startedAtTimestamp)})
                            </span>
                          )}
                          {token.status === 'READY' && (
                            <span
                              style={{
                                background: '#ffedd5',
                                color: '#c2410c',
                                padding: '3px 9px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: 700,
                              }}
                            >
                              READY (Next)
                            </span>
                          )}
                          {token.status === 'PENDING' && (
                            <span
                              style={{
                                background: '#f1f5f9',
                                color: '#475569',
                                padding: '3px 9px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: 600,
                              }}
                            >
                              PENDING
                            </span>
                          )}
                          {token.status === 'COMPLETED' && (
                            <span
                              style={{
                                background: '#dcfce7',
                                color: '#15803d',
                                padding: '3px 9px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: 700,
                              }}
                            >
                              COMPLETED
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            {token.status === 'PENDING' && (
                              <button
                                onClick={() => handleUpdateStatus(token.id, 'READY')}
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: '6px',
                                  border: '1px solid #fdba74',
                                  background: '#fff7ed',
                                  color: '#c2410c',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Call Ready
                              </button>
                            )}

                            {(token.status === 'READY' || token.status === 'PENDING') && (
                              <button
                                onClick={() =>
                                  setServiceActionModal({
                                    open: true,
                                    token,
                                    chairNumber: token.chairNumber || 'Chair 01',
                                    estimatedMinutes: token.estimatedMinutes || 30,
                                  })
                                }
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  background: '#be185d',
                                  color: '#ffffff',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                }}
                              >
                                <Play size={11} /> Start Timer
                              </button>
                            )}

                            {token.status === 'WORKING' && (
                              <button
                                onClick={() => handleUpdateStatus(token.id, 'COMPLETED')}
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  background: '#22c55e',
                                  color: '#ffffff',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                }}
                              >
                                <Check size={11} /> Done
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ── MANAGE WORKING SLOTS SUBTAB ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '1.25rem',
              border: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#1e293b' }}>
                Customer Booking & Working Shift Slots
              </h3>
              <p style={{ margin: '3px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                Slots shown to online customers during booking, and used by staff for floor queue management.
              </p>
            </div>

            <button
              onClick={() => setShowAddSlotModal(true)}
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                border: 'none',
                background: '#be185d',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Plus size={16} /> Create New Working Slot
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '1rem',
            }}
          >
            {queueData.slots.map((slot) => (
              <div
                key={slot.id}
                style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '1.25rem',
                  border: '1.5px solid #e2e8f0',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        background: '#fdf2f8',
                        color: '#be185d',
                        fontWeight: 800,
                        fontSize: '11px',
                        padding: '3px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {slot.startTime} – {slot.endTime}
                    </span>

                    <button
                      onClick={() => handleDeleteSlot(slot.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                      title="Delete slot"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <h4 style={{ margin: '10px 0 4px', fontSize: '1.1rem', fontWeight: 800, color: '#1e293b' }}>
                    {slot.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                    {slot.label}
                  </p>

                  <div style={{ display: 'flex', gap: '15px', marginTop: '12px', fontSize: '0.82rem', color: '#475569' }}>
                    <div>
                      Capacity: <strong>{slot.capacity || 10} Clients</strong>
                    </div>
                    <div>
                      Status: <strong style={{ color: '#16a34a' }}>Active</strong>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: '1rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid #f1f5f9',
                    fontSize: '0.75rem',
                    color: '#94a3b8',
                  }}
                >
                  Visible in Customer Online Booking dropdown and Staff Walk-in entry.
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── MODAL: CREATE WORKING SLOT ── */}
      {showAddSlotModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(3px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              maxWidth: '480px',
              width: '100%',
              padding: '1.5rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#831843' }}>
                Add New Working Slot
              </h3>
              <button
                onClick={() => setShowAddSlotModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSlot} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Slot Title (e.g. Morning Slot, Evening Prime)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning Shift"
                  value={newSlot.title}
                  onChange={(e) => setNewSlot({ ...newSlot, title: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newSlot.startTime}
                    onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newSlot.endTime}
                    onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                  Max Client Capacity Per Slot
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={newSlot.capacity}
                  onChange={(e) => setNewSlot({ ...newSlot, capacity: parseInt(e.target.value) || 10 })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setShowAddSlotModal(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#be185d', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
                >
                  Save Working Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: DIRECT WALKIN ENTRY ── */}
      {showWalkinModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(3px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              maxWidth: '520px',
              width: '100%',
              padding: '1.5rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#831843' }}>
                  Register Walk-in Customer
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                  Direct floor entry generates live Token Number (TK-XX)
                </p>
              </div>
              <button
                onClick={() => setShowWalkinModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddWalkin} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                  Customer Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Singh"
                  value={walkinForm.customerName}
                  onChange={(e) => setWalkinForm({ ...walkinForm, customerName: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={walkinForm.customerPhone}
                    onChange={(e) => setWalkinForm({ ...walkinForm, customerPhone: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                    Address / Area
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sigra, Varanasi"
                    value={walkinForm.customerAddress}
                    onChange={(e) => setWalkinForm({ ...walkinForm, customerAddress: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                  Select Service *
                </label>
                <select
                  value={walkinForm.serviceName}
                  onChange={(e) => {
                    const s = e.target.value;
                    let est = 25;
                    if (s.includes('Bridal')) est = 120;
                    else if (s.includes('Hair')) est = 45;
                    else if (s.includes('Facial')) est = 60;
                    else if (s.includes('Nail')) est = 40;
                    setWalkinForm({ ...walkinForm, serviceName: s, estimatedMinutes: est });
                  }}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                >
                  <option value="Threading & Eyebrow Shaping">Threading & Eyebrow Shaping (20 mins)</option>
                  <option value="Gold Radiance Facial & Bleach">Gold Radiance Facial & Bleach (60 mins)</option>
                  <option value="HD Bridal Glow Airbrush Makeup">HD Bridal Glow Airbrush Makeup (120 mins)</option>
                  <option value="Russian Layered Haircut & Spa">Russian Layered Haircut & Spa (45 mins)</option>
                  <option value="Gel French Nail Extensions & Nail Art">Gel French Nail Extensions & Nail Art (45 mins)</option>
                  <option value="Party Makeover & Saree Draping">Party Makeover & Saree Draping (45 mins)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                    Working Slot
                  </label>
                  <select
                    value={walkinForm.slotId}
                    onChange={(e) => setWalkinForm({ ...walkinForm, slotId: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    {queueData.slots.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label || s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                    Assign Stylist
                  </label>
                  <select
                    value={walkinForm.assignedStaffName}
                    onChange={(e) => setWalkinForm({ ...walkinForm, assignedStaffName: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="Pooja Stylist">Pooja Stylist</option>
                    <option value="Aarti Verma">Aarti Verma</option>
                    <option value="Neha Sharma">Neha Sharma</option>
                    <option value="Kavita Senior Educator">Kavita Senior Educator</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                    Chair Number
                  </label>
                  <input
                    type="text"
                    value={walkinForm.chairNumber}
                    onChange={(e) => setWalkinForm({ ...walkinForm, chairNumber: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                    Est. Duration (Mins)
                  </label>
                  <input
                    type="number"
                    value={walkinForm.estimatedMinutes}
                    onChange={(e) => setWalkinForm({ ...walkinForm, estimatedMinutes: parseInt(e.target.value) || 20 })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setShowWalkinModal(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#be185d', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
                >
                  Generate Token & Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: START SERVICE WITH STOPWATCH ── */}
      {serviceActionModal.open && serviceActionModal.token && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(3px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              maxWidth: '420px',
              width: '100%',
              padding: '1.5rem',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#831843' }}>
                Start Service for {serviceActionModal.token.tokenNumber}
              </h3>
              <button
                onClick={() => setServiceActionModal({ open: false, token: null })}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '10px 14px', background: '#fdf2f8', borderRadius: '10px', marginBottom: '1rem' }}>
              <div style={{ fontWeight: 700, color: '#831843' }}>{serviceActionModal.token.customerName}</div>
              <div style={{ fontSize: '12px', color: '#be185d' }}>{serviceActionModal.token.serviceName}</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                  Assign Chair
                </label>
                <input
                  type="text"
                  value={serviceActionModal.chairNumber}
                  onChange={(e) => setServiceActionModal({ ...serviceActionModal, chairNumber: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '3px' }}>
                  Approx Duration (Minutes)
                </label>
                <input
                  type="number"
                  value={serviceActionModal.estimatedMinutes}
                  onChange={(e) => setServiceActionModal({ ...serviceActionModal, estimatedMinutes: parseInt(e.target.value) || 30 })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setServiceActionModal({ open: false, token: null })}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleUpdateStatus(serviceActionModal.token.id, 'WORKING', {
                      chairNumber: serviceActionModal.chairNumber,
                      estimatedMinutes: serviceActionModal.estimatedMinutes,
                    });
                    setServiceActionModal({ open: false, token: null });
                  }}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#be185d',
                    color: '#ffffff',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Play size={13} /> Start Live Timer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default ParlourWorkingSlotsQueueManager;
