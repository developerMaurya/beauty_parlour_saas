/**
 * @file StaffAssignedWorkPage.jsx
 * @description Dedicated Staff Assigned Customer Work & Service Execution Dashboard.
 * Includes:
 *   1. ⏱️ Live Running Service Stopwatch Timer (Updates every second, calculating elapsed vs estimated time).
 *   2. ➕ Walk-In Customer Direct Entry Form (Staff enters Name, Phone, Address, Slot, Service, Chair).
 *   3. 🎟️ Token Generation & Floor Status (WORKING, READY, PENDING, COMPLETED).
 *   4. 🔒 Privacy Protected: Private phone/address masked on public displays, visible to staff during direct entry.
 * Location: /staff/my-work
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Scissors,
  Clock,
  CheckCircle2,
  AlertCircle,
  Play,
  Sparkles,
  Calendar,
  Filter,
  Search,
  ChevronRight,
  ShieldCheck,
  Check,
  Timer,
  Tag,
  Plus,
  UserPlus,
  X,
  Phone,
  MapPin,
  Flame,
  Award
} from 'lucide-react';
import { useStaff } from '../../../context/StaffContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { parlourQueueFetcher } from '../../../services/api/admin/adminApi.js';

export default function StaffAssignedWorkPage() {
  const { staffUser, staffProfile } = useStaff();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'MY_CLIENTS' | 'UNASSIGNED' | 'ONLINE' | 'OFFLINE' | 'WORKING' | 'READY' | 'PENDING' | 'COMPLETED'
  const [searchTerm, setSearchTerm] = useState('');
  const [queueItems, setQueueItems] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  // Walk-in modal
  const [walkinModalOpen, setWalkinModalOpen] = useState(false);
  const [walkinForm, setWalkinForm] = useState({
    customerName: '',
    phone: '',
    address: 'Varanasi',
    serviceCategory: 'Hair Service',
    serviceName: 'Layer Cut & Deep Moisture Spa',
    slotId: 'slot_1',
    assignedStaff: staffProfile?.name || staffUser?.name || 'Self',
    bookingSource: 'OFFLINE', // Walk-in is Offline by default
    startTime: '10:30 AM',
    estimatedMinutes: 60,
    chairNumber: 'Station #2',
    notes: 'Direct salon walk-in client (Offline)'
  });

  // Start service modal (with time picker & estimated duration)
  const [startModalItem, setStartModalItem] = useState(null);
  const [startForm, setStartForm] = useState({
    startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    estimatedMinutes: 60,
    chairNumber: 'Station #1',
    assignedStaff: staffProfile?.name || staffUser?.name || 'Self'
  });

  // Current wall clock timestamp for live stopwatch
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Load live queue from API
  const loadQueue = async () => {
    try {
      setLoading(true);
      const res = await parlourQueueFetcher.getLiveQueue();
      if (res?.data?.queue) {
        setQueueItems(res.data.queue);
        setSlots(res.data.slots || []);
      }
    } catch (err) {
      console.warn('Queue API load failed:', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  // Handle Walk-in Customer Submit
  const handleWalkinSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await parlourQueueFetcher.addWalkinCustomer(walkinForm);
      if (res?.data) {
        setQueueItems((prev) => [res.data, ...prev]);
        success(`Token ${res.data.tokenNumber} generated for ${res.data.customerName}!`);
        setWalkinModalOpen(false);
        setWalkinForm({
          customerName: '',
          phone: '',
          address: 'Varanasi',
          serviceCategory: 'Hair Service',
          serviceName: 'Layer Cut & Deep Moisture Spa',
          slotId: 'slot_1',
          assignedStaff: staffProfile?.name || staffUser?.name || 'Self',
          startTime: '11:00 AM',
          estimatedMinutes: 60,
          chairNumber: 'Station #2',
          notes: ''
        });
      }
    } catch (err) {
      toastError(err?.response?.data?.message || 'Failed to add walk-in client');
    }
  };

  // Open Start Service Dialog
  const handleOpenStartDialog = (item) => {
    setStartModalItem(item);
    setStartForm({
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estimatedMinutes: item.estimatedMinutes || 60,
      chairNumber: item.chairNumber || 'Station #1',
      assignedStaff: staffProfile?.name || staffUser?.name || 'Self'
    });
  };

  // Confirm Start Service
  const handleConfirmStartService = async (e) => {
    e.preventDefault();
    if (!startModalItem) return;

    try {
      const payload = {
        status: 'WORKING',
        startTime: startForm.startTime,
        estimatedEndTime: `${startForm.estimatedMinutes} mins approx`,
        chairNumber: startForm.chairNumber,
        assignedStaff: startForm.assignedStaff
      };
      const res = await parlourQueueFetcher.updateQueueStatus(startModalItem.id, payload);
      if (res?.data) {
        setQueueItems((prev) => prev.map((q) => (q.id === startModalItem.id ? res.data : q)));
        success(`Service started! Live timer running for ${res.data.tokenNumber}`);
        setStartModalItem(null);
      }
    } catch (err) {
      toastError('Failed to start service');
    }
  };

  // Change Status (Ready, Complete, Re-open)
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await parlourQueueFetcher.updateQueueStatus(id, { status: newStatus });
      if (res?.data) {
        setQueueItems((prev) => prev.map((q) => (q.id === id ? res.data : q)));
        success(`Token status updated to ${newStatus}`);
      }
    } catch (err) {
      toastError('Failed to update status');
    }
  };

  // Service list for dropdown
  const masterServices = [
    { cat: 'Hair Service', name: 'Layer Cut & Deep Moisture Spa', defaultMins: 60 },
    { cat: 'Hair Service', name: 'Curtain Bangs & Feather Cut', defaultMins: 45 },
    { cat: 'Hair Service', name: 'Global Ammonia-free Color Touchup', defaultMins: 90 },
    { cat: 'Hair Service', name: 'Chemical Keratin Rebonding', defaultMins: 150 },
    { cat: 'Nail Art', name: 'French Tips & Ombre Glitter Art', defaultMins: 60 },
    { cat: 'Nail Art', name: '3D Bridal Stones & Foil Extension', defaultMins: 75 },
    { cat: 'Party Makeup', name: 'HD Glam Party Makeup & Draping', defaultMins: 75 },
    { cat: 'Bridal Makeup', name: '24-hr Airbrush Waterproof Bridal Art', defaultMins: 120 },
    { cat: 'Facial & Cleanup', name: 'O3+ Bridal Pigmentation Whitening', defaultMins: 60 },
    { cat: 'Facial & Cleanup', name: 'Hydra Vacuum Hyaluronic Facial', defaultMins: 60 },
    { cat: 'Threading & Waxing', name: 'Eyebrow Shaping & Upper Lip', defaultMins: 20 },
    { cat: 'Threading & Waxing', name: 'Full Arms & Legs Rica Wax', defaultMins: 45 },
  ];

  // Filtered queue with dynamic assignment and online/offline filters
  const filteredQueue = useMemo(() => {
    const staffName = staffProfile?.name || staffUser?.name || 'Self';

    return queueItems.filter((item) => {
      let matchTab = true;
      if (activeTab === 'MY_CLIENTS') {
        matchTab = (item.assignedStaff || '').toLowerCase().includes(staffName.toLowerCase());
      } else if (activeTab === 'UNASSIGNED') {
        const a = (item.assignedStaff || '').toLowerCase();
        matchTab = a.includes('self') || a.includes('assign later') || a.includes('unassigned') || !item.assignedStaff;
      } else if (activeTab === 'ONLINE') {
        matchTab = item.bookingSource === 'ONLINE';
      } else if (activeTab === 'OFFLINE') {
        matchTab = item.bookingSource === 'OFFLINE' || !item.bookingSource;
      } else if (activeTab !== 'ALL') {
        matchTab = item.status === activeTab;
      }

      const matchSearch =
        item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tokenNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.phone && item.phone.includes(searchTerm));

      return matchTab && matchSearch;
    });
  }, [queueItems, activeTab, searchTerm, staffProfile, staffUser]);

  // Active currently working client
  const activeWorkingItem = useMemo(() => {
    return queueItems.find((q) => q.status === 'WORKING');
  }, [queueItems]);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* ── Top Header (Luminous White + Kashi Hairline Theme) ── */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #f1e4f3',
          borderRadius: '16px',
          padding: '20px 24px',
          color: '#1f0728',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          boxShadow: '0 2px 10px rgba(58, 3, 78, 0.04)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '11px', background: '#fdf4ff', border: '1px solid #f1e4f3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
            ✂️
          </div>
          <div>
            <h1 style={{ fontSize: 'clamp(1.1rem, 2vw, 1.35rem)', fontWeight: '800', margin: 0, color: '#1f0728' }}>
              Floor Queue & Assigned Work
            </h1>
            <p style={{ margin: '2px 0 0', color: '#6b5b76', fontSize: '13px' }}>
              Active client service timers, slot schedules, and walk-in desk
            </p>
          </div>
        </div>

        <button
          onClick={() => setWalkinModalOpen(true)}
          style={{
            padding: '10px 18px',
            borderRadius: '10px',
            border: 'none',
            background: '#3a034e',
            color: '#ffffff',
            fontWeight: '700',
            fontSize: '13px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <UserPlus size={15} />
          <span>Add Walk-In Client</span>
        </button>
      </div>

      {/* ── Active Service Stopwatch Card ── */}
      {activeWorkingItem && (
        <div
          style={{
            background: '#ffffff',
            border: '1.5px solid #e9d5ff',
            borderRadius: '16px',
            padding: '18px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            boxShadow: '0 4px 16px rgba(58, 3, 78, 0.05)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: '#fdf4ff',
                border: '1px solid #f0abfc',
                color: '#3a034e',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '900'
              }}
            >
              <span style={{ fontSize: '9px', color: '#831843', letterSpacing: '0.4px' }}>SERVING</span>
              <span style={{ fontSize: '16px' }}>{activeWorkingItem.tokenNumber}</span>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                  {activeWorkingItem.customerName}
                </h3>
                <span style={{ fontSize: '11px', background: '#fce7f3', color: '#be185d', padding: '2px 8px', borderRadius: '4px', fontWeight: '800' }}>
                  🔴 IN SERVICE NOW
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                Service: <strong style={{ color: '#0f172a' }}>{activeWorkingItem.serviceName}</strong> • Attended by: <strong style={{ color: '#be185d' }}>{activeWorkingItem.assignedStaff}</strong> • {activeWorkingItem.chairNumber}
              </div>
              <div style={{ fontSize: '12px', color: '#9d174d', marginTop: '3px' }}>
                Started at: <strong>{activeWorkingItem.startTime}</strong> • Approx Duration: {activeWorkingItem.estimatedEndTime || '60 mins'}
              </div>
            </div>
          </div>

          {/* Live Dynamic Stopwatch Timer Calculation */}
          {(() => {
            const startTs = activeWorkingItem.startedAtTimestamp || Date.now();
            const elapsedSec = Math.max(0, Math.floor((now - startTs) / 1000));
            const mins = Math.floor(elapsedSec / 60);
            const secs = elapsedSec % 60;
            const targetMins = activeWorkingItem.estimatedMinutes || 60;
            const isOvertime = mins >= targetMins;

            return (
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                    Live Service Elapsed Time
                  </div>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: isOvertime ? '#dc2626' : '#be185d', fontFamily: 'monospace' }}>
                    {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                  </div>
                  <div style={{ fontSize: '11px', color: isOvertime ? '#dc2626' : '#059669', fontWeight: '700' }}>
                    {isOvertime ? '⚠️ Over expected duration' : `Est. remaining: ~${Math.max(0, targetMins - mins)}m`}
                  </div>
                </div>

                <button
                  onClick={() => handleStatusChange(activeWorkingItem.id, 'COMPLETED')}
                  style={{
                    padding: '12px 20px',
                    borderRadius: '12px',
                    background: '#059669',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: '800',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 14px rgba(5, 150, 105, 0.3)'
                  }}
                >
                  <CheckCircle2 size={16} /> Complete Service
                </button>
              </div>
            );
          })()}
        </div>
      )}

      {/* ── Floor Stats & Queue Control Bar ── */}
      {(() => {
        const staffName = staffProfile?.name || staffUser?.name || 'Self';
        const myCount = queueItems.filter(q => (q.assignedStaff || '').toLowerCase().includes(staffName.toLowerCase())).length;
        const unassignedCount = queueItems.filter(q => {
          const a = (q.assignedStaff || '').toLowerCase();
          return a.includes('self') || a.includes('assign later') || a.includes('unassigned') || !q.assignedStaff;
        }).length;
        const onlineCount = queueItems.filter(q => q.bookingSource === 'ONLINE').length;
        const offlineCount = queueItems.filter(q => q.bookingSource === 'OFFLINE' || !q.bookingSource).length;

        return (
          <div
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #f1e4f3',
              padding: '12px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              {[
                { id: 'ALL', label: `All (${queueItems.length})` },
                { id: 'MY_CLIENTS', label: `My Assigned (${myCount})` },
                { id: 'UNASSIGNED', label: `Unassigned (${unassignedCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '8px',
                    border: activeTab === tab.id ? '1px solid #3a034e' : '1px solid #e2e8f0',
                    background: activeTab === tab.id ? '#3a034e' : '#fffdfa',
                    color: activeTab === tab.id ? '#ffffff' : '#334155',
                    fontWeight: '700',
                    fontSize: '12.5px',
                    cursor: 'pointer'
                  }}
                >
                  {tab.label}
                </button>
              ))}

              <select
                value={['ONLINE', 'OFFLINE', 'WORKING', 'READY', 'COMPLETED'].includes(activeTab) ? activeTab : 'ALL'}
                onChange={(e) => setActiveTab(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  background: '#fffdfa',
                  color: '#334155',
                  fontSize: '12.5px',
                  fontWeight: '600',
                  outline: 'none'
                }}
              >
                <option value="ALL">Status & Channel Filter...</option>
                <option value="WORKING">Working Now ({queueItems.filter(q => q.status === 'WORKING').length})</option>
                <option value="READY">Ready Next ({queueItems.filter(q => q.status === 'READY').length})</option>
                <option value="COMPLETED">Completed ({queueItems.filter(q => q.status === 'COMPLETED').length})</option>
                <option value="ONLINE">Online Bookings ({onlineCount})</option>
                <option value="OFFLINE">Walk-In Entries ({offlineCount})</option>
              </select>
            </div>

            <div style={{ flex: '1 1 240px', maxWidth: '340px' }}>
              <input
                type="text"
                placeholder="Search client, token or service..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '12.5px',
                  outline: 'none',
                  background: '#fffdfa',
                  color: '#1f0728'
                }}
              />
            </div>
          </div>
        );
      })()}

      {/* ── Floor Queue Table List ── */}
      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #f1e4f3', overflow: 'hidden', boxShadow: '0 2px 10px rgba(58, 3, 78, 0.04)' }}>
        <div className="responsive-table-wrap" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: '980px', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#fffdfa', borderBottom: '1px solid #f1e4f3', color: '#6b5b76', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                <th style={{ padding: '12px 14px', width: '96px', whiteSpace: 'nowrap' }}>Token #</th>
                <th style={{ padding: '12px 14px', minWidth: '210px' }}>Customer & Contact</th>
                <th style={{ padding: '12px 14px', minWidth: '185px' }}>Selected Service</th>
                <th style={{ padding: '12px 14px', minWidth: '155px', whiteSpace: 'nowrap' }}>Time Slot</th>
                <th style={{ padding: '12px 14px', minWidth: '160px' }}>Assigned Stylist</th>
                <th style={{ padding: '12px 14px', width: '115px', whiteSpace: 'nowrap' }}>Status</th>
                <th style={{ padding: '12px 14px', minWidth: '165px', textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQueue.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#64748b' }}>
                    No customer entries match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredQueue.map((item) => {
                  const isWorking = item.status === 'WORKING';
                  const isReady = item.status === 'READY';
                  const isCompleted = item.status === 'COMPLETED';

                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid #f8fafc',
                        background: isWorking ? '#fdf4ff' : 'transparent'
                      }}
                    >
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            fontWeight: '800',
                            fontSize: '12.5px',
                            background: isWorking ? '#831843' : isReady ? '#fffbeb' : '#f1f5f9',
                            color: isWorking ? '#ffffff' : isReady ? '#a55908' : '#334155',
                            border: isWorking ? 'none' : '1px solid #e2e8f0',
                            padding: '4px 9px',
                            borderRadius: '6px',
                            display: 'inline-block'
                          }}
                        >
                          {item.tokenNumber}
                        </span>
                      </td>

                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: '700', color: '#1f0728' }}>{item.customerName}</span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: '700',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: item.bookingSource === 'ONLINE' ? '#eff6ff' : '#fffbeb',
                              color: item.bookingSource === 'ONLINE' ? '#1d4ed8' : '#a55908',
                            }}
                          >
                            {item.bookingSource === 'ONLINE' ? 'Online' : 'Walk-in'}
                          </span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                          {item.phone || 'Walk-in'} • {item.address || 'Local'}
                        </div>
                      </td>

                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: '700', color: '#1e293b' }}>{item.serviceName}</div>
                        <span style={{ fontSize: '10.5px', background: '#fdf4ff', color: '#831843', padding: '1px 6px', borderRadius: '4px', fontWeight: '600' }}>
                          {item.serviceCategory}
                        </span>
                      </td>

                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: '12px', fontWeight: '700', color: '#1f0728' }}>
                          {item.slotLabel || 'General Slot'}
                        </div>
                        <div style={{ fontSize: '11px', color: '#831843', marginTop: '2px' }}>
                          {item.startTime} ({item.estimatedEndTime || '45 mins'})
                        </div>
                      </td>

                      <td style={{ padding: '12px 14px' }}>
                        {(() => {
                          const staffName = staffProfile?.name || staffUser?.name || 'Self';
                          const isUnassigned = (item.assignedStaff || '').toLowerCase().includes('self') || (item.assignedStaff || '').toLowerCase().includes('assign later') || !item.assignedStaff;

                          return (
                            <div>
                              <div style={{ fontWeight: '700', color: isUnassigned ? '#a55908' : '#1f0728' }}>
                                {item.assignedStaff || 'Unassigned'}
                              </div>
                              <div style={{ fontSize: '11px', color: '#64748b' }}>{item.chairNumber}</div>
                              {isUnassigned && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await parlourQueueFetcher.updateQueueStatus(item.id, { assignedStaff: staffName });
                                      success(`Claimed customer ${item.customerName} for ${staffName}!`);
                                      loadQueue();
                                    } catch (e) {
                                      toastError('Failed to claim customer');
                                    }
                                  }}
                                  style={{
                                    marginTop: '4px',
                                    padding: '2px 8px',
                                    borderRadius: '5px',
                                    border: '1px solid #fde68a',
                                    background: '#fffbeb',
                                    color: '#a55908',
                                    fontSize: '10.5px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                  }}
                                >
                                  Claim Client
                                </button>
                              )}
                            </div>
                          );
                        })()}
                      </td>

                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: '700',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            background: isWorking
                              ? '#fdf4ff'
                              : isReady
                              ? '#fffbeb'
                              : isCompleted
                              ? '#ecfdf5'
                              : '#f8fafc',
                            color: isWorking
                              ? '#831843'
                              : isReady
                              ? '#a55908'
                              : isCompleted
                              ? '#15803d'
                              : '#475569',
                            border: '1px solid #e2e8f0'
                          }}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                          {item.status === 'PENDING' && (
                            <button
                              onClick={() => handleStatusChange(item.id, 'READY')}
                              style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #fde68a', background: '#fffbeb', color: '#a55908', fontWeight: '700', fontSize: '11px', cursor: 'pointer' }}
                            >
                              Call Next
                            </button>
                          )}

                          {(item.status === 'PENDING' || item.status === 'READY') && (
                            <button
                              onClick={() => handleOpenStartDialog(item)}
                              style={{ padding: '5px 10px', borderRadius: '6px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: '700', fontSize: '11px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            >
                              <Play size={11} /> Start Timer
                            </button>
                          )}

                          {item.status === 'WORKING' && (
                            <button
                              onClick={() => handleStatusChange(item.id, 'COMPLETED')}
                              style={{ padding: '5px 10px', borderRadius: '6px', border: 'none', background: '#15803d', color: '#fff', fontWeight: '700', fontSize: '11px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            >
                              <CheckCircle2 size={11} /> Mark Done
                            </button>
                          )}

                          {item.status === 'COMPLETED' && (
                            <button
                              onClick={() => handleStatusChange(item.id, 'PENDING')}
                              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', color: '#64748b', fontSize: '10.5px', cursor: 'pointer' }}
                            >
                              Re-open
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── MODAL: WALK-IN CUSTOMER ENTRY (DIRECT FLOOR STAFF ENTRY) ── */}
      {walkinModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '24px 28px',
              width: '100%',
              maxWidth: '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: '800', margin: 0, color: '#831843' }}>
                  + Add Walk-In Customer Entry
                </h2>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  Floor staff enters customer details, assigns working slot, and generates token.
                </div>
              </div>
              <button onClick={() => setWalkinModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleWalkinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Customer Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sonal Verma"
                  value={walkinForm.customerName}
                  onChange={(e) => setWalkinForm({ ...walkinForm, customerName: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="10 digit mobile"
                    value={walkinForm.phone}
                    onChange={(e) => setWalkinForm({ ...walkinForm, phone: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Address / Area</label>
                  <input
                    type="text"
                    placeholder="e.g. Sigra / Lanka"
                    value={walkinForm.address}
                    onChange={(e) => setWalkinForm({ ...walkinForm, address: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              {/* Working Slot Selection */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                  Select Working Slot *
                </label>
                <select
                  value={walkinForm.slotId}
                  onChange={(e) => setWalkinForm({ ...walkinForm, slotId: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: '700' }}
                >
                  {slots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Service Selection from Admin Catalog */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                  Customer Work / Service Required *
                </label>
                <select
                  value={walkinForm.serviceName}
                  onChange={(e) => {
                    const sel = masterServices.find((s) => s.name === e.target.value);
                    setWalkinForm({
                      ...walkinForm,
                      serviceName: e.target.value,
                      serviceCategory: sel?.cat || 'Salon Service',
                      estimatedMinutes: sel?.defaultMins || 60
                    });
                  }}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: '700' }}
                >
                  {masterServices.map((srv, idx) => (
                    <option key={idx} value={srv.name}>
                      [{srv.cat}] {srv.name} (~{srv.defaultMins} mins)
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 145px), 1fr))', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Start Time Slot</label>
                  <input
                    type="text"
                    value={walkinForm.startTime}
                    onChange={(e) => setWalkinForm({ ...walkinForm, startTime: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Approx Mins</label>
                  <input
                    type="number"
                    value={walkinForm.estimatedMinutes}
                    onChange={(e) => setWalkinForm({ ...walkinForm, estimatedMinutes: Number(e.target.value) })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: '700' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Styling Station</label>
                  <input
                    type="text"
                    value={walkinForm.chairNumber}
                    onChange={(e) => setWalkinForm({ ...walkinForm, chairNumber: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Assigned Stylist / Specialist</label>
                  <select
                    value={walkinForm.assignedStaff}
                    onChange={(e) => setWalkinForm({ ...walkinForm, assignedStaff: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: '700' }}
                  >
                    <option value={staffProfile?.name || staffUser?.name || 'Self (Assign Me)'}>
                      {staffProfile?.name || staffUser?.name || 'Self'} (Current Specialist)
                    </option>
                    <option value="Pooja (Senior Stylist)">Pooja (Senior Stylist)</option>
                    <option value="Kavita (Nail Specialist)">Kavita (Nail Specialist)</option>
                    <option value="Rupal (Beautician)">Rupal (Beautician)</option>
                    <option value="Radhika Sharma (Bridal Artist)">Radhika Sharma (Bridal Artist)</option>
                    <option value="Self (Assign Later)">Self (Assign Later / Unassigned)</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Entry Channel</label>
                  <select
                    value={walkinForm.bookingSource}
                    onChange={(e) => setWalkinForm({ ...walkinForm, bookingSource: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: '700' }}
                  >
                    <option value="OFFLINE">🏢 Offline Walk-in (Desk Registration)</option>
                    <option value="ONLINE">🌐 Online Portal / WhatsApp Lead</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setWalkinModalOpen(false)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 22px', borderRadius: '8px', border: 'none', background: '#ec4899', color: '#fff', fontWeight: '800', cursor: 'pointer' }}
                >
                  Generate Token & Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: START SERVICE WITH TIMER & ESTIMATED DURATION ── */}
      {startModalItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '460px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#be185d' }}>
                  Start Service: {startModalItem.tokenNumber}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Client: {startModalItem.customerName}</div>
              </div>
              <button onClick={() => setStartModalItem(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmStartService} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ background: '#fdf2f8', padding: '12px', borderRadius: '10px', border: '1px solid #fbcfe8' }}>
                <div style={{ fontSize: '11px', color: '#be185d', fontWeight: '700' }}>SERVICE TO PERFORM</div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', marginTop: '2px' }}>
                  {startModalItem.serviceName}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Actual Start Time</label>
                  <input
                    type="text"
                    value={startForm.startTime}
                    onChange={(e) => setStartForm({ ...startForm, startTime: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Estimated Duration (Mins)</label>
                  <input
                    type="number"
                    value={startForm.estimatedMinutes}
                    onChange={(e) => setStartForm({ ...startForm, estimatedMinutes: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: '700' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Styling Station / Chair</label>
                  <input
                    type="text"
                    value={startForm.chairNumber}
                    onChange={(e) => setStartForm({ ...startForm, chairNumber: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: '700', display: 'block', marginBottom: '4px' }}>Assigned Specialist</label>
                  <input
                    type="text"
                    value={startForm.assignedStaff}
                    onChange={(e) => setStartForm({ ...startForm, assignedStaff: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setStartModalItem(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: '#ec4899', color: '#fff', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Play size={13} /> Start Live Timer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
