'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Scissors,
  Calendar,
  Users,
  ShoppingBag,
  GraduationCap,
  Wallet,
  LogOut,
  Plus,
  Trash2,
  Menu,
  X,
} from 'lucide-react';
import { staffService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { MobileBottomNav } from '@/components/shell/MobileBottomNav';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { ParlourStaffProductsPos, ParlourStaffStudentsPanel } from '@/components/staff/ParlourStaffPanels';

type ParlourTab = 'today' | 'appointments' | 'customers' | 'products' | 'students' | 'attendance';

export function ParlourStaffDashboardClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<ParlourTab>('today');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [overview, setOverview] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [posBills, setPosBills] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [earnings, setEarnings] = useState<any>(null);
  const [todayAtt, setTodayAtt] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [customerModalOpen, setCustomerModalOpen] = useState(false);

  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push('/staff/login');
      return;
    }
    loadAll();
  }, [ready, user, router]);

  async function loadAll() {
    try {
      const [ov, appts, custs, prods, stus, pls, pbs, earn, att] = await Promise.all([
        staffService.getOverview(),
        staffService.getAppointments(),
        staffService.getCustomers(),
        staffService.getProducts(),
        staffService.getStudents(),
        staffService.getParlourPlans(),
        staffService.getPosBills(),
        staffService.getEarnings(),
        staffService.getTodayAttendance(),
      ]);
      setOverview(ov.data);
      setAppointments(appts.data || []);
      setCustomers(custs.data || []);
      setProducts(prods.data || []);
      setStudents(stus.data || []);
      setPlans(Array.isArray(pls.data) ? pls.data : []);
      setPosBills(Array.isArray(pbs.data) ? pbs.data : []);
      setEarnings(earn.data);
      setTodayAtt(att.data);
    } catch {
      // handled cleanly on init
    }
  }

  async function handleClock() {
    if (todayAtt?.checkIn && !todayAtt?.checkOut) {
      await staffService.checkOut('Clocked out via parlour dashboard');
      setMsg('Checked out successfully. Work hours updated.');
    } else {
      await staffService.checkIn('Clocked in via parlour dashboard');
      setMsg('Checked in successfully! Duty timer started.');
    }
    loadAll();
  }

  async function handleApptAction(id: string, action: 'check-in' | 'start' | 'complete') {
    await staffService.transitionAppt(id, action);
    setMsg(`Appointment ${action} updated!`);
    loadAll();
  }

  const isCheckedIn = Boolean(todayAtt?.checkIn && !todayAtt?.checkOut);

  const navItems: Array<{ key: ParlourTab; label: string; icon: typeof Scissors }> = [
    { key: 'today', label: 'Salon Dashboard', icon: Scissors },
    { key: 'appointments', label: 'Appointments & Tokens', icon: Calendar },
    { key: 'customers', label: 'Salon Customers', icon: Users },
    { key: 'products', label: 'Products & POS', icon: ShoppingBag },
    { key: 'students', label: 'Academy Students', icon: GraduationCap },
    { key: 'attendance', label: 'Salary & Attendance', icon: Wallet },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', color: '#2e1039', display: 'flex' }}>
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', zIndex: 55 }}
        />
      )}

      {/* Luminous White + Kashi Wine Sidebar */}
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
                  Golden Beauty
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: 800, marginTop: '1px' }}>
                  Parlour Staff Desk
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

          <nav style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map((item) => {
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
          </nav>
        </div>

        <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1F2937' }}>{user?.name || 'Priya Sharma'}</div>
            <div style={{ fontSize: '10.5px', color: '#16A34A', fontWeight: 700 }}>{user?.designation || 'Senior Bridal Specialist'}</div>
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

      {/* Main Content */}
      <div className="portal-main-content staff-outlet-shell" style={{ flex: 1, minWidth: 0, background: '#F8FAFC' }}>
        <div
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #E5E7EB',
            padding: '0.75rem clamp(1rem, 2.5vw, 1.5rem)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 40,
          }}
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="show-on-tablet-down-inline"
            style={{ padding: '7px 10px', borderRadius: '9px', border: '1px solid #E5E7EB', background: '#ECFDF5', color: '#15803D', cursor: 'pointer' }}
          >
            <Menu size={18} />
          </button>
          <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#15803D' }}>
            Golden Beauty Parlour Studio • Active Floor Queue
          </span>
          <span style={{ fontSize: '11px', fontWeight: 800, color: isCheckedIn ? '#15803d' : '#16A34A' }}>
            {isCheckedIn ? '● On Floor' : '○ Off Duty'}
          </span>
        </div>

        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: 'clamp(1rem, 2.5vw, 1.5rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Luminous Welcome Header */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #E5E7EB',
              borderRadius: '16px',
              padding: 'clamp(1rem, 2.2vw, 1.4rem) clamp(1rem, 2.2vw, 1.5rem)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              boxShadow: '0 4px 16px rgba(46, 7, 82, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: '#ECFDF5',
                  border: '1px solid #E5E7EB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#15803D',
                }}
              >
                <Scissors size={20} />
              </div>
              <div>
                <h1 style={{ fontSize: 'clamp(1.15rem, 2.2vw, 1.45rem)', fontWeight: 900, margin: 0, color: '#1F2937' }}>
                  Golden Beauty Parlour Desk
                </h1>
                <p style={{ margin: '3px 0 0', color: '#6B7280', fontSize: '13px' }}>
                  <strong style={{ color: '#15803D' }}>{user?.name || 'Priya Sharma'}</strong> • Manage Bookings, Clients, Products &amp; Students
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClock}
              style={{
                background: isCheckedIn
                  ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
                  : 'linear-gradient(135deg, #16a34a 0%, #059669 100%)',
                color: '#fff',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {isCheckedIn ? '🛑 Clock Out' : '⏱️ Clock In'}
            </button>
          </div>

          {msg && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontSize: '12.5px', fontWeight: 700 }}>
              {msg}
            </div>
          )}

          {/* 4 KPI Cards */}
          <div className="admin-kpi-grid">
            {[
              { label: "Today's Bookings", val: overview?.todayAppointmentsCount ?? appointments.length, bg: '#fdf2f8', fg: '#831843', icon: '✂️' },
              { label: 'Salon Customers', val: customers.length, bg: '#fffbeb', fg: '#a55908', icon: '👩' },
              { label: 'Stock Products', val: products.length, bg: '#f0f9ff', fg: '#0284c7', icon: '🛍️' },
              { label: 'Academy Students', val: students.length, bg: '#ecfdf5', fg: '#15803d', icon: '🎓' },
            ].map((k) => (
              <div
                key={k.label}
                style={{
                  background: '#ffffff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  boxShadow: '0 2px 10px rgba(58, 3, 78, 0.03)',
                }}
              >
                <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: k.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
                  {k.icon}
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>{k.label}</div>
                  <div style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', fontWeight: 900, color: k.fg }}>{k.val}</div>
                </div>
              </div>
            ))}
          </div>

          {(tab === 'today' || tab === 'appointments') && (
            <ModernDataList
              title="Live Salon Floor Queue"
              subtitle="Check-in, start service or complete client tokens"
              rows={appointments}
              getRowId={(ap) => ap.id}
              searchKeys={(ap) => `${ap.tokenDisplay || ''} ${ap.appointmentNumber || ''} ${ap.customer?.name || ''} ${ap.customer?.phone || ''}`}
              columns={[
                {
                  key: 'token',
                  label: 'Token & Client',
                  render: (ap) => (
                    <div>
                      <span className="mono-num rounded-md bg-[#15803D] px-2 py-0.5 text-[11px] font-extrabold text-white">
                        {ap.tokenDisplay || ap.appointmentNumber}
                      </span>
                      <p className="mt-1 font-bold text-[#1F2937]">{ap.customer?.name || 'Guest'}</p>
                    </div>
                  ),
                },
                {
                  key: 'slot',
                  label: 'Slot & Status',
                  render: (ap) => (
                    <div>
                      <p className="text-[#1F2937] font-semibold">{ap.date} • {ap.scheduledStartTime}</p>
                      <span className="text-[11px] font-bold uppercase text-[#14532D]">{ap.status}</span>
                    </div>
                  ),
                },
                {
                  key: 'actions',
                  label: 'Floor Actions',
                  align: 'right',
                  render: (ap) => (
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <button type="button" onClick={() => handleApptAction(ap.id, 'check-in')} className="rounded-lg border-0 bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-900 cursor-pointer">Check-In</button>
                      <button type="button" onClick={() => handleApptAction(ap.id, 'start')} className="rounded-lg border-0 bg-sky-100 px-2.5 py-1 text-[11px] font-extrabold text-sky-900 cursor-pointer">Start</button>
                      <button type="button" onClick={() => handleApptAction(ap.id, 'complete')} className="rounded-lg border-0 bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold text-white cursor-pointer">Complete</button>
                    </div>
                  ),
                },
              ]}
            />
          )}

          {tab === 'customers' && (
            <>
              <ModernDataList
                title="Salon Clients Directory"
                subtitle="Search clients by name or phone number"
                rows={customers}
                getRowId={(c) => c.id}
                searchKeys={(c) => `${c.name} ${c.phone} ${c.email || ''}`}
                headerRight={
                  <button type="button" onClick={() => setCustomerModalOpen(true)} className="kashi-btn-primary inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs cursor-pointer">
                    <Plus size={14} /> Quick Add Client
                  </button>
                }
                columns={[
                  { key: 'name', label: 'Client', sortValue: (c) => c.name, render: (c) => <span className="font-bold text-[#1F2937]">{c.name}</span> },
                  { key: 'phone', label: 'Phone', render: (c) => <span className="mono-num text-[#6B7280]">{c.phone}</span> },
                  { key: 'visits', label: 'Visits', align: 'right', sortValue: (c) => Number(c.totalVisits || 0), render: (c) => <span className="mono-num font-extrabold text-[#15803D]">{c.totalVisits || 0}</span> },
                ]}
              />
              <ModernModal open={customerModalOpen} onClose={() => setCustomerModalOpen(false)} title="Quick Add Salon Client">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await staffService.createCustomer(newCustomer);
                    setNewCustomer({ name: '', phone: '', email: '' });
                    setCustomerModalOpen(false);
                    setMsg('Client saved!');
                    loadAll();
                  }}
                  className="space-y-3"
                >
                  <input required placeholder="Client Name" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                  <input required placeholder="Phone Number" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                  <input type="email" placeholder="Email (Optional)" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                  <button type="submit" className="kashi-btn-primary w-full border-0 py-2.5 text-xs cursor-pointer">Save Client</button>
                </form>
              </ModernModal>
            </>
          )}

          {tab === 'products' && (
            <ParlourStaffProductsPos
              products={products}
              customers={customers}
              posBills={posBills}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'students' && (
            <ParlourStaffStudentsPanel
              students={students}
              plans={plans}
              products={products}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'attendance' && (
            <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '18px' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 900 }}>
                Salary &amp; Payslips (Base: ₹{Number(earnings?.baseSalary || 38000).toLocaleString('en-IN')})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                {(earnings?.payslips || []).map((ps: any) => (
                  <div key={ps.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', border: '1px solid #E5E7EB' }}>
                    <strong>{ps.month} {ps.year}</strong>
                    <strong style={{ color: '#15803d' }}>₹{Number(ps.netAmount).toLocaleString('en-IN')}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <MobileBottomNav
        items={[
          { id: 'today', label: 'Desk', icon: Scissors, active: tab === 'today', onClick: () => setTab('today') },
          {
            id: 'appointments',
            label: 'Queue',
            icon: Calendar,
            active: tab === 'appointments',
            onClick: () => setTab('appointments'),
            badge: appointments.length || undefined,
          },
          { id: 'customers', label: 'Clients', icon: Users, active: tab === 'customers', onClick: () => setTab('customers') },
          { id: 'products', label: 'Products', icon: ShoppingBag, active: tab === 'products', onClick: () => setTab('products') },
          { id: 'more', label: 'More', icon: Menu, active: drawerOpen || tab === 'students' || tab === 'attendance', onClick: () => setDrawerOpen(true) },
        ]}
      />
    </div>
  );
}
