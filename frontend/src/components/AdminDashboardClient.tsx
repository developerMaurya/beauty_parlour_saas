'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Armchair,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Code2,
  ExternalLink,
  Folder,
  FolderTree,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Receipt,
  RefreshCw,
  Scissors,
  ShoppingBag,
  Sparkles,
  Sun,
  Tag,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { invalidateApiCache } from '@/lib/api';
import { useAuth } from '@/components/Providers';
import { AdminParlourWorkspace, type ParlourTabKey } from '@/components/admin/AdminParlourWorkspace';
import { AdminEventsWorkspace, type EventTabKey } from '@/components/admin/AdminEventsWorkspace';
import { AdminSoftwareWorkspace, type SoftwareTabKey } from '@/components/admin/AdminSoftwareWorkspace';
import { AdminPlottingWorkspace, type PlottingTabKey } from '@/components/admin/AdminPlottingWorkspace';
import { AdminRentWorkspace, type RentTabKey } from '@/components/admin/AdminRentWorkspace';
import { AdminOtherWorkspace, type OtherTabKey } from '@/components/admin/AdminOtherWorkspace';
import { AdminBuildingWorkspace, type BuildingTabKey } from '@/components/admin/AdminBuildingWorkspace';

type AdminTab = 'overview' | ParlourTabKey | EventTabKey | SoftwareTabKey | PlottingTabKey | RentTabKey | OtherTabKey | BuildingTabKey;

const VALID_ADMIN_TABS: AdminTab[] = [
  'overview',
  'parlour-dashboard',
  'parlour-categories',
  'parlour-packages',
  'parlour-services',
  'parlour-offers',
  'parlour-products',
  'parlour-sell',
  'parlour-customers',
  'parlour-bills',
  'parlour-inquiries',
  'parlour-gallery',
  'parlour-accessories',
  'parlour-purchases',
  'events-dashboard',
  'events-catalog',
  'events-packages',
  'events-customers',
  'events-bookings',
  'events-inquiries',
  'events-gallery',
  'software-dashboard',
  'software-projects',
  'software-customers',
  'software-inquiries',
  'plotting-dashboard',
  'plotting-plots',
  'plotting-bookings',
  'plotting-masters',
  'plotting-customers',
  'plotting-inquiries',
  'rent-dashboard',
  'rent-halls',
  'rent-leases',
  'rent-bills',
  'rent-applications',
  'other-inquiries',
  'other-customers',
  'other-websites',
  'building-items',
  'building-rentals',
  'building-customers',
  'building-inquiries',
];

