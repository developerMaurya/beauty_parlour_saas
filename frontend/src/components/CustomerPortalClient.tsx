'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Car,
  CheckCircle2,
  ExternalLink,
  Folder,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquarePlus,
  Moon,
  Package,
  Plus,
  Receipt,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  Truck,
  Tv,
  UserCheck,
  UserCog,
  X,
} from 'lucide-react';
import { customerService, publicService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { resolvePortalHome } from '@/lib/auth';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { ALL_SERVICE_VERTICALS } from '@/lib/format';

type CustomerTab = 'overview' | 'orders' | 'bookings' | 'verticals' | 'packages' | 'training' | 'requests';

const ORDER_STEPS = [
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

function getOrderStepIndex(status?: string): number {
  const s = String(status || 'CONFIRMED').toUpperCase();
  if (s === 'DELIVERED' || s === 'INSTALLED') return 3;
  if (s === 'OUT_FOR_DELIVERY') return 2;
  if (s === 'PACKED') return 1;
  return 0;
}

function formatAddressLine(ad: any): string {
  return [ad.houseFlat, ad.street, ad.area, ad.city, ad.pincode].filter(Boolean).join(', ');
}

function OrderTrackingCard({ order }: { order: any }) {
  const stepIdx = getOrderStepIndex(order.orderStatus);
  const items: any[] = Array.isArray(order.items) ? order.items : [];
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[#1E293B]">Order #{order.orderNumber}</span>
            <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
              {(order.orderStatus || 'CONFIRMED').replace(/_/g, ' ')}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1 m-0">
            Ship to: <strong className="text-[#1E293B]">{order.shippingAddress || 'Sarnath Showroom Pickup'}</strong>
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold text-[#1E293B] mono-num">
            ₹{Number(order.grandTotal || 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#64748B]">
            Paid ₹{Number(order.paidAmount || 0).toLocaleString('en-IN')}
            {Number(order.dueAmount || 0) > 0 && (
              <span className="text-rose-600 font-semibold"> • Due ₹{Number(order.dueAmount).toLocaleString('en-IN')}</span>
            )}
          </div>
        </div>
      </div>

      {/* 4-Step Delivery Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {ORDER_STEPS.map((st, idx) => {
          const reached = idx <= stepIdx;
          return (
            <div key={st.key} className="space-y-1.5">
              <div className={`h-1.5 w-full rounded-full ${reached ? 'bg-emerald-500' : 'bg-slate-200'}`} />
              <div className={`flex items-center gap-1 text-[10.5px] font-semibold ${reached ? 'text-emerald-700' : 'text-slate-400'}`}>
                {idx === 2 ? <Truck size={11} /> : <CheckCircle2 size={11} />}
                <span className="truncate">{st.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Itemized summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 text-xs">
        <div className="space-y-0.5">
          {items.length > 0 ? (
            items.map((it: any, i: number) => (
              <div key={i} className="font-medium text-[#1E293B]">
                {it.name} <span className="text-[#64748B]">× {it.qty || 1}</span>
              </div>
            ))
          ) : (
            <div className="font-medium text-[#1E293B]">Electronics / Solar Order</div>
          )}
          {order.deliveryStaffName && (
            <div className="text-[11px] text-[#64748B]">Assigned Engineer: {order.deliveryStaffName}</div>
          )}
        </div>
        <div className="text-[11px] text-[#64748B] text-right">
          <div>Payment: {order.paymentMode || 'UPI'}</div>
          {order.notes && <div>{order.notes}</div>}
        </div>
      </div>
    </div>
  );
}

export function CustomerPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [dash, setDash] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [courseFilter, setCourseFilter] = useState<'ALL' | 'PARLOUR' | 'COMPUTER' | 'SOFTWARE'>('ALL');
  const [tab, setTab] = useState<CustomerTab>('overview');
  const [quickQuery, setQuickQuery] = useState('');
  const [liveTokenInfo, setLiveTokenInfo] = useState<{ currentServing: string | null } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);

  const [modalOpen, setModalOpen] = useState<null | 'ticket' | 'inquiry' | 'address' | 'profile'>(null);
  const [reqForm, setReqForm] = useState({ subject: '', description: '' });
  const [inqForm, setInqForm] = useState({ serviceType: 'parlour', serviceName: '', notes: '' });
  const [addrForm, setAddrForm] = useState({
    name: 'Home',
    houseFlat: '',
    street: '',
    area: '',
    city: 'Varanasi',
    pincode: '221007',
    landmark: '',
  });
  const [profForm, setProfForm] = useState({ name: '', email: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!ready) return;
    const userType = String(user?.userType || '').toUpperCase();
    const role = String(user?.role || '').toUpperCase();
    if (userType !== 'CUSTOMER' && role !== 'CUSTOMER') {
      router.replace(user ? resolvePortalHome(user) : '/login');
      return;
    }
    loadPortal();
  }, [ready, user, router]);

  async function loadPortal() {
    const [res, crs, pkgRes, addrRes, reqRes] = await Promise.allSettled([
      customerService.getDashboard(),
      publicService.getCourses(),
      customerService.getPackages(),
      customerService.getAddresses(),
      customerService.getRequests(),
    ]);
    if (crs.status === 'fulfilled' && crs.value?.data?.courses) {
      setCourses(Array.isArray(crs.value.data.courses) ? crs.value.data.courses : []);
    }
    if (pkgRes.status === 'fulfilled') setPackages(Array.isArray(pkgRes.value?.data) ? pkgRes.value.data : []);
    if (addrRes.status === 'fulfilled') setAddresses(Array.isArray(addrRes.value?.data) ? addrRes.value.data : []);
    if (reqRes.status === 'fulfilled') setRequests(Array.isArray(reqRes.value?.data) ? reqRes.value.data : []);
    if (res.status === 'fulfilled' && res.value?.data) {
      setDash(res.value.data);
      setProfForm({
        name: res.value.data?.customer?.name || user?.name || '',
        email: res.value.data?.customer?.email || user?.email || '',
      });
      const phone = res.value.data?.customer?.phone;
      if (phone) {
        publicService
          .trackBooking(phone)
          .then((tr) => setLiveTokenInfo({ currentServing: tr.data?.currentServing || null }))
          .catch(() => undefined);
      }
    }
  }

  async function submitSupport(e: React.FormEvent) {
    e.preventDefault();
    if (!reqForm.subject.trim()) return;
    await customerService.createRequest({ subject: reqForm.subject, description: reqForm.description });
    setReqForm({ subject: '', description: '' });
    setModalOpen(null);
    setMsg('Support / customization request submitted!');
    loadPortal();
  }

  async function submitServiceCallback(e: React.FormEvent) {
    e.preventDefault();
    await publicService.createInquiry({
      customerName: dash?.customer?.name || user?.name || 'Registered Customer',
      customerPhone: dash?.customer?.phone || user?.phone || '',
      customerEmail: dash?.customer?.email || user?.email || '',
      serviceType: inqForm.serviceType,
      serviceName: inqForm.serviceName || inqForm.serviceType,
      notes: inqForm.notes,
    });
    setInqForm({ serviceType: 'parlour', serviceName: '', notes: '' });
    setModalOpen(null);
    setMsg('Service booking / callback request synced to Kashi Admin Desk!');
    loadPortal();
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!addrForm.street.trim()) return;
    await customerService.addAddress({
      ...addrForm,
      isDefault: addresses.length === 0,
    });
    setAddrForm({ name: 'Home', houseFlat: '', street: '', area: '', city: 'Varanasi', pincode: '221007', landmark: '' });
    setModalOpen(null);
    setMsg('Saved delivery address updated!');
    loadPortal();
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    await customerService.updateProfile(profForm);
    setModalOpen(null);
    setMsg('Profile updated!');
    loadPortal();
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = quickQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('order') || q.includes('solar') || q.includes('ac') || q.includes('bill') || q.includes('invoice')) {
      setTab('orders');
    } else if (q.includes('parlour') || q.includes('bridal') || q.includes('salon') || q.includes('slot')) {
      setTab('bookings');
    } else if (q.includes('car') || q.includes('event') || q.includes('plot') || q.includes('rent')) {
      setTab('verticals');
    } else if (q.includes('addr') || q.includes('pack')) {
      setTab('packages');
    } else if (q.includes('course') || q.includes('academy') || q.includes('intern')) {
      setTab('training');
    } else {
      setTab('orders');
    }
  }

  const appointments: any[] = Array.isArray(dash?.appointments) ? dash.appointments : [];
  const bills: any[] = Array.isArray(dash?.bills) ? dash.bills : [];
  const electronicsOrders: any[] = Array.isArray(dash?.electronicsOrders) ? dash.electronicsOrders : [];
  const verticalBookings: any[] = Array.isArray(dash?.verticalBookings) ? dash.verticalBookings : [];
  const inquiries: any[] = Array.isArray(dash?.inquiries) ? dash.inquiries : [];

  const totalPaid =
    bills.reduce((sum: number, b: any) => sum + Number(b.paidAmount || 0), 0) +
    electronicsOrders.reduce((sum: number, o: any) => sum + Number(o.paidAmount || 0), 0) +
    verticalBookings.reduce((sum: number, v: any) => sum + Number(v.advancePaid || v.paidAmount || 0), 0);

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const sidebarSections: Array<{
    id: string;
    title: string;
    items: Array<{ id: CustomerTab; label: string; icon: React.ElementType }>;
  }> = [
    {
      id: 'account',
      title: 'Your Account Hub',
      items: [
        { id: 'overview', label: 'Account Command Hub', icon: LayoutDashboard },
        { id: 'orders', label: `Your Orders & Bills (${electronicsOrders.length + bills.length})`, icon: Package },
        { id: 'bookings', label: `Parlour Appointments (${appointments.length})`, icon: Calendar },
      ],
    },
    {
      id: 'divisions',
      title: 'Services & Benefits',
      items: [
        { id: 'verticals', label: `Events, Fleet & Plots (${verticalBookings.length})`, icon: Car },
        { id: 'packages', label: `Addresses & Packages (${addresses.length + packages.length})`, icon: MapPin },
        { id: 'training', label: `Academy Courses (${courses.length})`, icon: GraduationCap },
      ],
    },
    {
      id: 'help',
      title: 'Support & Callbacks',
      items: [
        { id: 'requests', label: `Requests & Inquiries (${requests.length + inquiries.length})`, icon: MessageSquarePlus },
      ],
    },
  ];

  const shellBg = darkTheme ? '#09090B' : '#F4F7FB';
  const textPrimary = darkTheme ? '#F1F5F9' : '#1E293B';
  const headerBg = darkTheme ? '#18181B' : '#FFFFFF';
  const headerBorder = darkTheme ? '#27272A' : '#E2E8F0';
  const cardAltBg = darkTheme ? '#27272A' : '#F8FAFC';
  const sidebarBg = 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)';
  const sidebarBorder = 'rgba(148, 163, 184, 0.16)';

  const activeTitle =
    tab === 'overview'
      ? 'Your Account — Kashi Client Command Hub'
      : tab === 'orders'
        ? 'Your Orders, Delivery Tracking & GST Invoices'
        : tab === 'bookings'
          ? 'My Parlour Appointments & Live Queue Tokens'
          : tab === 'verticals'
            ? 'Events, Car Fleet, Plots, Rentals & Repairs'
            : tab === 'packages'
              ? 'Saved Delivery Addresses & Service Packages'
              : tab === 'training'
                ? 'Kashi Academy & Skill Certification Programs'
                : 'Service Callbacks & 24×7 Support Tickets';

  return (
    <div
      className={`kashi-admin-shell flex min-h-screen lg:h-screen lg:overflow-hidden transition-colors ${darkTheme ? 'kashi-admin-dark' : ''}`}
      style={{ background: shellBg, color: textPrimary }}
    >
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.5)', zIndex: 55 }}
        />
      )}

      {/* Left Menu Sidebar (Matches Admin & Student Portals with Independent Scroller & Drawer) */}
      <aside
        className={`portal-sidebar-drawer lg:h-screen lg:overflow-hidden flex flex-col justify-between shrink-0 ${drawerOpen ? 'drawer-open' : ''}`}
        style={{
          width: '272px',
          background: sidebarBg,
          color: '#E2E8F0',
          borderRight: `1px solid ${sidebarBorder}`,
          padding: '1rem 0.85rem',
        }}
      >
        <div className="shrink-0">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 6px 12px',
              borderBottom: `1px solid ${sidebarBorder}`,
            }}
          >
            <Link href="/" className="flex items-center gap-2.5 no-underline">
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #E6E0D5',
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
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#F8FAFC' }}>Kashi Client Hub</div>
                <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 600, letterSpacing: '0.04em' }}>
                  CUSTOMER ACCOUNT
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="show-on-tablet-down-inline"
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: 'none',
                borderRadius: '8px',
                padding: '5px',
                color: '#F1F5F9',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Independent Left Menu Scroller */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 pt-3" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {sidebarSections.map((sec) => (
            <div key={sec.id}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '6px 10px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.06)',
                  color: '#F1F5F9',
                  fontSize: '11.5px',
                  fontWeight: 600,
                }}
              >
                <Folder size={13} color="#818CF8" /> {sec.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '6px', marginTop: '5px' }}>
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setDrawerOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: active ? 600 : 500,
                        background: active ? '#4F46E5' : 'transparent',
                        color: active ? '#FFFFFF' : '#CBD5E1',
                        width: '100%',
                        transition: 'all 0.15s',
                      }}
                    >
                      <Icon size={14} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Quick Shop & Booking Shortcuts inside Sidebar */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                padding: '6px 10px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)',
                color: '#F1F5F9',
                fontSize: '11.5px',
                fontWeight: 600,
              }}
            >
              <Sparkles size={13} color="#F59E0B" /> Quick Explore
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '6px', marginTop: '5px' }}>
              {[
                { href: '/book', label: 'Book Salon / Bridal Slot' },
                { href: '/electronics', label: 'Shop Electronics & Solar' },
                { href: '/events', label: 'Explore Wedding Events' },
                { href: '/vehicles', label: 'Rent Wedding Cars' },
              ].map((lnk) => (
                <Link
                  key={lnk.href}
                  href={lnk.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 10px',
                    borderRadius: '8px',
                    fontSize: '11.5px',
                    color: '#CBD5E1',
                    textDecoration: 'none',
                  }}
                >
                  <span>{lnk.label}</span>
                  <ExternalLink size={11} />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Identity & Profile Trigger */}
        <div className="shrink-0" style={{ paddingTop: '12px', borderTop: `1px solid ${sidebarBorder}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
            <button
              type="button"
              onClick={() => setModalOpen('profile')}
              style={{ border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', padding: 0 }}
              title="Edit Profile"
            >
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#F8FAFC' }}>
                {dash?.customer?.name || user?.name || 'Registered Client'}
              </div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                {dash?.customer?.loyaltyPoints ?? 0} Loyalty Pts • Edit Profile
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/');
              }}
              title="Sign Out"
              style={{
                borderRadius: '9px',
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.08)',
                color: '#F8FAFC',
                padding: '7px',
                cursor: 'pointer',
              }}
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area (Independent Scroller) */}
      <main className="portal-main-content admin-outlet-shell flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-y-auto">
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 40,
            background: headerBg,
            borderBottom: `1px solid ${headerBorder}`,
            padding: '0.75rem clamp(1rem, 2.5vw, 1.75rem)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="show-on-tablet-down-inline"
              style={{
                padding: '7px 10px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: cardAltBg,
                color: textPrimary,
                cursor: 'pointer',
              }}
              aria-label="Open Customer Menu"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(0.95rem, 1.7vw, 1.15rem)', fontWeight: 600, color: textPrimary }}>
                {activeTitle}
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            {/* Amazon/Flipkart Style Quick Account Jump Search */}
            <form onSubmit={handleQuickSearch} className="desktop-web-only relative">
              <Search
                size={13}
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748B' }}
              />
              <input
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search orders, slots, solar..."
                style={{
                  padding: '6px 10px 6px 28px',
                  borderRadius: '9px',
                  border: `1px solid ${headerBorder}`,
                  background: cardAltBg,
                  color: textPrimary,
                  fontSize: '11.5px',
                  width: '190px',
                }}
              />
            </form>

            <button
              type="button"
              onClick={() => setModalOpen('inquiry')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: 'none',
                background: '#4F46E5',
                color: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Plus size={13} /> New Request
            </button>

            <Link
              href="/"
              className="desktop-web-only inline-flex items-center gap-1 no-underline"
              style={{
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: cardAltBg,
                color: textPrimary,
                fontSize: '11.5px',
                fontWeight: 500,
              }}
            >
              Public Hub <ExternalLink size={12} />
            </Link>

            <button
              type="button"
              onClick={() => setDarkTheme((p) => !p)}
              title={darkTheme ? 'Switch to Light Workspace' : 'Switch to Dark Workspace'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6.5px 12px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: darkTheme ? '#334155' : '#EEF2FF',
                color: darkTheme ? '#F8FAFC' : '#3730A3',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {darkTheme ? <Sun size={14} /> : <Moon size={14} />}
              <span className="desktop-web-only">{darkTheme ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6.5px 11px',
                borderRadius: '9px',
                border: `1px solid ${headerBorder}`,
                background: cardAltBg,
                color: textPrimary,
                fontSize: '11.5px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <LogOut size={13} />
              <span className="desktop-web-only">Sign Out</span>
            </button>
          </div>
        </header>

        <div style={{ padding: 'clamp(1rem, 2.5vw, 1.5rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Client Account Banner */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 text-white shadow-sm"
            style={{ background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)' }}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-semibold text-white m-0">
                  {dash?.customer?.name || user?.name || 'Kashi Customer Account'}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/25 border border-indigo-400/30 px-2.5 py-0.5 text-[11px] font-medium text-indigo-100">
                  <UserCheck className="h-3 w-3" /> {dash?.customer?.loyaltyPoints ?? 0} Loyalty Pts
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300 m-0">
                Live Parlour Queue: <strong className="text-white">{liveTokenInfo?.currentServing || 'Next Available'}</strong>
                {defaultAddr ? ` • Deliver to: ${defaultAddr.area || defaultAddr.city} (${defaultAddr.pincode})` : ' • Head Office: Nai Bazzar, Sarnath, Varanasi'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setModalOpen('profile')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-white/20"
              >
                <UserCog className="h-3.5 w-3.5" /> Edit Profile
              </button>
              <Link
                href="/live-queue"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] no-underline hover:bg-slate-100"
              >
                <Tv className="h-3.5 w-3.5" /> Track Live Queue
              </Link>
            </div>
          </div>

          {/* Client KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Parlour Appointments', value: appointments.length, onClick: () => setTab('bookings') },
              { label: 'Orders & Verticals', value: electronicsOrders.length + verticalBookings.length, onClick: () => setTab('orders') },
              { label: 'Total Paid Volume', value: `₹${totalPaid.toLocaleString('en-IN')}`, onClick: () => setTab('orders') },
              { label: 'Requests & Tickets', value: requests.length + inquiries.length, onClick: () => setTab('requests') },
            ].map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={k.onClick}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-2xs cursor-pointer hover:border-indigo-300 transition"
              >
                <p className="text-[11px] font-semibold uppercase text-[#64748B] m-0">{k.label}</p>
                <p className="mt-1 text-2xl font-semibold text-[#1E293B] m-0">{k.value}</p>
              </button>
            ))}
          </div>

          {msg && (
            <div className="rounded-xl bg-[#4F46E5] px-4 py-3 text-xs font-medium text-white flex justify-between items-center">
              <span>{msg}</span>
              <button type="button" onClick={() => setMsg('')} className="border-0 bg-transparent text-white font-semibold cursor-pointer">
                ✕
              </button>
            </div>
          )}

          {/* OVERVIEW: AMAZON / FLIPKART "YOUR ACCOUNT" COMMAND HUB */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    id: 'orders' as CustomerTab,
                    title: 'Your Orders & GST Invoices',
                    desc: `${electronicsOrders.length} active product orders • ${bills.length} salon & service GST bills`,
                    icon: Package,
                    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200',
                  },
                  {
                    id: 'bookings' as CustomerTab,
                    title: 'Parlour Appointments & Queue',
                    desc: `${appointments.length} salon visits at Nai Bazzar, Sarnath & Lanka`,
                    icon: Calendar,
                    accent: 'text-rose-600 bg-rose-50 border-rose-200',
                  },
                  {
                    id: 'verticals' as CustomerTab,
                    title: 'Events, Fleet, Plots & Services',
                    desc: `${verticalBookings.length} wedding events, car bookings, plots, repairs & rentals`,
                    icon: Car,
                    accent: 'text-amber-600 bg-amber-50 border-amber-200',
                  },
                  {
                    id: 'packages' as CustomerTab,
                    title: 'Your Addresses & Packages',
                    desc: `${addresses.length} saved Varanasi addresses • ${packages.length} active value packs`,
                    icon: MapPin,
                    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200',
                  },
                  {
                    id: 'training' as CustomerTab,
                    title: 'Academy & Career Courses',
                    desc: `${courses.length} Beauty Parlour, Computer & Software Tech cohorts`,
                    icon: GraduationCap,
                    accent: 'text-sky-600 bg-sky-50 border-sky-200',
                  },
                  {
                    id: 'requests' as CustomerTab,
                    title: '24×7 Support & Callbacks',
                    desc: `${inquiries.length + requests.length} direct requests synced to Kashi Admin Desk`,
                    icon: MessageSquarePlus,
                    accent: 'text-violet-600 bg-violet-50 border-violet-200',
                  },
                ].map((tile) => {
                  const TileIcon = tile.icon;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => setTab(tile.id)}
                      className="flex items-start gap-3.5 rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-2xs cursor-pointer hover:border-indigo-400 transition"
                    >
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${tile.accent}`}>
                        <TileIcon size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[#1E293B] m-0">{tile.title}</h3>
                        <p className="mt-1 text-xs text-[#64748B] m-0">{tile.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Latest Active Order Live Tracker */}
              {electronicsOrders.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#1E293B] m-0">Latest Order Shipment & Status</h3>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="border-0 bg-transparent text-xs font-semibold text-[#4F46E5] cursor-pointer"
                    >
                      View All Orders →
                    </button>
                  </div>
                  <OrderTrackingCard order={electronicsOrders[0]} />
                </div>
              )}

              {/* Default Delivery Address + Latest Appointment Side-by-Side */}
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#1E293B] m-0">Saved Delivery Addresses ({addresses.length})</h3>
                    <button
                      type="button"
                      onClick={() => setModalOpen('address')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#4F46E5] px-2.5 py-1 text-[11px] font-semibold text-white border-0 cursor-pointer"
                    >
                      <Plus size={12} /> Add
                    </button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {addresses.length === 0 ? (
                      <p className="text-xs text-[#64748B] m-0">No delivery address saved yet.</p>
                    ) : (
                      addresses.slice(0, 2).map((ad) => (
                        <div key={ad.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                          <div className="flex items-center justify-between font-semibold text-[#1E293B]">
                            <span>{ad.name || ad.label || 'Saved Address'}</span>
                            {ad.isDefault && (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                                DEFAULT
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-[#64748B] m-0">{formatAddressLine(ad)}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#1E293B] m-0">Upcoming & Recent Salon Tokens</h3>
                    <Link href="/book" className="text-xs font-semibold text-[#4F46E5] no-underline">
                      + Book Slot
                    </Link>
                  </div>
                  <div className="mt-3 space-y-2">
                    {appointments.length === 0 ? (
                      <p className="text-xs text-[#64748B] m-0">No parlour appointments booked yet.</p>
                    ) : (
                      appointments.slice(0, 2).map((a) => (
                        <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                          <div>
                            <div className="font-semibold text-[#1E293B]">
                              {a.tokenDisplay || a.appointmentNumber} • {a.branch?.name || 'Sarnath Head Office'}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {a.date} {a.scheduledStartTime} • Stylist: {a.staff?.name || 'Senior Artist'}
                            </div>
                          </div>
                          <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                            {(a.queueStatus || a.status || 'CONFIRMED').replace(/_/g, ' ')}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS & GST INVOICES */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[#1E293B] m-0">
                    Electronics & Solar Shop Orders ({electronicsOrders.length})
                  </h2>
                  <p className="text-xs text-[#64748B] m-0">Live order fulfillment & doorstep installation status</p>
                </div>
                <Link
                  href="/electronics"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white no-underline"
                >
                  <ShoppingBag size={13} /> Shop Electronics
                </Link>
              </div>

              {electronicsOrders.length === 0 ? (
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center text-xs text-[#64748B]">
                  No electronics orders found yet. Visit the Electronics & Solar Showroom to place an order.
                </div>
              ) : (
                <div className="space-y-3">
                  {electronicsOrders.map((order) => (
                    <OrderTrackingCard key={order.id} order={order} />
                  ))}
                </div>
              )}

              <ModernDataList
                title="Salon & Product GST Invoices"
                rows={bills}
                getRowId={(b) => b.id}
                searchKeys={(b) => `${b.billNumber || ''} ${b.billType || ''}`}
                columns={[
                  {
                    key: 'bill',
                    label: 'Invoice & Items',
                    render: (b) => (
                      <div>
                        <p className="font-semibold text-[#1E293B] m-0">{b.billNumber} • {b.billType}</p>
                        <p className="text-[11px] text-[#64748B] m-0">
                          {(b.items || []).map((i: any) => `${i.name} x${i.quantity}`).join(', ') || 'Salon Invoice'}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: 'paid',
                    label: 'Paid',
                    render: (b) => <span className="mono-num font-semibold text-emerald-700">₹{Number(b.paidAmount || 0).toLocaleString('en-IN')}</span>,
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    render: (b) => (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                        {b.paymentStatus || 'PAID'}
                      </span>
                    ),
                  },
                ]}
              />
            </div>
          )}

          {/* PARLOUR APPOINTMENTS & LIVE QUEUE */}
          {tab === 'bookings' && (
            <ModernDataList
              title="My Parlour Appointments & Live Queue Tokens"
              rows={appointments}
              getRowId={(a) => a.id}
              searchKeys={(a) => `${a.tokenDisplay || ''} ${a.appointmentNumber || ''} ${a.date || ''}`}
              headerRight={
                <Link
                  href="/book"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white no-underline"
                >
                  <Plus size={13} /> Book Appointment
                </Link>
              }
              columns={[
                {
                  key: 'token',
                  label: 'Token & Schedule',
                  render: (a) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">
                        {a.tokenDisplay || a.appointmentNumber} • {a.branch?.name || 'Kashi Service Head Office — Nai Bazzar, Sarnath'}
                      </p>
                      <p className="text-[11px] text-[#64748B] m-0">
                        {a.date} {a.scheduledStartTime} • Stylist: {a.staff?.name || 'Assigned Senior Artist'}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'amt',
                  label: 'Amount',
                  render: (a) => <span className="mono-num font-semibold">₹{Number(a.totalAmount || 0).toLocaleString('en-IN')}</span>,
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (a) => (
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      {(a.queueStatus || a.status || 'CONFIRMED').replace(/_/g, ' ')}
                    </span>
                  ),
                },
              ]}
            />
          )}

          {/* VERTICALS BOOKINGS */}
          {tab === 'verticals' && (
            <ModernDataList
              title="Events, Car Fleet, Plots, Rentals, Repairs & Solar Bookings"
              subtitle="All bookings placed across Kashi Service Ecosystem"
              rows={verticalBookings}
              getRowId={(vb) => vb.id}
              searchKeys={(vb) => `${vb.division || ''} ${vb.ref || ''} ${vb.title || ''}`}
              headerRight={
                <button
                  type="button"
                  onClick={() => setModalOpen('inquiry')}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white border-0 cursor-pointer"
                >
                  <Plus size={13} /> Book Another Service
                </button>
              }
              columns={[
                {
                  key: 'item',
                  label: 'Division & Booking',
                  render: (vb) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{vb.ref} • {vb.title}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{vb.division} • Date: {vb.date}</p>
                    </div>
                  ),
                },
                {
                  key: 'amount',
                  label: 'Amount',
                  render: (vb) => <span className="mono-num font-semibold">₹{Number(vb.amount || 0).toLocaleString('en-IN')}</span>,
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (vb) => (
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      {vb.status}
                    </span>
                  ),
                },
              ]}
            />
          )}

          {/* PACKAGES & ADDRESSES */}
          {tab === 'packages' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <ModernDataList
                title="Purchased Service Packages"
                rows={packages}
                getRowId={(p) => p.id}
                searchKeys={(p) => p.package?.name || p.packageName || ''}
                columns={[
                  {
                    key: 'pkg',
                    label: 'Package Name',
                    render: (p) => (
                      <div>
                        <p className="font-semibold text-[#1E293B] m-0">{p.package?.name || p.packageName || 'Service Package'}</p>
                        <p className="text-[11px] text-[#64748B] m-0">
                          {p.purchaseNumber || 'ACTIVE'} • Used {p.usedServices ?? 0} of {p.totalServices ?? 1}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: 'status',
                    label: 'Remaining',
                    render: (p) => (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                        {p.remainingServices ?? 0} Left
                      </span>
                    ),
                  },
                ]}
              />

              <ModernDataList
                title="Saved Delivery & Visit Addresses"
                rows={addresses}
                getRowId={(ad) => ad.id}
                searchKeys={(ad) => `${ad.name || ad.label || ''} ${ad.street || ''} ${ad.area || ''} ${ad.pincode || ''}`}
                headerRight={
                  <button
                    type="button"
                    onClick={() => setModalOpen('address')}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-medium text-white border-0 cursor-pointer"
                  >
                    <Plus size={13} /> Add Address
                  </button>
                }
                columns={[
                  {
                    key: 'addr',
                    label: 'Delivery Address',
                    render: (ad) => (
                      <div>
                        <p className="font-semibold text-[#1E293B] m-0">
                          {ad.name || ad.label || 'Saved Address'}{' '}
                          {ad.isDefault && <span className="text-[10px] text-emerald-700 font-semibold">(Default)</span>}
                        </p>
                        <p className="text-[11px] text-[#64748B] m-0">{formatAddressLine(ad)}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'del',
                    label: 'Manage',
                    align: 'right',
                    render: (ad) => (
                      <button
                        type="button"
                        onClick={() => { customerService.deleteAddress(ad.id).then(loadPortal); }}
                        className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                        title="Remove address"
                      >
                        <Trash2 size={14} />
                      </button>
                    ),
                  },
                ]}
              />
            </div>
          )}

          {/* ACADEMY COURSES */}
          {tab === 'training' && (
            <ModernDataList
              title="Skill & Career Training Programs"
              subtitle="Beauty Parlour Academy, Computer Institute & Software Internships"
              rows={courseFilter === 'ALL' ? courses : courses.filter((c) => c.vertical === courseFilter)}
              getRowId={(c) => c.id}
              searchKeys={(c) => `${c.name || ''} ${c.vertical || ''}`}
              headerRight={
                <div className="flex flex-wrap gap-1.5">
                  {(['ALL', 'PARLOUR', 'COMPUTER', 'SOFTWARE'] as const).map((trk) => (
                    <button
                      key={trk}
                      type="button"
                      onClick={() => setCourseFilter(trk)}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium border cursor-pointer ${
                        courseFilter === trk ? 'border-[#4F46E5] bg-[#4F46E5] text-white' : 'border-[#E2E8F0] bg-white text-[#64748B]'
                      }`}
                    >
                      {trk}
                    </button>
                  ))}
                </div>
              }
              columns={[
                {
                  key: 'course',
                  label: 'Course & Track',
                  render: (c) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{c.name}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{c.vertical} • {c.duration} Months • {c.totalClasses} Sessions</p>
                    </div>
                  ),
                },
                {
                  key: 'fee',
                  label: 'Course Fee',
                  render: (c) => <span className="mono-num font-semibold">₹{Number(c.fee || 0).toLocaleString('en-IN')}</span>,
                },
                {
                  key: 'act',
                  label: 'Enroll',
                  align: 'right',
                  render: (c) => (
                    <button
                      type="button"
                      onClick={async () => {
                        await customerService.createRequest({
                          requestType: 'TRAINING_INQUIRY',
                          subject: `Course Inquiry: ${c.name}`,
                          description: `Interested in ${c.vertical} course "${c.name}" (₹${c.fee}).`,
                        });
                        setMsg(`Admission request sent for "${c.name}"!`);
                        loadPortal();
                      }}
                      className="rounded-lg bg-[#4F46E5] px-3 py-1.5 text-[11px] font-medium text-white border-0 cursor-pointer"
                    >
                      Apply Now
                    </button>
                  ),
                },
              ]}
            />
          )}

          {/* SUPPORT TICKETS & SERVICE INQUIRIES */}
          {tab === 'requests' && (
            <div className="space-y-4">
              <ModernDataList
                title="All-Vertical Service Inquiries & Callback Requests"
                rows={inquiries}
                getRowId={(iq) => iq.id}
                searchKeys={(iq) => `${iq.serviceType || ''} ${iq.serviceName || ''} ${iq.inquiryNumber || ''}`}
                headerRight={
                  <button
                    type="button"
                    onClick={() => setModalOpen('inquiry')}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white border-0 cursor-pointer"
                  >
                    <Plus size={13} /> Request Service Callback
                  </button>
                }
                columns={[
                  {
                    key: 'srv',
                    label: 'Service Division & Requirement',
                    render: (iq) => (
                      <div>
                        <p className="font-semibold text-[#1E293B] m-0">{iq.inquiryNumber || 'INQ'} • {iq.serviceName}</p>
                        <p className="text-[11px] text-[#64748B] m-0">{iq.serviceType?.toUpperCase()} • {iq.notes || 'Callback requested'}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    render: (iq) => (
                      <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                        {iq.status || 'NEW'}
                      </span>
                    ),
                  },
                ]}
              />

              <ModernDataList
                title="Support & Customization Tickets"
                rows={requests}
                getRowId={(r) => r.id}
                searchKeys={(r) => `${r.ticketNumber || ''} ${r.subject || ''} ${r.status || ''}`}
                headerRight={
                  <button
                    type="button"
                    onClick={() => setModalOpen('ticket')}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#1E293B] cursor-pointer"
                  >
                    <Plus size={13} /> New Support Ticket
                  </button>
                }
                columns={[
                  {
                    key: 'ticket',
                    label: 'Ticket & Subject',
                    render: (r) => (
                      <div>
                        <p className="font-semibold text-[#1E293B] m-0">{r.ticketNumber || 'TICKET'} • {r.subject}</p>
                        <p className="text-[11px] text-[#64748B] m-0">{r.description}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    render: (r) => (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                        {r.status || 'OPEN'}
                      </span>
                    ),
                  },
                ]}
              />
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <ModernModal open={modalOpen === 'inquiry'} onClose={() => setModalOpen(null)} title="Request Service or Callback Across All 9 Verticals">
        <form onSubmit={submitServiceCallback} className="space-y-3">
          <select
            value={inqForm.serviceType}
            onChange={(e) => setInqForm({ ...inqForm, serviceType: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          >
            {ALL_SERVICE_VERTICALS.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Specific Service / Product / Requirement *"
            value={inqForm.serviceName}
            onChange={(e) => setInqForm({ ...inqForm, serviceName: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          />
          <textarea
            rows={3}
            placeholder="Preferred date, address or custom questions..."
            value={inqForm.notes}
            onChange={(e) => setInqForm({ ...inqForm, notes: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          />
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Submit Request to Kashi Desk
          </button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'ticket'} onClose={() => setModalOpen(null)} title="Submit Support Ticket">
        <form onSubmit={submitSupport} className="space-y-3">
          <input
            required
            placeholder="Subject (e.g. Reschedule bridal trial) *"
            value={reqForm.subject}
            onChange={(e) => setReqForm({ ...reqForm, subject: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
          />
          <textarea
            rows={3}
            placeholder="Details..."
            value={reqForm.description}
            onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
          />
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Send Ticket
          </button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'address'} onClose={() => setModalOpen(null)} title="Add Saved Delivery Address">
        <form onSubmit={addAddress} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Label (Home/Office)"
              value={addrForm.name}
              onChange={(e) => setAddrForm({ ...addrForm, name: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
            <input
              placeholder="House / Flat No."
              value={addrForm.houseFlat}
              onChange={(e) => setAddrForm({ ...addrForm, houseFlat: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
          </div>
          <input
            required
            placeholder="Street / Colony Address *"
            value={addrForm.street}
            onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              placeholder="Area (e.g. Sarnath)"
              value={addrForm.area}
              onChange={(e) => setAddrForm({ ...addrForm, area: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
            <input
              placeholder="City"
              value={addrForm.city}
              onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
            <input
              placeholder="Pincode"
              value={addrForm.pincode}
              onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
            />
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Save Address
          </button>
        </form>
      </ModernModal>

      <ModernModal open={modalOpen === 'profile'} onClose={() => setModalOpen(null)} title="Update Profile Details">
        <form onSubmit={saveProfile} className="space-y-3">
          <input
            required
            placeholder="Full Name *"
            value={profForm.name}
            onChange={(e) => setProfForm({ ...profForm, name: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={profForm.email}
            onChange={(e) => setProfForm({ ...profForm, email: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
          />
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Save Profile
          </button>
        </form>
      </ModernModal>
    </div>
  );
}
