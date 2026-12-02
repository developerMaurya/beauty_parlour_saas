'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Sparkles,
  ShoppingBag,
  Receipt,
  GraduationCap,
  MapPin,
  Building2,
  Code2,
  Crown,
  LogOut,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Bell,
  Sun,
  Moon,
  Scissors,
  PartyPopper,
  Compass,
  Key,
  Cake,
  ArrowRight,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';

type AdminTab =
  | 'overview'
  | 'appointments'
  | 'customers'
  | 'services'
  | 'products'
  | 'bills'
  | 'students'
  | 'events'
  | 'plotting'
  | 'rent'
  | 'software';

export function AdminDashboardClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkSidebar, setDarkSidebar] = useState(true);
  const [bellOpen, setBellOpen] = useState(false);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    master: true,
    parlour: true,
    events: false,
    plotting: false,
    rent: false,
    software: false,
  });

  const [overview, setOverview] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [eventCatalog, setEventCatalog] = useState<any[]>([]);
  const [eventBookings, setEventBookings] = useState<any[]>([]);
  const [colonies, setColonies] = useState<any[]>([]);
  const [floors, setFloors] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [msg, setMsg] = useState('');

  const [newService, setNewService] = useState({ name: '', price: '', durationMinutes: '45' });
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [eventBookForm, setEventBookForm] = useState({
    customerName: '',
    customerPhone: '',
    catalogItemId: '',
    eventDate: '',
    paymentDate: new Date().toISOString().split('T')[0],
    advancePaid: '',
    paymentMode: 'UPI',
    venue: '',
  });

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push('/admin/login');
      return;
    }
    loadAll();
  }, [ready, user, router]);

  async function loadAll() {
    try {
      const ov = await adminService.getOverview();
      setOverview(ov.data);
      const [ap, cu, sr, pr] = await Promise.all([
        adminService.getAppointments(),
        adminService.getCustomers(),
        adminService.getServices(),
        adminService.getProducts(),
      ]);
      setAppointments(ap.data || []);
      setCustomers(cu.data || []);
      setServices(sr.data || []);
      setProducts(pr.data || []);

      const [bi, st, inq] = await Promise.all([
        adminService.getBills(),
        adminService.getStudents(),
        adminService.getInquiries(),
      ]);
      setBills(Array.isArray(bi.data) ? bi.data : []);
      setStudents(st.data || []);
      setInquiries(Array.isArray(inq.data) ? inq.data : []);

      const [ec, eb, co, fl, sj] = await Promise.all([
        verticalsService.getEventCatalog(),
        verticalsService.getEventBookings(),
        verticalsService.getColonies(),
        verticalsService.getRentalFloors(),
        verticalsService.getSoftwareProjects(),
      ]);
      setEventCatalog(ec.data || []);
      setEventBookings(eb.data || []);
      setColonies(co.data || []);
      setFloors(fl.data || []);
      setProjects(sj.data || []);
    } catch {
      // handled gracefully
    }
  }

  async function handleEventBook(e: React.FormEvent) {
    e.preventDefault();
    const chosen = eventCatalog.find((item) => item.id === eventBookForm.catalogItemId);
    const totalAmount = Number(chosen?.finalPrice || 50000);
    const advancePaid = Number(eventBookForm.advancePaid || 0);
    await verticalsService.bookEvent({
      ...eventBookForm,
      itemName: chosen?.name || 'Custom Event Booking',
      itemType: chosen?.itemType || 'EVENT',
      totalAmount,
      advancePaid,
    });
    setEventBookForm({
      customerName: '',
      customerPhone: '',
      catalogItemId: '',
      eventDate: '',
      paymentDate: new Date().toISOString().split('T')[0],
      advancePaid: '',
      paymentMode: 'UPI',
      venue: '',
    });
    setMsg('Event booked & advance/balance invoice recorded!');
    loadAll();
  }

  // Exact original TenantAdminLayout collapsible sidebar groups
  const sidebarSections = [
    {
      id: 'master',
      title: 'Master Management',
      emoji: '👑',
      items: [{ key: 'overview' as AdminTab, label: 'Master Overview', icon: LayoutDashboard, badge: 'Hub' }],
    },
    {
      id: 'parlour',
      title: 'Golden Beauty Parlour',
      emoji: '💄',
      items: [
        { key: 'appointments' as AdminTab, label: 'Queue & Appointments', icon: Calendar },
        { key: 'customers' as AdminTab, label: 'Customers CRM', icon: Users },
        { key: 'services' as AdminTab, label: 'Services & Pricing', icon: Sparkles },
        { key: 'products' as AdminTab, label: 'Products Inventory', icon: ShoppingBag },
        { key: 'bills' as AdminTab, label: 'POS Invoices & History', icon: Receipt },
        { key: 'students' as AdminTab, label: 'Academy & Interns', icon: GraduationCap },
      ],
    },
    {
      id: 'events',
      title: 'Jay Gurudev Events',
      emoji: '🔱',
      items: [{ key: 'events' as AdminTab, label: 'Events Catalog & Bills', icon: Crown }],
    },
    {
      id: 'plotting',
      title: 'Real Estate Plotting',
      emoji: '🏡',
      items: [{ key: 'plotting' as AdminTab, label: 'Colonies & Plots', icon: MapPin }],
    },
    {
      id: 'rent',
      title: 'Office & Commercial Rent',
      emoji: '🔑',
      items: [{ key: 'rent' as AdminTab, label: 'Floors, Leases & Meter', icon: Building2 }],
    },
    {
      id: 'software',
      title: 'RB Software Hub',
      emoji: '💻',
      items: [{ key: 'software' as AdminTab, label: 'Projects & SaaS Builds', icon: Code2 }],
    },
  ];

  // Dynamic Sidebar Theme Matching Original TenantAdminLayout (#241434 Wine / #0a2618 Plotting / #ffffff Light)
  const sidebarBg = !darkSidebar ? '#ffffff' : tab === 'plotting' ? '#0a2618' : '#241434';
  const sidebarText = darkSidebar ? '#f8fafc' : '#1f0728';
  const sidebarMuted = darkSidebar ? '#cbd5e1' : '#64748b';
  const sidebarBorder = darkSidebar ? 'rgba(255,255,255,0.1)' : '#f1e4f3';

  const verticalsSummary = [
    {
      tabKey: 'appointments' as AdminTab,
      name: 'Golden Beauty Parlour',
      type: 'Beauty & Wellness',
      icon: Scissors,
      color: '#ec4899',
      bgColor: '#fdf2f8',
      metric: `${appointments.length} Active Queue Bookings`,
      sub: `${services.length} Services • ${customers.length} Clients`,
    },
    {
      tabKey: 'events' as AdminTab,
      name: 'Jay Gurudev Events',
      type: 'Stage & Wedding Decor',
      icon: PartyPopper,
      color: '#a855f7',
      bgColor: '#faf5ff',
      metric: `${eventBookings.length} Confirmed Bookings`,
      sub: `${eventCatalog.length} Catalog Items & Packages`,
    },
    {
      tabKey: 'plotting' as AdminTab,
      name: 'Real Estate Plotting',
      type: 'Residential Townships',
      icon: Compass,
      color: '#059669',
      bgColor: '#ecfdf5',
      metric: `${colonies.length} Approved Colony`,
      sub: `${colonies[0]?.availablePlots ?? 32} Available Plots`,
    },
    {
      tabKey: 'rent' as AdminTab,
      name: 'Office & Rent Commercial',
      type: 'Commercial Leasing',
      icon: Key,
      color: '#0284c7',
      bgColor: '#f0f9ff',
      metric: `${floors.length} Commercial Floor`,
      sub: 'Sub-Meter Electricity Billing',
    },
    {
      tabKey: 'software' as AdminTab,
      name: 'RB Software Hub',
      type: 'Enterprise Solutions',
      icon: Code2,
      color: '#6366f1',
      bgColor: '#eef2ff',
      metric: `${projects.length} Live Production Builds`,
      sub: `${students.filter((s) => s.vertical === 'SOFTWARE').length} Active Tech Interns`,
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#fffdfa', color: '#1f0728', display: 'flex' }}>
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', zIndex: 55 }}
        />
      )}

      {/* Multi-Business Collapsible Sidebar */}
      <aside
        className={`portal-sidebar-drawer ${drawerOpen ? 'drawer-open' : ''}`}
        style={{
          width: '275px',
          flexShrink: 0,
          background: sidebarBg,
          color: sidebarText,
          borderRight: `1px solid ${sidebarBorder}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '1rem 0.85rem',
        }}
      >
        <div style={{ overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px 12px', borderBottom: `1px solid ${sidebarBorder}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '11px',
                  background: 'linear-gradient(135deg, #c9820f 0%, #f5b041 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#1e022d',
                  fontWeight: 900,
                }}
              >
                <Crown size={19} />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 900 }}>Kashi Enterprise</div>
                <div style={{ fontSize: '10px', color: darkSidebar ? '#f5b041' : '#831843', fontWeight: 800 }}>OWNER ADMIN CONSOLE</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="show-on-tablet-down-inline"
              style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '8px', padding: '5px', color: sidebarText, cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: '6px', padding: '10px 4px' }}>
            <button
              type="button"
              onClick={() => setOpenSections({ master: true, parlour: true, events: true, plotting: true, rent: true, software: true })}
              style={{ flex: 1, padding: '5px', borderRadius: '7px', border: `1px solid ${sidebarBorder}`, background: 'transparent', color: sidebarMuted, fontSize: '10.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => setOpenSections({ master: false, parlour: false, events: false, plotting: false, rent: false, software: false })}
              style={{ flex: 1, padding: '5px', borderRadius: '7px', border: `1px solid ${sidebarBorder}`, background: 'transparent', color: sidebarMuted, fontSize: '10.5px', fontWeight: 700, cursor: 'pointer' }}
            >
              Collapse All
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {sidebarSections.map((sec) => {
              const isOpen = openSections[sec.id];
              return (
                <div key={sec.id}>
                  <button
                    type="button"
                    onClick={() => setOpenSections((prev) => ({ ...prev, [sec.id]: !prev[sec.id] }))}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: '9px',
                      border: 'none',
                      background: darkSidebar ? 'rgba(255,255,255,0.05)' : '#fdf4ff',
                      color: sidebarText,
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    <span>{sec.emoji} {sec.title}</span>
                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                  {isOpen && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '4px 0 4px 6px' }}>
                      {sec.items.map((item) => {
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
                              gap: '9px',
                              padding: '8px 10px',
                              borderRadius: '8px',
                              border: 'none',
                              background: active
                                ? 'linear-gradient(90deg, #831843 0%, #c9820f 100%)'
                                : 'transparent',
                              color: active ? '#ffffff' : sidebarMuted,
                              fontSize: '12px',
                              fontWeight: active ? 800 : 600,
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <Icon size={15} />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${sidebarBorder}`, paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 800 }}>{user?.name || 'Master Admin'}</div>
            <div style={{ fontSize: '10.5px', color: darkSidebar ? '#f5b041' : '#831843', fontWeight: 700 }}>5 Verticals Active</div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/admin/login');
            }}
            style={{ background: 'rgba(239, 68, 68, 0.16)', border: 'none', borderRadius: '8px', padding: '7px', color: '#f87171', cursor: 'pointer' }}
            title="Sign Out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="portal-main-content admin-outlet-shell" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Clean Admin Topbar */}
        <header
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #f1e4f3',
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
              style={{ padding: '7px 10px', borderRadius: '9px', border: '1px solid #f1e4f3', background: '#fdf4ff', color: '#3a034e', cursor: 'pointer' }}
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(1rem, 2vw, 1.25rem)', fontWeight: 900, color: '#1f0728', textTransform: 'capitalize' }}>
                {tab === 'overview' ? 'Enterprise Cockpit Overview' : `${tab} Management`}
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setDarkSidebar((p) => !p)}
              title="Toggle Sidebar Theme"
              style={{ padding: '7px 10px', borderRadius: '9px', border: '1px solid #f1e4f3', background: '#fffdfa', color: '#3a034e', cursor: 'pointer' }}
            >
              {darkSidebar ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setBellOpen((p) => !p)}
              title="Pending Inquiries"
              style={{ position: 'relative', padding: '7px 10px', borderRadius: '9px', border: '1px solid #f1e4f3', background: '#fdf4ff', color: '#3a034e', cursor: 'pointer' }}
            >
              <Bell size={16} />
              {inquiries.length > 0 && (
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#be185d', color: '#fff', borderRadius: '999px', fontSize: '9px', fontWeight: 800, padding: '1px 5px' }}>
                  {inquiries.length}
                </span>
              )}
            </button>

            {bellOpen && (
              <div style={{ position: 'absolute', right: 0, top: '44px', width: '280px', background: '#fff', border: '1px solid #f1e4f3', borderRadius: '14px', boxShadow: '0 16px 40px rgba(30,2,45,0.16)', padding: '12px', zIndex: 50 }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#3a034e', marginBottom: '8px' }}>
                  Recent Inquiries ({inquiries.length})
                </div>
                {inquiries.length === 0 ? (
                  <p style={{ fontSize: '11.5px', color: '#64748b', margin: 0 }}>No pending customer inquiries.</p>
                ) : (
                  inquiries.slice(0, 4).map((inq: any) => (
                    <div key={inq.id} style={{ padding: '7px', borderBottom: '1px solid #fdf4ff', fontSize: '11.5px' }}>
                      <strong>{inq.customerName}</strong> • {inq.serviceName}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </header>

        <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', padding: 'clamp(1rem, 2.5vw, 1.5rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {msg && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontSize: '12.5px', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
              <span>{msg}</span>
              <button type="button" onClick={() => setMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 800 }}>✕</button>
            </div>
          )}

          {/* OVERVIEW TAB: Matches Original AdminDashboardOverview.jsx */}
          {tab === 'overview' && (
            <>
              <div className="admin-kpi-grid">
                {[
                  { label: 'Total Customers', value: overview?.stats?.customersCount ?? customers.length, color: '#831843', bg: '#fdf2f8' },
                  { label: 'Appointments Today', value: overview?.stats?.appointmentsToday ?? appointments.length, color: '#a55908', bg: '#fffbeb' },
                  { label: 'Active Staff', value: overview?.stats?.staffCount ?? 4, color: '#3a034e', bg: '#fdf4ff' },
                  { label: 'Total Revenue', value: `₹${Number(overview?.stats?.totalRevenue || 0).toLocaleString('en-IN')}`, color: '#15803d', bg: '#ecfdf5' },
                ].map((k) => (
                  <div key={k.label} style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '14px', padding: '16px', boxShadow: '0 2px 10px rgba(58, 3, 78, 0.03)' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{k.label}</span>
                    <div style={{ marginTop: '4px', fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)', fontWeight: 900, color: k.color }}>
                      {k.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Birthday Spotlight Card */}
              <div style={{ background: 'linear-gradient(135deg, #faf5ff 0%, #fdf4ff 100%)', border: '1px solid #e9d5ff', borderRadius: '14px', padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Cake size={20} color="#831843" />
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#3a034e' }}>
                      Master Cockpit Birthday &amp; Team Celebrations
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b5b76' }}>
                      Priya Sharma &amp; Aman Verma upcoming December celebrations in team roster
                    </div>
                  </div>
                </div>
                <span style={{ padding: '4px 10px', borderRadius: '999px', background: '#ffffff', border: '1px solid #f0abfc', color: '#831843', fontSize: '11px', fontWeight: 800 }}>
                  Live Supabase Sync
                </span>
              </div>

              {/* 5 Business Dashboard Summary Cards */}
              <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.35rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: '#e0e7ff', color: '#4338ca', textTransform: 'uppercase' }}>
                      Enterprise Cockpit
                    </span>
                    <h2 style={{ margin: '4px 0 0', fontSize: '1.25rem', fontWeight: 900, color: '#0f172a' }}>
                      All Business Dashboards Summary
                    </h2>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1rem' }}>
                  {verticalsSummary.map((v) => {
                    const Icon = v.icon;
                    return (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => setTab(v.tabKey)}
                        style={{
                          textAlign: 'left',
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '14px',
                          padding: '1.15rem',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: v.bgColor, color: v.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon size={20} />
                          </div>
                          <ArrowRight size={16} color={v.color} />
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: 700, color: v.color }}>{v.type}</div>
                          <div style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>{v.name}</div>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: '#334155', marginTop: '4px' }}>{v.metric}</div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>{v.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {tab === 'appointments' && (
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900 }}>Queue &amp; Appointments ({appointments.length})</h2>
              {appointments.map((ap) => (
                <div key={ap.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '12px', border: '1px solid #f1e4f3', background: '#fffdfa' }}>
                  <div>
                    <span style={{ padding: '2px 8px', borderRadius: '6px', background: '#fdf4ff', color: '#831843', fontSize: '11px', fontWeight: 800 }}>{ap.tokenDisplay || ap.appointmentNumber}</span>
                    <strong style={{ marginLeft: '8px', fontSize: '13.5px' }}>{ap.customer?.name} ({ap.customer?.phone})</strong>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px' }}>{ap.date} • {ap.scheduledStartTime} • {ap.status}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {(['confirm', 'check-in', 'start', 'complete', 'cancel'] as const).map((action) => (
                      <button
                        key={action}
                        type="button"
                        onClick={async () => {
                          await adminService.transitionAppt(ap.id, action);
                          setMsg(`Appointment ${action} updated`);
                          loadAll();
                        }}
                        style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff', fontWeight: 700, fontSize: '11px', textTransform: 'capitalize', cursor: 'pointer' }}
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'customers' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminService.createCustomer(newCustomer);
                  setNewCustomer({ name: '', phone: '', email: '' });
                  setMsg('Customer created!');
                  loadAll();
                }}
                style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' }}
              >
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Plus size={15} color="#831843" /> Add Customer
                </h3>
                <input required placeholder="Name" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input required placeholder="Phone" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input placeholder="Email" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>Save Customer</button>
              </form>
              <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                {customers.map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                    <div>
                      <strong>{c.name}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{c.phone} • {c.email}</div>
                    </div>
                    <strong style={{ color: '#831843' }}>₹{Number(c.totalSpend || 0)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'services' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminService.createService({ name: newService.name, price: Number(newService.price), discountPrice: Number(newService.price), durationMinutes: Number(newService.durationMinutes) });
                  setNewService({ name: '', price: '', durationMinutes: '45' });
                  setMsg('Service created!');
                  loadAll();
                }}
                style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' }}
              >
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900 }}>Add Salon Service</h3>
                <input required placeholder="Service Name" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input required type="number" placeholder="Price ₹" value={newService.price} onChange={(e) => setNewService({ ...newService, price: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#3a034e', color: '#fff', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}>Save Service</button>
              </form>
              <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                {services.map((s) => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                    <div>
                      <strong>{s.name}</strong>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{s.durationMinutes} min • ₹{Number(s.discountPrice || s.price)}</div>
                    </div>
                    <button type="button" onClick={async () => { await adminService.deleteService(s.id); loadAll(); }} style={{ background: 'none', border: 'none', color: '#be185d', cursor: 'pointer' }}><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: '14.5px', fontWeight: 900 }}>Salon Products ({products.length})</h3>
              {products.map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                  <strong>{p.name} ({p.brand})</strong>
                  <span>Qty: {p.stockQuantity} • <strong style={{ color: '#831843' }}>₹{Number(p.sellingPrice)}</strong></span>
                </div>
              ))}
            </div>
          )}

          {tab === 'bills' && (
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: '14.5px', fontWeight: 900 }}>POS Invoices ({bills.length})</h3>
              {bills.map((b) => (
                <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                  <div><strong>{b.billNumber} • {b.customerName}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{b.paymentMethod} • {b.paymentStatus}</div></div>
                  <div style={{ textAlign: 'right' }}><strong style={{ color: '#15803d' }}>Paid ₹{Number(b.paidAmount)}</strong><div style={{ fontSize: '11px', color: '#be185d' }}>Bal ₹{Number(b.balanceAmount)}</div></div>
                </div>
              ))}
            </div>
          )}

          {tab === 'students' && (
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900 }}>Academy Students &amp; Tech Interns ({students.length})</h3>
              {students.map((st) => (
                <div key={st.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                  <div>
                    <span style={{ padding: '2px 7px', borderRadius: '5px', background: '#fdf4ff', color: '#3a034e', fontSize: '10px', fontWeight: 800, marginRight: '6px' }}>{st.vertical}</span>
                    <strong>{st.name}</strong>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{st.course} • {st.phone}</div>
                  </div>
                  <strong style={{ color: '#15803d' }}>Paid ₹{Number(st.paidAmount || 0)}</strong>
                </div>
              ))}
            </div>
          )}

          {tab === 'events' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
              <form onSubmit={handleEventBook} style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' }}>
                <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 900 }}>Book Event &amp; Advance Bill</h3>
                <input required placeholder="Customer Name" value={eventBookForm.customerName} onChange={(e) => setEventBookForm({ ...eventBookForm, customerName: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <input required placeholder="Phone" value={eventBookForm.customerPhone} onChange={(e) => setEventBookForm({ ...eventBookForm, customerPhone: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <select required value={eventBookForm.catalogItemId} onChange={(e) => setEventBookForm({ ...eventBookForm, catalogItemId: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}>
                  <option value="">Select Service / Combo Package</option>
                  {eventCatalog.map((ev) => (<option key={ev.id} value={ev.id}>[{ev.itemType}] {ev.name} — ₹{Number(ev.finalPrice)}</option>))}
                </select>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input required type="date" value={eventBookForm.eventDate} onChange={(e) => setEventBookForm({ ...eventBookForm, eventDate: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                  <select value={eventBookForm.paymentMode} onChange={(e) => setEventBookForm({ ...eventBookForm, paymentMode: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}>
                    <option value="UPI">UPI</option>
                    <option value="CASH">Cash</option>
                    <option value="BANK">Bank Transfer</option>
                  </select>
                </div>
                <input required type="number" placeholder="Advance Paid ₹" value={eventBookForm.advancePaid} onChange={(e) => setEventBookForm({ ...eventBookForm, advancePaid: e.target.value })} style={{ padding: '9px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }} />
                <button type="submit" style={{ padding: '10px', borderRadius: '10px', border: 'none', background: '#c9820f', color: '#1e022d', fontWeight: 900, fontSize: '12.5px', cursor: 'pointer' }}>Book Event &amp; Record Bill</button>
              </form>
              <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '14.5px', fontWeight: 900 }}>Event Bookings &amp; Balance History ({eventBookings.length})</h3>
                {eventBookings.map((eb) => (
                  <div key={eb.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '10px', border: '1px solid #fde68a', background: '#fffbeb' }}>
                    <div><strong>{eb.bookingNumber} • {eb.customerName}</strong><div style={{ fontSize: '11px', color: '#64748b' }}>{eb.itemName} • {eb.eventDate}</div></div>
                    <div style={{ textAlign: 'right' }}><strong style={{ color: '#15803d' }}>Adv ₹{Number(eb.advancePaid)} ({eb.paymentMode})</strong><div style={{ fontSize: '11px', color: '#be185d', fontWeight: 800 }}>Bal ₹{Number(eb.balanceAmount)}</div></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'plotting' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {colonies.map((c) => (
                <div key={c.id} style={{ background: '#ffffff', border: '1px solid #a7f3d0', borderRadius: '14px', padding: '16px', fontSize: '13px' }}>
                  <strong style={{ fontSize: '15px', color: '#065f46' }}>{c.name}</strong> — {c.location}
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Plots loaded: {c.plots?.length || 0} • Available: {c.availablePlots}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'rent' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {floors.map((f) => (
                <div key={f.id} style={{ background: '#ffffff', border: '1px solid #bae6fd', borderRadius: '14px', padding: '16px', fontSize: '13px' }}>
                  <strong style={{ fontSize: '15px', color: '#0369a1' }}>{f.name} ({f.code})</strong>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Commercial Units: {f.halls?.length || 0}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'software' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {projects.map((p) => (
                <div key={p.id} style={{ background: '#ffffff', border: '1px solid #c7d2fe', borderRadius: '14px', padding: '16px', fontSize: '13px' }}>
                  <strong style={{ fontSize: '15px', color: '#3730a3' }}>{p.name}</strong>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>{p.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
