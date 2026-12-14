'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  BadgePercent,
  CheckCircle2,
  ExternalLink,
  Folder,
  Gift,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquarePlus,
  Moon,
  Package,
  Plus,
  Search,
  ShoppingBag,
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

type CustomerTab = 'overview' | 'orders' | 'bookings' | 'wishlist' | 'packages' | 'offers' | 'requests';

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

function isCompletedStatus(status?: string): boolean {
  return /^(CLOSED|COMPLETE|COMPLETED|DONE|FULFILLED|RESOLVED|DELIVERED|CANCELLED|REJECTED)$/i.test(
    String(status || '').replace(/[\s-]+/g, '_'),
  );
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
  const [offers, setOffers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [requestFilter, setRequestFilter] = useState<'ALL' | 'OPEN' | 'COMPLETED'>('ALL');
  const [tab, setTab] = useState<CustomerTab>('overview');
  const [quickQuery, setQuickQuery] = useState('');
  const [liveTokenInfo, setLiveTokenInfo] = useState<{ currentServing: string | null } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);

  const [modalOpen, setModalOpen] = useState<null | 'ticket' | 'inquiry' | 'address' | 'profile' | 'wishlist'>(null);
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
  const [wishForm, setWishForm] = useState({ itemType: 'parlour', title: '', description: '', url: '' });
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
    const [res, offerRes, pkgRes, addrRes, reqRes, wishRes] = await Promise.allSettled([
      customerService.getDashboard(),
      publicService.getOffers(),
      customerService.getPackages(),
      customerService.getAddresses(),
      customerService.getRequests(),
      customerService.getWishlist(),
    ]);
    if (offerRes.status === 'fulfilled') {
      setOffers(Array.isArray(offerRes.value?.data?.offers) ? offerRes.value.data.offers : []);
      setCoupons(Array.isArray(offerRes.value?.data?.coupons) ? offerRes.value.data.coupons : []);
    }
    if (pkgRes.status === 'fulfilled') setPackages(Array.isArray(pkgRes.value?.data) ? pkgRes.value.data : []);
    if (addrRes.status === 'fulfilled') setAddresses(Array.isArray(addrRes.value?.data) ? addrRes.value.data : []);
    if (reqRes.status === 'fulfilled') setRequests(Array.isArray(reqRes.value?.data) ? reqRes.value.data : []);
    if (wishRes.status === 'fulfilled') setWishlist(Array.isArray(wishRes.value?.data) ? wishRes.value.data : []);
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

  async function addWishlistItem(e: React.FormEvent) {
    e.preventDefault();
    if (!wishForm.title.trim()) return;
    await customerService.addWishlistItem(wishForm);
    setWishForm({ itemType: 'parlour', title: '', description: '', url: '' });
    setModalOpen(null);
    setMsg('Saved to your wishlist.');
    loadPortal();
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = quickQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('order') || q.includes('solar') || q.includes('ac') || q.includes('bill') || q.includes('invoice')) {
      setTab('orders');
    } else if (q.includes('wish') || q.includes('save') || q.includes('favorite')) {
      setTab('wishlist');
    } else if (
      ['book', 'parlour', 'bridal', 'salon', 'slot', 'event', 'car', 'vehicle', 'plot', 'rent', 'house', 'property', 'repair', 'solar', 'construction', 'software', 'video', 'photo']
        .some((keyword) => q.includes(keyword))
    ) {
      setTab('bookings');
    } else if (q.includes('offer') || q.includes('coupon') || q.includes('discount')) {
      setTab('offers');
    } else if (q.includes('addr') || q.includes('pack')) {
      setTab('packages');
    } else {
      setTab('orders');
    }
  }

  const appointments: any[] = Array.isArray(dash?.appointments) ? dash.appointments : [];
  const bills: any[] = Array.isArray(dash?.bills) ? dash.bills : [];
  const electronicsOrders: any[] = Array.isArray(dash?.electronicsOrders) ? dash.electronicsOrders : [];
  const verticalBookings: any[] = Array.isArray(dash?.verticalBookings) ? dash.verticalBookings : [];
  const inquiries: any[] = Array.isArray(dash?.inquiries) ? dash.inquiries : [];
  const allBookings: any[] = [
    ...appointments.map((a) => ({
      id: `appointment-${a.id}`,
      division: 'PARLOUR',
      ref: a.tokenDisplay || a.appointmentNumber,
      title: Array.isArray(a.servicesJson)
        ? a.servicesJson.map((service: any) => service.name || service.serviceName).filter(Boolean).join(', ') || 'Service appointment'
        : 'Service appointment',
      date: `${a.date || ''} ${a.scheduledStartTime || ''}`.trim(),
      amount: Number(a.totalAmount || 0),
      paidAmount: Number(a.paidAmount || 0),
      dueAmount: Math.max(0, Number(a.totalAmount || 0) - Number(a.paidAmount || 0)),
      status: a.queueStatus || a.status || 'CONFIRMED',
      details: [a.branch?.name, a.staff?.name ? `Staff: ${a.staff.name}` : ''].filter(Boolean).join(' • '),
    })),
    ...verticalBookings,
    ...electronicsOrders.map((order) => ({
      id: `order-${order.id}`,
      division: 'PRODUCT ORDER',
      ref: order.orderNumber,
      title: Array.isArray(order.items)
        ? order.items.map((item: any) => item.name).filter(Boolean).join(', ') || 'Product order'
        : 'Product order',
      date: order.createdAt,
      amount: Number(order.grandTotal || 0),
      paidAmount: Number(order.paidAmount || 0),
      dueAmount: Number(order.dueAmount || 0),
      status: order.orderStatus || 'CONFIRMED',
      details: order.shippingAddress || '',
    })),
  ].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  const appointmentPaymentsNotBilled = appointments.reduce(
    (sum: number, appointment: any) =>
      bills.some((bill: any) => bill.appointmentId === appointment.id) ? sum : sum + Number(appointment.paidAmount || 0),
    0,
  );
  const totalPaid =
    bills.reduce((sum: number, b: any) => sum + Number(b.paidAmount || 0), 0) +
    electronicsOrders.reduce((sum: number, o: any) => sum + Number(o.paidAmount || 0), 0) +
    appointmentPaymentsNotBilled +
    verticalBookings.reduce((sum: number, v: any) => sum + Number(v.paidAmount || 0), 0);
  const totalDue =
    bills.reduce((sum: number, bill: any) => sum + Number(bill.balanceAmount || 0), 0) +
    electronicsOrders.reduce((sum: number, order: any) => sum + Number(order.dueAmount || 0), 0) +
    appointments.reduce(
      (sum: number, appointment: any) =>
        bills.some((bill: any) => bill.appointmentId === appointment.id)
          ? sum
          : sum + Math.max(0, Number(appointment.totalAmount || 0) - Number(appointment.paidAmount || 0)),
      0,
    ) +
    verticalBookings.reduce((sum: number, booking: any) => sum + Number(booking.dueAmount || 0), 0);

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
        { id: 'orders', label: 'Bills & Product Orders', icon: Package },
        { id: 'bookings', label: 'All Service Bookings', icon: Calendar },
        { id: 'packages', label: 'Addresses & Packages', icon: MapPin },
        { id: 'wishlist', label: 'Wishlist', icon: Heart },
      ],
    },
    {
      id: 'offers',
      title: 'Offers',
      items: [{ id: 'offers', label: 'Offers & Coupons', icon: BadgePercent }],
    },
    {
      id: 'help',
      title: 'Support & Callbacks',
      items: [
        { id: 'requests', label: 'Requests & Inquiries', icon: MessageSquarePlus },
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
        ? 'Bills, Payments & Product Orders'
        : tab === 'bookings'
          ? 'All Bookings Across Every Service'
          : tab === 'wishlist'
            ? 'Services & Products Saved for Later'
            : tab === 'offers'
              ? 'Offers & Coupons'
            : tab === 'packages'
              ? 'Saved Delivery Addresses & Service Packages'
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

        </div>

        {/* Bottom Identity & Profile Trigger */}
        <div className="shrink-0" style={{ paddingTop: '12px', borderTop: `1px solid ${sidebarBorder}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: tab === 'overview' ? 'space-between' : 'flex-end', padding: '0 4px' }}>
            {tab === 'overview' && (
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
            )}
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
          {tab === 'overview' && (
            <>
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
                {appointments.length > 0
                  ? `Next parlour queue: ${liveTokenInfo?.currentServing || 'Check your booking status'}`
                  : 'Manage bookings and requests across all our services'}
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
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: 'All Bookings', value: allBookings.length, onClick: () => setTab('bookings') },
              { label: 'Bills & Product Orders', value: electronicsOrders.length + bills.length, onClick: () => setTab('orders') },
              { label: 'Total Paid Volume', value: `₹${totalPaid.toLocaleString('en-IN')}`, onClick: () => setTab('orders') },
              { label: 'Outstanding Balance', value: `₹${totalDue.toLocaleString('en-IN')}`, onClick: () => setTab('orders') },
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
            </>
          )}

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
                    title: 'Bills & Product Orders',
                    desc: `${bills.length} service bills • ${electronicsOrders.length} product orders`,
                    icon: Package,
                    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200',
                  },
                  {
                    id: 'bookings' as CustomerTab,
                    title: 'All Service Bookings',
                    desc: `${allBookings.length} bookings across appointments, events, property, vehicles and more`,
                    icon: Calendar,
                    accent: 'text-rose-600 bg-rose-50 border-rose-200',
                  },
                  {
                    id: 'wishlist' as CustomerTab,
                    title: 'Your Wishlist',
                    desc: `${wishlist.length} services, products or properties saved for later`,
                    icon: Heart,
                    accent: 'text-amber-600 bg-amber-50 border-amber-200',
                  },
                  {
                    id: 'packages' as CustomerTab,
                    title: 'Addresses & Packages',
                    desc: `${addresses.length} saved Varanasi addresses • ${packages.length} active value packs`,
                    icon: MapPin,
                    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200',
                  },
                  {
                    id: 'offers' as CustomerTab,
                    title: 'Offers & Coupons',
                    desc: `${offers.length + coupons.length} current promotions available`,
                    icon: BadgePercent,
                    accent: 'text-sky-600 bg-sky-50 border-sky-200',
                  },
                  {
                    id: 'requests' as CustomerTab,
                    title: '24×7 Support & Callbacks',
                    desc: `${inquiries.length + requests.length} service inquiries and support tickets`,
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

              <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1E293B] m-0">Offers for You</h3>
                    <button
                      type="button"
                      onClick={() => setTab('offers')}
                      className="border-0 bg-transparent text-xs font-semibold text-[#4F46E5] cursor-pointer"
                    >
                      View all offers →
                    </button>
                  </div>
                  {offers.length + coupons.length === 0 ? (
                    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs text-[#64748B]">
                      No current offers. Please check back soon for new promotions.
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[...offers, ...coupons].slice(0, 3).map((offer) => {
                        const discount = Number(offer.discountValue || 0);
                        const isPercentage = String(offer.discountType || '').toLowerCase().includes('percent');
                        return (
                          <article key={offer.id || offer.code || offer.name} className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-[#1E293B] m-0">{offer.name || offer.code}</p>
                                <p className="mt-1 text-xs text-[#64748B] m-0">{offer.description || 'Special offer available now.'}</p>
                              </div>
                              <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                                {isPercentage ? `${discount}% OFF` : `₹${discount.toLocaleString('en-IN')} OFF`}
                              </span>
                            </div>
                            {offer.code && <p className="mt-3 text-[11px] font-semibold text-[#4F46E5] m-0">Code: {offer.code}</p>}
                          </article>
                        );
                      })}
                    </div>
                  )}
              </section>

              {/* Saved addresses and latest bookings */}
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
                    <h3 className="text-sm font-semibold text-[#1E293B] m-0">Upcoming & Recent Bookings</h3>
                    <Link href="/book" className="text-xs font-semibold text-[#4F46E5] no-underline">
                      + Book a Service
                    </Link>
                  </div>
                  <div className="mt-3 space-y-2">
                    {allBookings.length === 0 ? (
                      <p className="text-xs text-[#64748B] m-0">No bookings yet. Explore a service to get started.</p>
                    ) : (
                      allBookings.slice(0, 3).map((booking) => (
                        <div key={booking.id} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                          <div>
                            <div className="font-semibold text-[#1E293B]">{booking.title}</div>
                            <div className="text-[11px] text-[#64748B]">{booking.division} • {booking.date || 'Date to be confirmed'}</div>
                            {booking.details && <div className="text-[11px] text-[#64748B]">{booking.details}</div>}
                          </div>
                          <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                            {String(booking.status || 'REQUESTED').replace(/_/g, ' ')}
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
                    Product Orders ({electronicsOrders.length})
                  </h2>
                  <p className="text-xs text-[#64748B] m-0">Order status, delivery, payment and installation details</p>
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
                title="Bills & Invoices"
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
                    key: 'amount',
                    label: 'Total / Paid / Due',
                    render: (b) => (
                      <div className="text-xs">
                        <div className="font-semibold text-[#1E293B]">Total ₹{Number(b.grandTotal || 0).toLocaleString('en-IN')}</div>
                        <div className="text-[11px] text-emerald-700">Paid ₹{Number(b.paidAmount || 0).toLocaleString('en-IN')}</div>
                        {Number(b.balanceAmount || 0) > 0 && (
                          <div className="text-[11px] font-semibold text-rose-600">Due ₹{Number(b.balanceAmount).toLocaleString('en-IN')}</div>
                        )}
                      </div>
                    ),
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

          {/* ALL BOOKINGS ACROSS CUSTOMER SERVICES */}
          {tab === 'bookings' && (
            <ModernDataList
              title={`All Service Bookings (${allBookings.length})`}
              subtitle="Track appointments, products, events, vehicles, property, repairs, solar and other services."
              rows={allBookings}
              getRowId={(booking) => booking.id}
              searchKeys={(booking) => `${booking.division || ''} ${booking.ref || ''} ${booking.title || ''} ${booking.details || ''} ${booking.status || ''}`}
              headerRight={
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white no-underline"
                >
                  <Plus size={13} /> Explore Services
                </Link>
              }
              columns={[
                {
                  key: 'booking',
                  label: 'Service & Booking',
                  render: (booking) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{booking.title || 'Service booking'}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{booking.division} • {booking.ref || 'Reference pending'}</p>
                      {booking.details && <p className="text-[11px] text-[#64748B] m-0">{booking.details}</p>}
                    </div>
                  ),
                },
                {
                  key: 'date',
                  label: 'Date / Period',
                  render: (booking) => (
                    <span className="text-xs">
                      {booking.date || 'To be confirmed'}
                      {booking.endDate ? ` – ${booking.endDate}` : ''}
                    </span>
                  ),
                },
                {
                  key: 'payment',
                  label: 'Amount & Payment',
                  render: (booking) => (
                    <div className="text-xs">
                      <div className="font-semibold text-[#1E293B]">
                        {booking.amountLabel ? `${booking.amountLabel}: ` : ''}
                        ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
                      </div>
                      {booking.paidAmount !== null && booking.paidAmount !== undefined && (
                        <div className="text-[11px] text-[#64748B]">
                          Paid ₹{Number(booking.paidAmount || 0).toLocaleString('en-IN')}
                          {booking.dueAmount !== null && booking.dueAmount !== undefined && Number(booking.dueAmount) > 0 && (
                            <span className="font-semibold text-rose-600"> • Due ₹{Number(booking.dueAmount).toLocaleString('en-IN')}</span>
                          )}
                        </div>
                      )}
                      {booking.paymentMode && <div className="text-[11px] text-[#64748B]">{booking.paymentMode}</div>}
                    </div>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (booking) => (
                    <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      {String(booking.status || 'REQUESTED').replace(/_/g, ' ')}
                    </span>
                  ),
                },
              ]}
            />
          )}

          {tab === 'wishlist' && (
            <ModernDataList
              title={`Your Wishlist (${wishlist.length})`}
              subtitle="Keep products, services, properties and other items together to revisit later."
              rows={wishlist}
              getRowId={(item) => item.id}
              searchKeys={(item) => `${item.itemType || ''} ${item.title || ''} ${item.description || ''}`}
              headerRight={
                <button
                  type="button"
                  onClick={() => setModalOpen('wishlist')}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white border-0 cursor-pointer"
                >
                  <Plus size={13} /> Save an Item
                </button>
              }
              columns={[
                {
                  key: 'item',
                  label: 'Saved Item',
                  render: (item) => (
                    <div>
                      <p className="font-semibold text-[#1E293B] m-0">{item.title}</p>
                      <p className="text-[11px] text-[#64748B] m-0">{String(item.itemType || 'SERVICE').replace(/_/g, ' ')}</p>
                      {item.description && <p className="text-[11px] text-[#64748B] m-0">{item.description}</p>}
                      {item.url && <p className="text-[11px] text-[#4F46E5] break-all m-0">{item.url}</p>}
                    </div>
                  ),
                },
                {
                  key: 'saved',
                  label: 'Saved',
                  render: (item) => <span className="text-xs">{item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : '—'}</span>,
                },
                {
                  key: 'remove',
                  label: 'Remove',
                  align: 'right',
                  render: (item) => (
                    <button
                      type="button"
                      onClick={async () => {
                        await customerService.deleteWishlistItem(item.id);
                        loadPortal();
                      }}
                      className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={14} />
                    </button>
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

          {tab === 'offers' && (
            <div className="space-y-5">
              <section className="space-y-3">
                <div>
                  <h2 className="text-base font-semibold text-[#1E293B] m-0">Current Offers ({offers.length})</h2>
                  <p className="text-xs text-[#64748B] m-0">Promotions available across our services.</p>
                </div>
                {offers.length === 0 ? (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center">
                    <Gift className="mx-auto text-[#94A3B8]" size={24} />
                    <p className="mt-2 text-sm font-medium text-[#1E293B]">No current offers</p>
                    <p className="text-xs text-[#64748B] m-0">Please check back soon for new promotions.</p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {offers.map((offer) => {
                      const discount = Number(offer.discountValue || 0);
                      const isPercentage = String(offer.discountType || '').toLowerCase().includes('percent');
                      return (
                        <article key={offer.id} className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-semibold text-[#1E293B] m-0">{offer.name}</h3>
                              <p className="mt-1 text-xs text-[#64748B] m-0">{offer.description || 'Special offer available now.'}</p>
                            </div>
                            <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                              {isPercentage ? `${discount}% OFF` : `₹${discount.toLocaleString('en-IN')} OFF`}
                            </span>
                          </div>
                          {Number(offer.minimumAmount || 0) > 0 && (
                            <p className="mt-3 text-[11px] text-[#64748B] m-0">Minimum purchase: ₹{Number(offer.minimumAmount).toLocaleString('en-IN')}</p>
                          )}
                          {offer.validUntil && (
                            <p className="mt-1 text-[11px] text-[#64748B] m-0">
                              Valid until {new Date(offer.validUntil).toLocaleDateString('en-IN')}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {coupons.length > 0 && (
                <section className="space-y-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#1E293B] m-0">Coupons ({coupons.length})</h2>
                    <p className="text-xs text-[#64748B] m-0">Use a coupon code when making an eligible purchase.</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {coupons.map((coupon) => {
                      const discount = Number(coupon.discountValue || 0);
                      const isPercentage = String(coupon.discountType || '').toLowerCase().includes('percent');
                      return (
                        <article key={coupon.id || coupon.code} className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="rounded-lg border border-dashed border-indigo-300 bg-white px-3 py-1.5 font-mono text-sm font-bold text-indigo-800">
                              {coupon.code}
                            </span>
                            <span className="text-xs font-bold text-indigo-700">
                              {isPercentage ? `${discount}% OFF` : `₹${discount.toLocaleString('en-IN')} OFF`}
                            </span>
                          </div>
                          <p className="mt-3 text-xs text-[#64748B] m-0">{coupon.description || 'Apply at checkout.'}</p>
                          {Number(coupon.minimumAmount || 0) > 0 && (
                            <p className="mt-2 text-[11px] text-[#64748B] m-0">Minimum purchase: ₹{Number(coupon.minimumAmount).toLocaleString('en-IN')}</p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* SUPPORT TICKETS & SERVICE INQUIRIES */}
          {tab === 'requests' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-3">
                <div>
                  <p className="text-sm font-semibold text-[#1E293B] m-0">Requests & Support</p>
                  <p className="text-[11px] text-[#64748B] m-0">Review new, in-progress and completed requests.</p>
                </div>
                <div className="flex gap-1.5">
                  {(['ALL', 'OPEN', 'COMPLETED'] as const).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setRequestFilter(filter)}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium border cursor-pointer ${
                        requestFilter === filter ? 'border-[#4F46E5] bg-[#4F46E5] text-white' : 'border-[#E2E8F0] bg-white text-[#64748B]'
                      }`}
                    >
                      {filter === 'OPEN' ? 'Active' : filter === 'COMPLETED' ? 'Completed' : 'All'}
                    </button>
                  ))}
                </div>
              </div>
              <ModernDataList
                title="All-Vertical Service Inquiries & Callback Requests"
                rows={inquiries.filter((iq) => requestFilter === 'ALL' || (requestFilter === 'COMPLETED' ? isCompletedStatus(iq.status) : !isCompletedStatus(iq.status)))}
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
                rows={requests.filter((request) => requestFilter === 'ALL' || (requestFilter === 'COMPLETED' ? isCompletedStatus(request.status) : !isCompletedStatus(request.status)))}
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

      <ModernModal open={modalOpen === 'wishlist'} onClose={() => setModalOpen(null)} title="Save an Item to Your Wishlist">
        <form onSubmit={addWishlistItem} className="space-y-3">
          <select
            value={wishForm.itemType}
            onChange={(e) => setWishForm({ ...wishForm, itemType: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          >
            {ALL_SERVICE_VERTICALS.map((vertical) => (
              <option key={vertical.value} value={vertical.value}>{vertical.label}</option>
            ))}
            <option value="other">Other product or service</option>
          </select>
          <input
            required
            placeholder="Product, service or property name *"
            value={wishForm.title}
            onChange={(e) => setWishForm({ ...wishForm, title: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          />
          <textarea
            rows={3}
            placeholder="Details or notes (optional)"
            value={wishForm.description}
            onChange={(e) => setWishForm({ ...wishForm, description: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          />
          <input
            type="url"
            placeholder="Link (optional)"
            value={wishForm.url}
            onChange={(e) => setWishForm({ ...wishForm, url: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs"
          />
          <button type="submit" className="w-full rounded-xl bg-[#4F46E5] border-0 py-2.5 text-xs font-semibold text-white cursor-pointer">
            Save to Wishlist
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