export function AdminDashboardClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [msg, setMsg] = useState('');
  const [openParlourMenu, setOpenParlourMenu] = useState(true);
  const [openEventsMenu, setOpenEventsMenu] = useState(true);
  const [openSoftwareMenu, setOpenSoftwareMenu] = useState(true);
  const [openPlottingMenu, setOpenPlottingMenu] = useState(true);
  const [openRentMenu, setOpenRentMenu] = useState(true);
  const [openOtherMenu, setOpenOtherMenu] = useState(true);
  const [openBuildingMenu, setOpenBuildingMenu] = useState(true);

  const [rentHalls, setRentHalls] = useState<any[]>([]);
  const [rentLeases, setRentLeases] = useState<any[]>([]);
  const [rentApplications, setRentApplications] = useState<any[]>([]);

  const [overview, setOverview] = useState<any>(null);
  const [parlourDash, setParlourDash] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [galleryItems, setGalleryItems] = useState<any[]>([]);
  const [accessories, setAccessories] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);

  const [eventCatalog, setEventCatalog] = useState<any[]>([]);
  const [eventBookings, setEventBookings] = useState<any[]>([]);
  const [eventProductions, setEventProductions] = useState<any[]>([]);
  const [eventMedia, setEventMedia] = useState<any[]>([]);

  const [softwareProjects, setSoftwareProjects] = useState<any[]>([]);
  const [softwareInquiries, setSoftwareInquiries] = useState<any[]>([]);

  const [plottingColonies, setPlottingColonies] = useState<any[]>([]);
  const [plottingBookings, setPlottingBookings] = useState<any[]>([]);
  const [plottingMasters, setPlottingMasters] = useState<{
    categories: string[];
    locations: string[];
    districts: string[];
    states: string[];
    areaTypes: string[];
    amenities: string[];
  }>({
    categories: ['Plot', 'Makan', 'Resale Plot', 'Duplex', 'Commercial Plot'],
    locations: ['Nai Bazzar', 'Sarnath', 'Harhua'],
    districts: ['Varanasi'],
    states: ['Uttar Pradesh'],
    areaTypes: ['Colony', 'City / Shahar', 'Village / Gaon', 'Mixup (Shahar + Gaon)'],
    amenities: [
      'Road Available',
      'Bijli / Electricity',
      'Residential Area',
      'Near Market',
      'Commercial Plot',
      'Boundary Wall',
      'Price Negotiable',
    ],
  });

  const isAdminSession =
    Boolean(user) &&
    (String(user?.userType || '').toUpperCase() === 'ADMIN' ||
      ['TENANT_ADMIN', 'ADMIN', 'OWNER', 'BRANCH_MANAGER', 'MANAGER'].includes(
        String(user?.role || '').toUpperCase(),
      ));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get('tab');
      if (param && VALID_ADMIN_TABS.includes(param as AdminTab)) {
        setTab(param as AdminTab);
      } else {
        setTab('overview');
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  function navigateTab(next: AdminTab) {
    if (typeof window !== 'undefined' && next !== tab) {
      const targetUrl = next === 'overview' ? '/admin' : `/admin?tab=${encodeURIComponent(next)}`;
      window.history.pushState({ adminTab: next }, '', targetUrl);
    }
    setTab(next);
    setDrawerOpen(false);
  }

  useEffect(() => {
    if (!ready) return;
    if (!user || !isAdminSession) {
      router.replace('/admin/login');
      return;
    }
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user, isAdminSession]);

  async function loadAll() {
    try {
      invalidateApiCache('/admin');
      invalidateApiCache('/events');
      invalidateApiCache('/software');
      invalidateApiCache('/plotting');
      const results = await Promise.allSettled([
        adminService.getOverview(),
        adminService.getParlourDashboard(),
        adminService.getParlourCategories(),
        adminService.getParlourServices(),
        adminService.getParlourPackages(),
        adminService.getParlourOffers(),
        adminService.getParlourProducts(),
        adminService.getParlourCustomers(),
        adminService.getParlourBills(),
        adminService.getParlourInquiries(),
        adminService.getParlourGallery(),
        adminService.getParlourAccessories(),
        adminService.getParlourPurchases(),
        verticalsService.getEventCatalog(),
        verticalsService.getEventBookings(),
        verticalsService.getEventProductions(),
        verticalsService.getEventMedia(),
        verticalsService.getSoftwareProjects(),
        verticalsService.getSoftwareInquiries(),
        verticalsService.getColonies(),
        verticalsService.getPlotBookings(),
        verticalsService.getPlottingMasters(),
        verticalsService.getRentalHalls(),
        verticalsService.getRentalLeases(),
        verticalsService.getRentApplications(),
      ]);

      if (results[0].status === 'rejected') {
        const errMsg = String(results[0].reason?.message || '');
        if (/401|403|unauthorized|forbidden/i.test(errMsg)) {
          logout();
          router.replace('/admin/login');
          return;
        }
      }

      const val = (idx: number) =>
        results[idx].status === 'fulfilled' ? (results[idx] as PromiseFulfilledResult<any>).value?.data : null;

      if (val(0)) setOverview(val(0));
      if (val(1)) setParlourDash(val(1));
      setCategories(Array.isArray(val(2)) ? val(2) : []);
      setServices(Array.isArray(val(3)) ? val(3) : []);
      setPackages(Array.isArray(val(4)) ? val(4) : []);
      setOffers(Array.isArray(val(5)) ? val(5) : []);
      setProducts(Array.isArray(val(6)) ? val(6) : []);
      setCustomers(Array.isArray(val(7)) ? val(7) : []);
      setBills(Array.isArray(val(8)) ? val(8) : []);
      setInquiries(Array.isArray(val(9)) ? val(9) : []);
      setGalleryItems(Array.isArray(val(10)) ? val(10) : []);
      setAccessories(Array.isArray(val(11)) ? val(11) : []);
      setPurchases(Array.isArray(val(12)) ? val(12) : []);
      setEventCatalog(Array.isArray(val(13)) ? val(13) : []);
      setEventBookings(Array.isArray(val(14)) ? val(14) : []);
      setEventProductions(Array.isArray(val(15)) ? val(15) : []);
      setEventMedia(Array.isArray(val(16)) ? val(16) : []);
      setSoftwareProjects(Array.isArray(val(17)) ? val(17) : []);
      setSoftwareInquiries(Array.isArray(val(18)) ? val(18) : []);
      setPlottingColonies(Array.isArray(val(19)) ? val(19) : []);
      setPlottingBookings(Array.isArray(val(20)) ? val(20) : []);
      if (val(21)) setPlottingMasters(val(21));
      setRentHalls(Array.isArray(val(22)) ? val(22) : []);
      const leaseRes = val(23);
      setRentLeases(Array.isArray(leaseRes) ? leaseRes : Array.isArray(leaseRes?.leases) ? leaseRes.leases : []);
      setRentApplications(Array.isArray(val(24)) ? val(24) : []);
    } catch {
      // handled gracefully
    }
  }

  if (!ready || !isAdminSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7FB] text-[#0F172A] p-6">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 text-center shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Kashi Service Admin
          </div>
          <div className="mt-1 text-sm font-bold text-[#0F172A]">
            {!ready ? 'Restoring session...' : 'Redirecting to Admin Login...'}
          </div>
        </div>
      </div>
    );
  }

  const sidebarBg = darkTheme ? '#0B1120' : 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)';
  const shellBg = darkTheme ? '#0F172A' : '#F4F7FB';
  const headerBg = darkTheme ? '#162033' : '#FFFFFF';
  const headerBorder = darkTheme ? '#334155' : '#E2E8F0';
  const cardBg = darkTheme ? '#1E293B' : '#FFFFFF';
  const cardBorder = darkTheme ? '#334155' : '#E2E8F0';
  const textPrimary = darkTheme ? '#F1F5F9' : '#0F172A';
  const textSecondary = darkTheme ? '#94A3B8' : '#64748B';

  const stats = overview?.stats || parlourDash?.stats || {};

  const parlourNavItems: Array<{ key: ParlourTabKey; label: string; icon: React.ElementType }> = [
    { key: 'parlour-dashboard', label: 'Parlour Dashboard', icon: Sparkles },
    { key: 'parlour-categories', label: 'Categories', icon: FolderTree },
    { key: 'parlour-packages', label: 'Packages', icon: Layers },
    { key: 'parlour-services', label: 'Services', icon: Scissors },
    { key: 'parlour-offers', label: 'Offers', icon: Tag },
    { key: 'parlour-products', label: 'Products', icon: ShoppingBag },
    { key: 'parlour-sell', label: 'Sell', icon: Wallet },
    { key: 'parlour-customers', label: 'Customers', icon: Users },
    { key: 'parlour-bills', label: 'Bills & Payments', icon: Receipt },
    { key: 'parlour-inquiries', label: 'Inquiries', icon: MessageSquare },
    { key: 'parlour-accessories', label: 'Accessories', icon: Armchair },
    { key: 'parlour-purchases', label: 'Purchase & Repair', icon: ClipboardList },
    { key: 'parlour-gallery', label: 'Gallery', icon: ImageIcon },
  ];

  const eventNavItems: Array<{ key: EventTabKey; label: string; icon: React.ElementType }> = [
    { key: 'events-dashboard', label: 'Events Dashboard', icon: Sparkles },
    { key: 'events-catalog', label: 'Create & Manage Events', icon: Tag },
    { key: 'events-packages', label: 'Event Packages', icon: Layers },
    { key: 'events-customers', label: 'Event Customers', icon: Users },
    { key: 'events-bookings', label: 'Bookings & Spend', icon: Calendar },
    { key: 'events-inquiries', label: 'Event Inquiries', icon: MessageSquare },
    { key: 'events-gallery', label: 'Event Gallery', icon: ImageIcon },
  ];

  const softwareNavItems: Array<{ key: SoftwareTabKey; label: string; icon: React.ElementType }> = [
    { key: 'software-dashboard', label: 'Software Dashboard', icon: Sparkles },
    { key: 'software-projects', label: 'Projects & SaaS', icon: Code2 },
    { key: 'software-customers', label: 'Software Customers', icon: Users },
    { key: 'software-inquiries', label: 'Software Inquiries', icon: MessageSquare },
  ];

  const plottingNavItems: Array<{ key: PlottingTabKey; label: string; icon: React.ElementType }> = [
    { key: 'plotting-dashboard', label: 'Plotting Dashboard', icon: Sparkles },
    { key: 'plotting-plots', label: 'Plots & Makan', icon: Home },
    { key: 'plotting-bookings', label: 'Bayana & Registry', icon: Receipt },
    { key: 'plotting-masters', label: 'Master Entries', icon: FolderTree },
    { key: 'plotting-customers', label: 'Customers', icon: Users },
    { key: 'plotting-inquiries', label: 'Inquiries', icon: MessageSquare },
  ];

  const rentNavItems: Array<{ key: RentTabKey; label: string; icon: React.ElementType }> = [
    { key: 'rent-dashboard', label: 'Rent Dashboard', icon: Sparkles },
    { key: 'rent-halls', label: 'Halls & Rooms', icon: Building2 },
    { key: 'rent-leases', label: 'Tenants & Leases', icon: Receipt },
    { key: 'rent-bills', label: 'Rent & Bijli History', icon: Wallet },
    { key: 'rent-applications', label: 'Rent Inquiries', icon: MessageSquare },
  ];

  const otherNavItems: Array<{ key: OtherTabKey; label: string; icon: React.ElementType }> = [
    { key: 'other-inquiries', label: 'Other Inquiries', icon: MessageSquare },
    { key: 'other-customers', label: 'Other Customers', icon: Users },
    { key: 'other-websites', label: 'Website Builder', icon: Layers },
  ];

  const buildingNavItems: Array<{ key: BuildingTabKey; label: string; icon: React.ElementType }> = [
    { key: 'building-items', label: 'Items (Patra/Balli/Ply)', icon: ClipboardList },
    { key: 'building-rentals', label: 'Rent Out & Returns', icon: Receipt },
    { key: 'building-customers', label: 'Customers', icon: Users },
    { key: 'building-inquiries', label: 'Consultation Inquiries', icon: MessageSquare },
  ];

  const pageTitle =
    tab === 'overview'
      ? 'Master Admin Dashboard'
      : parlourNavItems.find((i) => i.key === tab)?.label ||
        eventNavItems.find((i) => i.key === tab)?.label ||
        softwareNavItems.find((i) => i.key === tab)?.label ||
        plottingNavItems.find((i) => i.key === tab)?.label ||
        rentNavItems.find((i) => i.key === tab)?.label ||
        otherNavItems.find((i) => i.key === tab)?.label ||
        buildingNavItems.find((i) => i.key === tab)?.label ||
        'Kashi Admin';

  return (
    <div
      className={`kashi-admin-shell flex min-h-screen lg:h-screen lg:overflow-hidden transition-colors ${darkTheme ? 'kashi-admin-dark' : ''}`}
      style={{ background: shellBg, color: textPrimary }}
    >
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 55 }}
        />
      )}

      {/* Clean Left Sidebar */}
      <aside
        className={`portal-sidebar-drawer lg:h-screen lg:overflow-hidden flex flex-col justify-between shrink-0 ${drawerOpen ? 'drawer-open' : ''}`}
        style={{
          width: '256px',
          background: sidebarBg,
          color: '#F1F5F9',
          borderRight: '1px solid rgba(255,255,255,0.08)',
          padding: '1rem 0.85rem',
        }}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-white px-1.5 py-1 flex items-center justify-center">
                <img src="/kashi-logo.png" alt="Kashi" className="h-6 w-auto object-contain" />
              </div>
              <div>
                <div className="text-[13px] font-bold text-white leading-tight">Kashi Service</div>
                <div className="text-[10px] font-semibold text-slate-400 tracking-wide">ADMIN PANEL</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="show-on-tablet-down-inline rounded-lg bg-white/10 border-0 p-1.5 text-white cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            <button
              type="button"
              onClick={() => navigateTab('overview')}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '9px 11px',
                borderRadius: '10px',
                border: 'none',
                background: tab === 'overview' ? '#4F46E5' : 'rgba(255,255,255,0.06)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <LayoutDashboard size={15} />
              <span>Master Dashboard</span>
            </button>

            <div>
              <button
                type="button"
                onClick={() => setOpenParlourMenu((p) => !p)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 11px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: tab.startsWith('parlour-') ? 'rgba(79, 70, 229, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder size={14} color="#818CF8" /> Beauty Parlour
                </span>
                {openParlourMenu ? <ChevronDown size={14} color="#94A3B8" /> : <ChevronRight size={14} color="#94A3B8" />}
              </button>

              {openParlourMenu && (
                <div className="mt-1.5 flex flex-col gap-1 pl-2">
                  {parlourNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: active ? '#4F46E5' : 'transparent',
                          color: active ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '12px',
                          fontWeight: active ? 600 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenEventsMenu((p) => !p)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 11px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: tab.startsWith('events-') ? 'rgba(79, 70, 229, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder size={14} color="#FBBF24" /> Jay Gurudev Events
                </span>
                {openEventsMenu ? <ChevronDown size={14} color="#94A3B8" /> : <ChevronRight size={14} color="#94A3B8" />}
              </button>

              {openEventsMenu && (
                <div className="mt-1.5 flex flex-col gap-1 pl-2">
                  {eventNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: active ? '#4F46E5' : 'transparent',
                          color: active ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '12px',
                          fontWeight: active ? 600 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenSoftwareMenu((p) => !p)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 11px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: tab.startsWith('software-') ? 'rgba(79, 70, 229, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder size={14} color="#34D399" /> RB Software &amp; Tech
                </span>
                {openSoftwareMenu ? <ChevronDown size={14} color="#94A3B8" /> : <ChevronRight size={14} color="#94A3B8" />}
              </button>

              {openSoftwareMenu && (
                <div className="mt-1.5 flex flex-col gap-1 pl-2">
                  {softwareNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: active ? '#4F46E5' : 'transparent',
                          color: active ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '12px',
                          fontWeight: active ? 600 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenPlottingMenu((p) => !p)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 11px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: tab.startsWith('plotting-') ? 'rgba(79, 70, 229, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder size={14} color="#F59E0B" /> Plotting &amp; Lands
                </span>
                {openPlottingMenu ? <ChevronDown size={14} color="#94A3B8" /> : <ChevronRight size={14} color="#94A3B8" />}
              </button>

              {openPlottingMenu && (
                <div className="mt-1.5 flex flex-col gap-1 pl-2">
                  {plottingNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: active ? '#4F46E5' : 'transparent',
                          color: active ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '12px',
                          fontWeight: active ? 600 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Collapsible Office Rent & Bijli Folder */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setOpenRentMenu((v) => !v)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 11px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: tab.startsWith('rent-') ? 'rgba(79, 70, 229, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder size={14} color="#34D399" /> Office Rent &amp; Bijli
                </span>
                {openRentMenu ? <ChevronDown size={14} color="#94A3B8" /> : <ChevronRight size={14} color="#94A3B8" />}
              </button>

              {openRentMenu && (
                <div className="mt-1.5 flex flex-col gap-1 pl-2">
                  {rentNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: active ? '#4F46E5' : 'transparent',
                          color: active ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '12px',
                          fontWeight: active ? 600 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Collapsible Other Services Folder */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setOpenOtherMenu((v) => !v)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 11px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: tab.startsWith('other-') ? 'rgba(79, 70, 229, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder size={14} color="#A78BFA" /> Other Services
                </span>
                {openOtherMenu ? <ChevronDown size={14} color="#94A3B8" /> : <ChevronRight size={14} color="#94A3B8" />}
              </button>

              {openOtherMenu && (
                <div className="mt-1.5 flex flex-col gap-1 pl-2">
                  {otherNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: active ? '#4F46E5' : 'transparent',
                          color: active ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '12px',
                          fontWeight: active ? 600 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Collapsible Building Accessories & Consultation Folder */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setOpenBuildingMenu((v) => !v)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 11px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: tab.startsWith('building-') ? 'rgba(79, 70, 229, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder size={14} color="#FB923C" /> Building Accessories
                </span>
                {openBuildingMenu ? <ChevronDown size={14} color="#94A3B8" /> : <ChevronRight size={14} color="#94A3B8" />}
              </button>

              {openBuildingMenu && (
                <div className="mt-1.5 flex flex-col gap-1 pl-2">
                  {buildingNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: active ? '#4F46E5' : 'transparent',
                          color: active ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '12px',
                          fontWeight: active ? 600 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <Icon size={14} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-white">{user?.name || 'Admin'}</div>
            <div className="text-[10.5px] text-slate-400">{user?.email || ''}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/admin/login');
            }}
            className="rounded-lg border-0 bg-rose-500/20 p-2 text-rose-300 cursor-pointer hover:bg-rose-500/30"
            title="Sign Out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="portal-main-content flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-y-auto">
        <header
          style={{
            background: headerBg,
            borderBottom: `1px solid ${headerBorder}`,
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
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="show-on-tablet-down-inline rounded-lg border border-slate-300 bg-white p-2 text-slate-900 cursor-pointer"
            >
              <Menu size={17} />
            </button>
            <h1 className="m-0 text-base sm:text-lg font-bold" style={{ color: textPrimary }}>
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                setRefreshing(true);
                await loadAll();
                setRefreshing(false);
                setMsg('Synced.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={{ borderColor: headerBorder, background: cardBg, color: textPrimary }}
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <a
              href={tab.startsWith('events-') ? '/events' : '/golden-beauty'}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold no-underline whitespace-nowrap"
              style={{ borderColor: headerBorder, background: cardBg, color: textPrimary }}
            >
              <span>{tab.startsWith('events-') ? 'Events Site' : 'Parlour Site'}</span>
              <ExternalLink size={12} />
            </a>

            <button
              type="button"
              onClick={() => setDarkTheme((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={{ borderColor: headerBorder, background: darkTheme ? '#334155' : '#EEF2FF', color: darkTheme ? '#F8FAFC' : '#3730A3' }}
            >
              {darkTheme ? <Sun size={14} /> : <Moon size={14} />}
              <span className="hidden sm:inline">{darkTheme ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </header>

        <div className="w-full max-w-[1380px] mx-auto p-4 sm:p-6 space-y-5">
          {msg && (
            <div className="flex items-center justify-between rounded-xl bg-[#09090B] px-4 py-2.5 text-xs font-bold text-white">
              <span>{msg}</span>
              <button type="button" onClick={() => setMsg('')} className="border-0 bg-transparent text-white cursor-pointer font-bold">
                ✕
              </button>
            </div>
          )}

          {tab === 'overview' ? (() => {
            const newInqCount = inquiries.filter((i) => String(i.status || 'NEW').toUpperCase() === 'NEW').length;
            const totalBookings = eventBookings.length + plottingBookings.length + rentLeases.length;
            const recentInq = inquiries.slice(0, 10);
            return (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Total Inquiries', value: inquiries.length, sub: `${newInqCount} New`, tab: 'other-inquiries' as AdminTab },
                  { label: 'Total Customers', value: customers.length, sub: 'All Verticals', tab: 'other-customers' as AdminTab },
                  { label: 'Total Bookings', value: totalBookings, sub: `${eventBookings.length}E • ${plottingBookings.length}P • ${rentLeases.length}R`, tab: 'events-bookings' as AdminTab },
                  { label: 'Office Leases', value: rentLeases.length, sub: `${rentHalls.length} Halls`, tab: 'rent-leases' as AdminTab },
                  { label: 'Software Projects', value: softwareProjects.length, sub: `${softwareInquiries.length} Inquiries`, tab: 'software-projects' as AdminTab },
                  { label: 'Parlour Collected', value: `₹${Number(stats.totalCollected || 0).toLocaleString('en-IN')}`, sub: 'Total Paid', tab: 'parlour-bills' as AdminTab },
                ].map((k) => (
                  <button
                    key={k.label}
                    type="button"
                    onClick={() => navigateTab(k.tab)}
                    className="rounded-2xl p-4 text-left cursor-pointer transition hover:border-indigo-400"
                    style={{ background: cardBg, border: `1px solid ${cardBorder}` }}
                  >
                    <span className="text-[10.5px] font-bold uppercase" style={{ color: textSecondary }}>{k.label}</span>
                    <div className="mono-num mt-1 text-xl font-bold" style={{ color: textPrimary }}>{k.value}</div>
                    <div className="mt-0.5 text-[10.5px] font-semibold text-indigo-600">{k.sub}</div>
                  </button>
                ))}
              </div>

              {/* Vertical Activity Bar Chart */}
              <div className="rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${cardBorder}` }}>
                <div>
                  <h3 className="m-0 text-sm font-extrabold" style={{ color: textPrimary }}>Vertical-Wise Activity Breakdown</h3>
                  <div className="text-[11px]" style={{ color: textSecondary }}>Live count of bookings, projects, halls &amp; inquiries per business vertical</div>
                </div>
                {(() => {
                  const bars = [
                    { label: 'Parlour Bills', count: bills.length, color: '#EC4899', tab: 'parlour-bills' as AdminTab },
                    { label: 'Event Bookings', count: eventBookings.length, color: '#8B5CF6', tab: 'events-bookings' as AdminTab },
                    { label: 'Plot / Bayana Bookings', count: plottingBookings.length, color: '#F59E0B', tab: 'plotting-bookings' as AdminTab },
                    { label: 'Office Rent Leases', count: rentLeases.length, color: '#10B981', tab: 'rent-leases' as AdminTab },
                    { label: 'Software Projects', count: softwareProjects.length, color: '#3B82F6', tab: 'software-projects' as AdminTab },
                    { label: 'All Inquiries', count: inquiries.length, color: '#6366F1', tab: 'other-inquiries' as AdminTab },
                  ];
                  const maxVal = Math.max(1, ...bars.map((b) => b.count));
                  return (
                    <div className="space-y-2.5">
                      {bars.map((b) => {
                        const pct = Math.max(b.count > 0 ? 6 : 0, Math.round((b.count / maxVal) * 100));
                        return (
                          <button
                            key={b.label}
                            type="button"
                            onClick={() => navigateTab(b.tab)}
                            className="w-full text-left border-0 bg-transparent p-0 cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-bold" style={{ color: textPrimary }}>{b.label}</span>
                              <span className="mono-num font-extrabold" style={{ color: textSecondary }}>{b.count}</span>
                            </div>
                            <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: darkTheme ? '#334155' : '#E2E8F0' }}>
                              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: b.color }} />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${cardBorder}` }}>
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: cardBorder }}>
                  <div>
                    <h3 className="m-0 text-sm font-extrabold" style={{ color: textPrimary }}>Recent Inquiries ({inquiries.length})</h3>
                    <div className="text-[11px]" style={{ color: textSecondary }}>Quick view of new &amp; pending requests across all services</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTab('other-inquiries')}
                    className="rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>
                {recentInq.length === 0 ? (
                  <div className="p-6 text-center text-xs" style={{ color: textSecondary }}>No inquiries yet.</div>
                ) : (
                  <div className="divide-y" style={{ borderColor: cardBorder }}>
                    {recentInq.map((iq) => (
                      <div key={iq.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold truncate" style={{ color: textPrimary }}>{iq.customerName}</div>
                          <div className="text-[11px] truncate" style={{ color: textSecondary }}>
                            {iq.customerPhone} • {iq.serviceType || iq.serviceName || 'Inquiry'}
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10.5px] font-bold text-indigo-800">
                          {iq.status || 'NEW'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            );
          })() : tab.startsWith('building-') ? (
            <AdminBuildingWorkspace
              activeTab={tab as BuildingTabKey}
              customers={customers}
              inquiries={inquiries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          ) : tab.startsWith('other-') ? (
            <AdminOtherWorkspace
              activeTab={tab as OtherTabKey}
              inquiries={inquiries}
              customers={customers}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          ) : tab.startsWith('rent-') ? (
            <AdminRentWorkspace
              activeTab={tab as RentTabKey}
              onSelectTab={(next) => navigateTab(next)}
              halls={rentHalls}
              leases={rentLeases}
              applications={rentApplications}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          ) : tab.startsWith('plotting-') ? (
            <AdminPlottingWorkspace
              activeTab={tab as PlottingTabKey}
              onSelectTab={(next) => navigateTab(next)}
              colonies={plottingColonies}
              bookings={plottingBookings}
              masters={plottingMasters}
              customers={customers}
              inquiries={inquiries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          ) : tab.startsWith('software-') ? (
            <AdminSoftwareWorkspace
              activeTab={tab as SoftwareTabKey}
              onSelectTab={(next) => navigateTab(next)}
              projects={softwareProjects}
              inquiries={softwareInquiries}
              customers={customers}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          ) : tab.startsWith('events-') ? (
            <AdminEventsWorkspace
              activeTab={tab as EventTabKey}
              onSelectTab={(next) => navigateTab(next)}
              catalog={eventCatalog}
              bookings={eventBookings}
              productions={eventProductions}
              eventMedia={eventMedia}
              customers={customers}
              inquiries={inquiries}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          ) : (
            <AdminParlourWorkspace
              activeTab={tab as ParlourTabKey}
              onSelectTab={(next) => navigateTab(next)}
              parlourDash={parlourDash}
              categories={categories}
              services={services}
              packages={packages}
              offers={offers}
              products={products}
              customers={customers}
              bills={bills}
              inquiries={inquiries}
              galleryItems={galleryItems}
              accessories={accessories}
              purchases={purchases}
              onRefresh={loadAll}
              setMsg={setMsg}
            />
          )}
        </div>
      </div>
    </div>
  );
}
