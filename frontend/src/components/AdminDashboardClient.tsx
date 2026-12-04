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
import { MobileBottomNav } from '@/components/shell/MobileBottomNav';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminEventsPanel } from '@/components/admin/AdminEventsPanel';
import { AdminPlottingPanel } from '@/components/admin/AdminPlottingPanel';
import { AdminRentMeterPanel } from '@/components/admin/AdminRentMeterPanel';
import { AdminSoftwareCoursesPanel } from '@/components/admin/AdminSoftwareCoursesPanel';
import {
  AdminProductsPosPanel,
  AdminStudentsPlansPanel,
  AdminStaffInquiriesPanel,
} from '@/components/admin/AdminParlourMasterPanel';

type AdminTab =
  | 'overview'
  | 'team'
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
  const [eventProductions, setEventProductions] = useState<any[]>([]);
  const [colonies, setColonies] = useState<any[]>([]);
  const [plotBookings, setPlotBookings] = useState<any[]>([]);
  const [floors, setFloors] = useState<any[]>([]);
  const [leases, setLeases] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [softwareInquiries, setSoftwareInquiries] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [parlourPlans, setParlourPlans] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [msg, setMsg] = useState('');

  const [newService, setNewService] = useState({ name: '', price: '', durationMinutes: '45' });
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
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
      const results = await Promise.allSettled([
        adminService.getOverview(),
        adminService.getAppointments(),
        adminService.getCustomers(),
        adminService.getServices(),
        adminService.getProducts(),
        adminService.getBills(),
        adminService.getStudents(),
        adminService.getInquiries(),
        verticalsService.getEventCatalog(),
        verticalsService.getEventBookings(),
        verticalsService.getEventProductions(),
        verticalsService.getColonies(),
        verticalsService.getPlotBookings(),
        verticalsService.getRentalFloors(),
        verticalsService.getRentalLeases(),
        verticalsService.getSoftwareProjects(),
        verticalsService.getSoftwareInquiries(),
        adminService.getStaff(),
        adminService.getParlourPlans(),
        adminService.getCourses(),
      ]);

      const val = (idx: number) =>
        results[idx].status === 'fulfilled' ? (results[idx] as PromiseFulfilledResult<any>).value?.data : null;

      if (val(0)) setOverview(val(0));
      setAppointments(val(1) || []);
      setCustomers(val(2) || []);
      setServices(val(3) || []);
      setProducts(val(4) || []);
      setBills(Array.isArray(val(5)) ? val(5) : []);
      setStudents(val(6) || []);
      setInquiries(Array.isArray(val(7)) ? val(7) : []);
      setEventCatalog(val(8) || []);
      setEventBookings(val(9) || []);
      setEventProductions(val(10) || []);
      setColonies(val(11) || []);
      setPlotBookings(val(12) || []);
      setFloors(val(13) || []);
      const ls = val(14);
      setLeases(Array.isArray(ls?.leases) ? ls.leases : Array.isArray(ls) ? ls : []);
      setProjects(val(15) || []);
      setSoftwareInquiries(Array.isArray(val(16)) ? val(16) : []);
      setStaffList(Array.isArray(val(17)) ? val(17) : []);
      setParlourPlans(Array.isArray(val(18)) ? val(18) : []);
      setCourses(Array.isArray(val(19)) ? val(19) : []);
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
      items: [
        { key: 'overview' as AdminTab, label: 'Master Overview', icon: LayoutDashboard, badge: 'Hub' },
        { key: 'team' as AdminTab, label: 'Staff & Inquiries', icon: Users },
      ],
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

  // Dynamic Sidebar Theme aligned with Kashi Royal Indigo & Gold
  const sidebarBg = !darkSidebar ? '#ffffff' : tab === 'plotting' ? '#0f291e' : '#09090B';
  const sidebarText = darkSidebar ? '#f8fafc' : '#1F2937';
  const sidebarMuted = darkSidebar ? '#d6cde0' : '#6B7280';
  const sidebarBorder = darkSidebar ? 'rgba(255,255,255,0.1)' : '#E5E7EB';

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
      color: '#18181B',
      bgColor: '#F4F4F5',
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
    <div style={{ minHeight: '100vh', background: '#F8FAFC', color: '#1F2937', display: 'flex' }}>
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
                  background: '#ffffff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '10px',
                  padding: '4px 6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img src="/kashi-logo.png" alt="Kashi" style={{ height: '26px', width: 'auto', objectFit: 'contain' }} />
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 900 }}>Kashi Enterprise</div>
                <div style={{ fontSize: '10px', color: darkSidebar ? '#18181B' : '#18181B', fontWeight: 800 }}>OWNER ADMIN CONSOLE</div>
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
                                ? 'linear-gradient(90deg, #09090B 0%, #09090B 100%)'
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
            <div style={{ fontSize: '10.5px', color: darkSidebar ? '#18181B' : '#831843', fontWeight: 700 }}>5 Verticals Active</div>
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
              style={{ padding: '7px 10px', borderRadius: '9px', border: '1px solid #E5E7EB', background: '#F4F4F5', color: '#09090B', cursor: 'pointer' }}
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(1rem, 2vw, 1.25rem)', fontWeight: 900, color: '#1F2937', textTransform: 'capitalize' }}>
                {tab === 'overview' ? 'Enterprise Cockpit Overview' : `${tab} Management`}
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setDarkSidebar((p) => !p)}
              title="Toggle Sidebar Theme"
              style={{ padding: '7px 10px', borderRadius: '9px', border: '1px solid #E5E7EB', background: '#F8FAFC', color: '#09090B', cursor: 'pointer' }}
            >
              {darkSidebar ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setBellOpen((p) => !p)}
              title="Pending Inquiries"
              style={{ position: 'relative', padding: '7px 10px', borderRadius: '9px', border: '1px solid #E5E7EB', background: '#F4F4F5', color: '#09090B', cursor: 'pointer' }}
            >
              <Bell size={16} />
              {inquiries.length > 0 && (
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#18181B', color: '#fff', borderRadius: '999px', fontSize: '9px', fontWeight: 800, padding: '1px 5px' }}>
                  {inquiries.length}
                </span>
              )}
            </button>

            {bellOpen && (
              <div style={{ position: 'absolute', right: 0, top: '44px', width: '280px', background: '#fff', border: '1px solid #E5E7EB', borderRadius: '14px', boxShadow: '0 16px 40px rgba(30,2,45,0.16)', padding: '12px', zIndex: 50 }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#09090B', marginBottom: '8px' }}>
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
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: '#F4F4F5', border: '1px solid #a7f3d0', color: '#09090B', fontSize: '12.5px', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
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
                  { label: 'Active Staff', value: overview?.stats?.staffCount ?? 4, color: '#09090B', bg: '#fdf4ff' },
                  { label: 'Total Revenue', value: `₹${Number(overview?.stats?.totalRevenue || 0).toLocaleString('en-IN')}`, color: '#09090B', bg: '#F4F4F5' },
                ].map((k) => (
                  <div key={k.label} style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '14px', padding: '16px', boxShadow: '0 2px 10px rgba(58, 3, 78, 0.03)' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{k.label}</span>
                    <div style={{ marginTop: '4px', fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)', fontWeight: 900, color: k.color }}>
                      {k.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Birthday Spotlight Card */}
              <div style={{ background: 'linear-gradient(135deg, #faf5ff 0%, #fdf4ff 100%)', border: '1px solid #E4E4E7', borderRadius: '14px', padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Cake size={20} color="#831843" />
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#09090B' }}>
                      Master Cockpit Birthday &amp; Team Celebrations
                    </div>
                    <div style={{ fontSize: '12px', color: '#6B7280' }}>
                      Priya Sharma &amp; Aman Verma upcoming December celebrations in team roster
                    </div>
                  </div>
                </div>
                <span style={{ padding: '4px 10px', borderRadius: '999px', background: '#ffffff', border: '1px solid #f0abfc', color: '#831843', fontSize: '11px', fontWeight: 800 }}>
                  Live Supabase Sync
                </span>
              </div>

              {/* 5 Business Dashboard Summary Cards */}
              <div style={{ background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '1.35rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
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

          {tab === 'team' && (
            <AdminStaffInquiriesPanel
              staffList={staffList}
              inquiries={inquiries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'appointments' && (
            <ModernDataList
              title="Queue & Salon Appointments"
              subtitle="13-stage live token tracking with instant action triggers"
              rows={appointments}
              getRowId={(ap) => ap.id}
              searchKeys={(ap) => `${ap.tokenDisplay || ''} ${ap.appointmentNumber || ''} ${ap.customer?.name || ''} ${ap.customer?.phone || ''}`}
              filterOptions={[
                { value: 'pending', label: 'Pending' },
                { value: 'confirmed', label: 'Confirmed' },
                { value: 'checked_in', label: 'Checked In' },
                { value: 'working', label: 'In Service' },
                { value: 'completed', label: 'Completed' },
              ]}
              getFilterValue={(ap) => ap.status || 'pending'}
              columns={[
                {
                  key: 'token',
                  label: 'Token & Guest',
                  render: (ap) => (
                    <div>
                      <span className="mono-num rounded-md bg-[#09090B] px-2 py-0.5 text-[11px] font-extrabold text-white">
                        {ap.tokenDisplay || ap.appointmentNumber}
                      </span>
                      <p className="mt-1 font-bold text-[#1F2937]">{ap.customer?.name} ({ap.customer?.phone})</p>
                    </div>
                  ),
                },
                {
                  key: 'slot',
                  label: 'Date & Status',
                  render: (ap) => (
                    <div>
                      <p className="font-semibold text-[#1F2937]">{ap.date} • {ap.scheduledStartTime}</p>
                      <span className="rounded-full bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#09090B]">
                        {ap.status}
                      </span>
                    </div>
                  ),
                },
                {
                  key: 'actions',
                  label: 'Queue Actions',
                  align: 'right',
                  render: (ap) => (
                    <div className="inline-flex flex-wrap justify-end gap-1">
                      {(['confirm', 'check-in', 'start', 'complete', 'cancel'] as const).map((action) => (
                        <button
                          key={action}
                          type="button"
                          onClick={async () => {
                            await adminService.transitionAppt(ap.id, action);
                            setMsg(`Appointment ${action} updated`);
                            loadAll();
                          }}
                          className="rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-[10.5px] font-bold capitalize text-[#09090B] hover:bg-[#F4F4F5] cursor-pointer"
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  ),
                },
              ]}
            />
          )}

          {tab === 'customers' && (
            <>
              <ModernDataList
                title="Customers CRM Directory"
                subtitle="Searchable indexed customer database with loyalty spend"
                rows={customers}
                getRowId={(c) => c.id}
                searchKeys={(c) => `${c.name} ${c.phone} ${c.email || ''}`}
                headerRight={
                  <button type="button" onClick={() => setCustomerModalOpen(true)} className="kashi-btn-primary inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs cursor-pointer">
                    <Plus size={14} /> Add Customer
                  </button>
                }
                columns={[
                  {
                    key: 'name',
                    label: 'Customer',
                    sortValue: (c) => c.name,
                    render: (c) => (
                      <div>
                        <p className="font-bold text-[#1F2937]">{c.name}</p>
                        <p className="text-[11px] text-[#6B7280]">{c.email || 'No email'}</p>
                      </div>
                    ),
                  },
                  { key: 'phone', label: 'Phone', render: (c) => <span className="mono-num font-semibold text-[#1F2937]">{c.phone}</span> },
                  { key: 'visits', label: 'Visits', align: 'center', sortValue: (c) => Number(c.totalVisits || 0), render: (c) => <span className="mono-num font-bold text-[#09090B]">{c.totalVisits || 0}</span> },
                  { key: 'spend', label: 'Total Spend', align: 'right', sortValue: (c) => Number(c.totalSpend || 0), render: (c) => <span className="mono-num font-extrabold text-emerald-700">₹{Number(c.totalSpend || 0).toLocaleString('en-IN')}</span> },
                ]}
              />
              <ModernModal open={customerModalOpen} onClose={() => setCustomerModalOpen(false)} title="Add Customer" subtitle="Register a new client into Kashi CRM">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await adminService.createCustomer(newCustomer);
                    setNewCustomer({ name: '', phone: '', email: '' });
                    setCustomerModalOpen(false);
                    setMsg('Customer created!');
                    loadAll();
                  }}
                  className="space-y-3"
                >
                  <input required placeholder="Full Name" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                  <input required placeholder="Phone Number" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                  <input type="email" placeholder="Email (Optional)" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                  <button type="submit" className="kashi-btn-primary w-full border-0 py-2.5 text-xs cursor-pointer">Save Customer</button>
                </form>
              </ModernModal>
            </>
          )}

          {tab === 'services' && (
            <>
              <ModernDataList
                title="Golden Beauty Services Catalog"
                rows={services}
                getRowId={(s) => s.id}
                searchKeys={(s) => `${s.name} ${s.category?.name || ''}`}
                headerRight={
                  <button type="button" onClick={() => setServiceModalOpen(true)} className="kashi-btn-primary inline-flex items-center gap-1.5 border-0 px-3.5 py-2 text-xs cursor-pointer">
                    <Plus size={14} /> Add Service
                  </button>
                }
                columns={[
                  { key: 'name', label: 'Service', sortValue: (s) => s.name, render: (s) => <span className="font-bold text-[#1F2937]">{s.name}</span> },
                  { key: 'dur', label: 'Duration', align: 'center', render: (s) => <span className="text-[#6B7280]">{s.durationMinutes} min</span> },
                  { key: 'price', label: 'Price', align: 'right', sortValue: (s) => Number(s.discountPrice || s.price), render: (s) => <span className="mono-num font-extrabold text-[#09090B]">₹{Number(s.discountPrice || s.price).toLocaleString('en-IN')}</span> },
                  {
                    key: 'del',
                    label: 'Remove',
                    align: 'right',
                    render: (s) => (
                      <button type="button" onClick={async () => { await adminService.deleteService(s.id); loadAll(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
                    ),
                  },
                ]}
              />
              <ModernModal open={serviceModalOpen} onClose={() => setServiceModalOpen(false)} title="Add Salon Service">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await adminService.createService({ name: newService.name, price: Number(newService.price), discountPrice: Number(newService.price), durationMinutes: Number(newService.durationMinutes) });
                    setNewService({ name: '', price: '', durationMinutes: '45' });
                    setServiceModalOpen(false);
                    setMsg('Service created!');
                    loadAll();
                  }}
                  className="space-y-3"
                >
                  <input required placeholder="Service Name" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                  <div className="grid grid-cols-2 gap-3">
                    <input required type="number" placeholder="Price ₹" value={newService.price} onChange={(e) => setNewService({ ...newService, price: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                    <input required type="number" placeholder="Duration (min)" value={newService.durationMinutes} onChange={(e) => setNewService({ ...newService, durationMinutes: e.target.value })} className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs" />
                  </div>
                  <button type="submit" className="kashi-btn-primary w-full border-0 py-2.5 text-xs cursor-pointer">Save Service</button>
                </form>
              </ModernModal>
            </>
          )}

          {tab === 'products' && (
            <AdminProductsPosPanel
              products={products}
              customers={customers}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'bills' && (
            <ModernDataList
              title="POS Invoices & Billing Ledger"
              subtitle="Service & retail product bills with instant filter"
              rows={bills}
              getRowId={(b) => b.id}
              searchKeys={(b) => `${b.billNumber} ${b.customerName} ${b.billType} ${b.paymentMethod}`}
              filterOptions={[
                { value: 'SERVICE', label: 'Salon Service' },
                { value: 'PRODUCT', label: 'Retail Product' },
              ]}
              getFilterValue={(b) => b.billType || 'SERVICE'}
              columns={[
                { key: 'no', label: 'Invoice #', render: (b) => <span className="mono-num font-extrabold text-[#09090B]">{b.billNumber}</span> },
                { key: 'cust', label: 'Customer', render: (b) => <span className="font-bold text-[#1F2937]">{b.customerName}</span> },
                { key: 'meta', label: 'Type & Mode', render: (b) => <span className="text-[11px] text-[#6B7280]">{b.billType} • {b.paymentMethod} • {b.paymentStatus}</span> },
                {
                  key: 'amt',
                  label: 'Paid / Balance',
                  align: 'right',
                  sortValue: (b) => Number(b.paidAmount || 0),
                  render: (b) => (
                    <div className="text-right">
                      <span className="mono-num font-extrabold text-emerald-700">₹{Number(b.paidAmount).toLocaleString('en-IN')}</span>
                      {Number(b.balanceAmount) > 0 && <div className="text-[10.5px] font-bold text-rose-600">Bal ₹{Number(b.balanceAmount)}</div>}
                    </div>
                  ),
                },
              ]}
            />
          )}

          {tab === 'students' && (
            <AdminStudentsPlansPanel
              students={students}
              plans={parlourPlans}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'events' && (
            <AdminEventsPanel
              eventCatalog={eventCatalog}
              eventBookings={eventBookings}
              productions={eventProductions}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'plotting' && (
            <AdminPlottingPanel
              colonies={colonies}
              plotBookings={plotBookings}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'rent' && (
            <AdminRentMeterPanel
              floors={floors}
              leases={leases}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}

          {tab === 'software' && (
            <AdminSoftwareCoursesPanel
              projects={projects}
              softwareInquiries={softwareInquiries}
              courses={courses}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
        </div>
      </div>

      <MobileBottomNav
        items={[
          { id: 'overview', label: 'Home', icon: LayoutDashboard, active: tab === 'overview', onClick: () => setTab('overview') },
          {
            id: 'appointments',
            label: 'Queue',
            icon: Calendar,
            active: tab === 'appointments',
            onClick: () => setTab('appointments'),
            badge: appointments.length || undefined,
          },
          { id: 'customers', label: 'Clients', icon: Users, active: tab === 'customers', onClick: () => setTab('customers') },
          { id: 'bills', label: 'Bills', icon: Receipt, active: tab === 'bills', onClick: () => setTab('bills') },
          { id: 'more', label: 'Menu', icon: Menu, active: drawerOpen, onClick: () => setDrawerOpen(true) },
        ]}
      />
    </div>
  );
}
