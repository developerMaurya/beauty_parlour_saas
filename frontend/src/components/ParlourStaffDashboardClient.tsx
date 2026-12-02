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
  const [students, setStudents] = useState<any[]>([]);
  const [earnings, setEarnings] = useState<any>(null);
  const [todayAtt, setTodayAtt] = useState<any>(null);
  const [msg, setMsg] = useState('');

  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [newProduct, setNewProduct] = useState({ name: '', brand: '', sellingPrice: '', stockQuantity: '10' });
  const [newStudent, setNewStudent] = useState({ name: '', phone: '', course: 'Royal Bridal Pro Certification' });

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
      const [ov, appts, custs, prods, stus, earn, att] = await Promise.all([
        staffService.getOverview(),
        staffService.getAppointments(),
        staffService.getCustomers(),
        staffService.getProducts(),
        staffService.getStudents(),
        staffService.getEarnings(),
        staffService.getTodayAttendance(),
      ]);
      setOverview(ov.data);
      setAppointments(appts.data || []);
      setCustomers(custs.data || []);
      setProducts(prods.data || []);
      setStudents(stus.data || []);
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
    <div style={{ minHeight: '100vh', background: '#fffdfa', color: '#2e1039', display: 'flex' }}>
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
          borderRight: '1px solid #f1e4f3',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '1rem',
        }}
      >
        <div>
          <div
            style={{
              background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #c9820f 100%)',
              borderRadius: '14px',
              padding: '14px',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 6px 18px rgba(131, 24, 67, 0.22)',
            }}
          >
            <div>
              <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.6px', color: '#fde68a', textTransform: 'uppercase' }}>
                💄 Golden Beauty
              </div>
              <div style={{ fontSize: '14px', fontWeight: 900, marginTop: '2px' }}>
                Parlour Staff Desk
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="show-on-tablet-down-inline"
              style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '8px', padding: '5px', color: '#fff', cursor: 'pointer' }}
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
                    border: active ? '1px solid #f0abfc' : '1px solid transparent',
                    background: active ? 'linear-gradient(90deg, rgba(58, 3, 78, 0.1), rgba(131, 24, 67, 0.1))' : 'transparent',
                    color: active ? '#3a034e' : '#6b5b76',
                    fontSize: '12.5px',
                    fontWeight: active ? 800 : 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <Icon size={16} color={active ? '#831843' : '#6b5b76'} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ borderTop: '1px solid #f1e4f3', paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1f0728' }}>{user?.name || 'Priya Sharma'}</div>
            <div style={{ fontSize: '10.5px', color: '#831843', fontWeight: 700 }}>{user?.designation || 'Senior Bridal Specialist'}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/staff/login');
            }}
            style={{ background: '#fdf2f8', border: '1px solid #f1e4f3', borderRadius: '8px', padding: '7px', color: '#be185d', cursor: 'pointer' }}
            title="Logout"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="portal-main-content staff-outlet-shell" style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #f1e4f3',
            padding: '0.75rem clamp(1rem, 2.5vw, 1.5rem)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="show-on-tablet-down-inline"
            style={{ padding: '7px 10px', borderRadius: '9px', border: '1px solid #f1e4f3', background: '#fdf4ff', color: '#3a034e', cursor: 'pointer' }}
          >
            <Menu size={18} />
          </button>
          <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#3a034e' }}>
            Golden Beauty Parlour Studio • Active Floor Queue
          </span>
          <span style={{ fontSize: '11px', fontWeight: 800, color: isCheckedIn ? '#15803d' : '#a55908' }}>
            {isCheckedIn ? '● On Floor' : '○ Off Duty'}
          </span>
        </div>

        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: 'clamp(1rem, 2.5vw, 1.5rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Luminous Welcome Header */}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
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
                }}
              >
                💄
              </div>
              <div>
                <h1 style={{ fontSize: 'clamp(1.15rem, 2.2vw, 1.45rem)', fontWeight: 900, margin: 0, color: '#1f0728' }}>
                  Golden Beauty Parlour Desk
                </h1>
                <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '13px' }}>
                  <strong style={{ color: '#3a034e' }}>{user?.name || 'Priya Sharma'}</strong> • Manage Bookings, Clients, Products &amp; Students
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
                  border: '1px solid #f1e4f3',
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
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 900, color: '#1f0728' }}>
                Live Salon Floor Queue ({appointments.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {appointments.map((ap) => (
                  <div
                    key={ap.id}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      border: '1px solid #f1e4f3',
                      background: '#fffdfa',
                    }}
                  >
                    <div>
                      <span style={{ padding: '2px 8px', borderRadius: '6px', background: '#fdf4ff', color: '#831843', fontSize: '11px', fontWeight: 800 }}>
                        {ap.tokenDisplay || ap.appointmentNumber}
                      </span>
                      <strong style={{ marginLeft: '8px', fontSize: '13.5px', color: '#1f0728' }}>{ap.customer?.name || 'Guest'}</strong>
                      <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px' }}>
                        {ap.date} • {ap.scheduledStartTime} • Status: <strong>{ap.status}</strong>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button type="button" onClick={() => handleApptAction(ap.id, 'check-in')} style={{ padding: '6px 10px', borderRadius: '8px', border: 'none', background: '#fef3c7', color: '#92400e', fontWeight: 800, fontSize: '11.5px', cursor: 'pointer' }}>Check-In</button>
                      <button type="button" onClick={() => handleApptAction(ap.id, 'start')} style={{ padding: '6px 10px', borderRadius: '8px', border: 'none', background: '#e0f2fe', color: '#075985', fontWeight: 800, fontSize: '11.5px', cursor: 'pointer' }}>Start</button>
                      <button type="button" onClick={() => handleApptAction(ap.id, 'complete')} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: '11.5px', cursor: 'pointer' }}>Complete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'customers' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await staffService.createCustomer(newCustomer);
                  setNewCustomer({ name: '', phone: '', email: '' });
                  setMsg('Client saved!');
                  loadAll();
                }}
                style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' }}
              >
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Plus size={15} color="#831843" /> Quick Add Salon Client
                </h3>
                <input required placeholder="Client Name" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} style={{ padding: '9px 11px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input required placeholder="Phone Number" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} style={{ padding: '9px 11px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>Add Client</button>
              </form>
              <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '14.5px', fontWeight: 900 }}>Salon Clients ({customers.length})</h3>
                {customers.map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                    <strong>{c.name} ({c.phone})</strong>
                    <span style={{ color: '#831843', fontWeight: 800 }}>Visits: {c.totalVisits || 0}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await staffService.createProduct({ ...newProduct, sellingPrice: Number(newProduct.sellingPrice), stockQuantity: Number(newProduct.stockQuantity) });
                  setNewProduct({ name: '', brand: '', sellingPrice: '', stockQuantity: '10' });
                  setMsg('Product added!');
                  loadAll();
                }}
                style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' }}
              >
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900 }}>Add Beauty Product</h3>
                <input required placeholder="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input placeholder="Brand" value={newProduct.brand} onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input required type="number" placeholder="Price ₹" value={newProduct.sellingPrice} onChange={(e) => setNewProduct({ ...newProduct, sellingPrice: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>Save Product</button>
              </form>
              <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '14.5px', fontWeight: 900 }}>Salon Inventory ({products.length})</h3>
                {products.map((p) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                    <div>
                      <strong>{p.name}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Stock: {p.stockQuantity} • {p.brand || 'Pro'}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <strong style={{ color: '#831843' }}>₹{Number(p.sellingPrice)}</strong>
                      <button type="button" onClick={async () => { await staffService.deleteProduct(p.id); loadAll(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={15} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'students' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await staffService.createStudent(newStudent);
                  setNewStudent({ name: '', phone: '', course: 'Royal Bridal Pro Certification' });
                  setMsg('Academy student enrolled!');
                  loadAll();
                }}
                style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' }}
              >
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900 }}>Enroll Parlour Student</h3>
                <input required placeholder="Student Name" value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input required placeholder="Phone" value={newStudent.phone} onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input required placeholder="Course" value={newStudent.course} onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>Enroll Student</button>
              </form>
              <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '14.5px', fontWeight: 900 }}>Parlour Academy Students ({students.length})</h3>
                {students.map((st) => (
                  <div key={st.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                    <div>
                      <strong>{st.name}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{st.course} • {st.phone}</div>
                    </div>
                    <button type="button" onClick={async () => { await staffService.deleteStudent(st.id); loadAll(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'attendance' && (
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 900 }}>
                Salary &amp; Payslips (Base: ₹{Number(earnings?.baseSalary || 38000).toLocaleString('en-IN')})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                {(earnings?.payslips || []).map((ps: any) => (
                  <div key={ps.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                    <strong>{ps.month} {ps.year}</strong>
                    <strong style={{ color: '#15803d' }}>₹{Number(ps.netAmount).toLocaleString('en-IN')}</strong>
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
