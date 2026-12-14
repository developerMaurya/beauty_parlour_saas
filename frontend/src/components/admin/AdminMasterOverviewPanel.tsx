'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Cake,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  ExternalLink,
  Filter,
  GraduationCap,
  HardHat,
  IndianRupee,
  List,
  MapPin,
  MessageSquare,
  Package,
  PhoneCall,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';

export interface VerticalSummaryCard {
  verticalKey: string;
  name: string;
  type: string;
  metric: string;
  sub: string;
  icon: React.ElementType;
  tabKey: string;
}

interface FallbackLists {
  staffList?: any[];
  students?: any[];
  customers?: any[];
  bills?: any[];
  appointments?: any[];
  eventBookings?: any[];
  plotBookings?: any[];
  leases?: any[];
  projects?: any[];
  inquiries?: any[];
  softwareInquiries?: any[];
  overviewRevenue?: number;
}

interface Props {
  userName?: string;
  userEmail?: string;
  branchesCount: number;
  darkTheme: boolean;
  verticalsSummary: VerticalSummaryCard[];
  fallback?: FallbackLists;
  onNavigateTab: (tabKey: string, initialSubTab?: string) => void;
  setMsg: (m: string) => void;
}

interface QuickEntryOption {
  verticalKey: string;
  verticalName: string;
  title: string;
  description: string;
  tabKey: string;
  initialSubTab?: string;
  icon: React.ElementType;
}

const QUICK_ENTRY_OPTIONS: QuickEntryOption[] = [
  { verticalKey: 'MASTER', verticalName: 'Master', title: 'Roles & Permissions', description: 'Create a role and set its business access.', tabKey: 'master-entries', initialSubTab: 'roles', icon: ShieldCheck },
  { verticalKey: 'PARLOUR', verticalName: 'Beauty Parlour', title: 'Students', description: 'Enroll academy students and manage course records.', tabKey: 'students', icon: GraduationCap },
  { verticalKey: 'PARLOUR', verticalName: 'Beauty Parlour', title: 'Employees', description: 'Add parlour staff and manage HR records.', tabKey: 'team', icon: Users },
  { verticalKey: 'PARLOUR', verticalName: 'Beauty Parlour', title: 'Products & Tools', description: 'Add salon stock, equipment, furniture, and supplies.', tabKey: 'products', icon: ShoppingBag },
  { verticalKey: 'PARLOUR', verticalName: 'Beauty Parlour', title: 'Services & Offers', description: 'Manage service rates, offers, and coupons.', tabKey: 'services', icon: Sparkles },
  { verticalKey: 'EVENT', verticalName: 'Jay Gurudev Events', title: 'Employees & Crew', description: 'Add event crew and manage their records.', tabKey: 'events-hr', icon: Users },
  { verticalKey: 'EVENT', verticalName: 'Jay Gurudev Events', title: 'Event Plans', description: 'Add bridal, stage, and event packages.', tabKey: 'events-plans', icon: Package },
  { verticalKey: 'EVENT', verticalName: 'Jay Gurudev Events', title: 'Event Services', description: 'Manage event services and crew offerings.', tabKey: 'events-services', icon: Sparkles },
  { verticalKey: 'PLOTTING', verticalName: 'Plotting & Lands', title: 'Agents & Employees', description: 'Add plotting agents and manage HR records.', tabKey: 'plotting-hr', icon: Users },
  { verticalKey: 'PLOTTING', verticalName: 'Plotting & Lands', title: 'Colonies & Plots', description: 'Add a colony or enter plots under a colony.', tabKey: 'plotting', icon: MapPin },
  { verticalKey: 'RENT', verticalName: 'Office Rent & Bijli', title: 'Employees', description: 'Add rental operations staff.', tabKey: 'rent-hr', icon: Users },
  { verticalKey: 'RENT', verticalName: 'Office Rent & Bijli', title: 'Rental Units', description: 'Add floors, offices, and commercial spaces.', tabKey: 'rent', icon: Building2 },
  { verticalKey: 'SOFTWARE', verticalName: 'RB Software & Tech', title: 'Employees', description: 'Add software and technology team members.', tabKey: 'software-team', icon: Users },
  { verticalKey: 'SOFTWARE', verticalName: 'RB Software & Tech', title: 'Software Services', description: 'Add services and project offerings.', tabKey: 'software-services', icon: Code2 },
  { verticalKey: 'SOFTWARE', verticalName: 'RB Software & Tech', title: 'Courses & Students', description: 'Add technology courses and training programs.', tabKey: 'software-courses', icon: GraduationCap },
  { verticalKey: 'SOFTWARE', verticalName: 'RB Software & Tech', title: 'Projects', description: 'Add software projects and builds.', tabKey: 'software-projects', icon: Code2 },
  { verticalKey: 'ELECTRONICS', verticalName: 'Electronics & Solar', title: 'Products & Tools', description: 'Add electronics, solar products, and stock.', tabKey: 'electronics-products', icon: Package },
  { verticalKey: 'ELECTRONICS', verticalName: 'Electronics & Solar', title: 'Employees', description: 'Add electronics and solar team members.', tabKey: 'electronics-hr', icon: Users },
  { verticalKey: 'CONSTRUCTION', verticalName: 'Building Construction', title: 'Employees', description: 'Add construction team members.', tabKey: 'construction-hr', icon: Users },
  { verticalKey: 'CONSTRUCTION', verticalName: 'Building Construction', title: 'Materials & Rates', description: 'Add construction materials and pricing.', tabKey: 'construction-rates', icon: HardHat },
  { verticalKey: 'CONSTRUCTION', verticalName: 'Building Construction', title: 'Contractors', description: 'Add labour contractors and trade details.', tabKey: 'construction-contractors', icon: Users },
  { verticalKey: 'CONSTRUCTION', verticalName: 'Building Construction', title: 'Site Projects', description: 'Create a construction project and BOQ.', tabKey: 'construction-projects', icon: Building2 },
  { verticalKey: 'VIDEOGRAPHY', verticalName: 'Photo & Videography', title: 'Employees & Crew', description: 'Add camera, video, and drone crew.', tabKey: 'videography-hr', icon: Users },
  { verticalKey: 'VIDEOGRAPHY', verticalName: 'Photo & Videography', title: 'Camera & Studio Equipment', description: 'Add cameras, gear, and other equipment.', tabKey: 'videography-equipment', icon: Package },
  { verticalKey: 'VIDEOGRAPHY', verticalName: 'Photo & Videography', title: 'Packages', description: 'Add photography and videography packages.', tabKey: 'videography-packages', icon: Sparkles },
  { verticalKey: 'CAR_BOOKING', verticalName: 'Car Booking & Fleet', title: 'Drivers & Employees', description: 'Add fleet drivers and operations staff.', tabKey: 'car-booking-hr', icon: Users },
  { verticalKey: 'CAR_BOOKING', verticalName: 'Car Booking & Fleet', title: 'Vehicles & Tools', description: 'Add vehicles and fleet inventory.', tabKey: 'car-booking-vehicles', icon: Package },
  { verticalKey: 'CAR_BOOKING', verticalName: 'Car Booking & Fleet', title: 'Vehicle Categories', description: 'Create fleet categories and usage rates.', tabKey: 'car-booking-categories', icon: Car },
  { verticalKey: 'DYNAMIC', verticalName: 'Other Companies', title: 'Companies & Services', description: 'Add another company and its service listing.', tabKey: 'other-companies', icon: Building2 },
];

function formatCompactInr(val: number): string {
  const n = Number(val || 0);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}k`;
  return `₹${Math.round(n)}`;
}

function getDefaultAvatar(role?: string): string {
  const r = String(role || '').toUpperCase();
  if (r === 'STAFF') return '/images/avatars/staff-stylist.jpg';
  if (r === 'STUDENT') return '/images/avatars/student-scholar.jpg';
  return '/images/avatars/customer-vip.jpg';
}

function SpeedometerGauge({
  pct,
  color,
  collected,
  txns,
  darkTheme,
}: {
  pct: number;
  color: string;
  collected: number;
  txns: number;
  darkTheme: boolean;
}) {
  // Angle maps 0..100% across -90deg .. +90deg on top semicircle
  const visualPct = Math.max(collected > 0 || txns > 0 ? Math.max(pct, 14) : 4, Math.min(100, pct));
  const angleRad = Math.PI - (visualPct / 100) * Math.PI; // PI (left) -> 0 (right)
  const cx = 100;
  const cy = 92;
  const radius = 72;
  const nx = cx + (radius - 14) * Math.cos(angleRad);
  const ny = cy - (radius - 14) * Math.sin(angleRad);
  const trackLen = Math.PI * radius;
  const fillLen = (visualPct / 100) * trackLen;

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 200 112" className="w-full max-w-[190px] h-auto" aria-hidden="true">
        {/* Background Arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={darkTheme ? '#3F3F46' : '#E2E8F0'}
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Active Speed Arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${fillLen} ${trackLen}`}
        />
        {/* Gauge Tick Dots */}
        {[0, 25, 50, 75, 100].map((t) => {
          const rad = Math.PI - (t / 100) * Math.PI;
          const tx = cx + (radius + 11) * Math.cos(rad);
          const ty = cy - (radius + 11) * Math.sin(rad);
          return <circle key={t} cx={tx} cy={ty} r="1.8" fill={darkTheme ? '#71717A' : '#94A3B8'} />;
        })}
        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke={darkTheme ? '#F8FAFC' : '#0F172A'}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="6" fill={color} stroke={darkTheme ? '#18181B' : '#FFFFFF'} strokeWidth="2.5" />
      </svg>
      <div className="-mt-2 text-center">
        <div className="mono-num text-sm font-extrabold" style={{ color }}>
          ₹{Number(collected || 0).toLocaleString('en-IN')}
        </div>
        <div className="text-[10.5px] font-semibold" style={{ color: darkTheme ? '#94A3B8' : '#64748B' }}>
          {pct}% Share • {txns} Txns/Orders
        </div>
      </div>
    </div>
  );
}

export function AdminMasterOverviewPanel({
  userName,
  userEmail,
  branchesCount,
  darkTheme,
  verticalsSummary,
  fallback,
  onNavigateTab,
  setMsg,
}: Props) {
  const [selectedVertical, setSelectedVertical] = useState<string>('ALL');
  const [quickEntryVertical, setQuickEntryVertical] = useState<string>('ALL');
  const [gaugeVerticalKey, setGaugeVerticalKey] = useState<string>('ALL');
  const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'all'>('all');
  const [targetDate, setTargetDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Sub-filters inside Operations & Birthdays
  const [bdayRole, setBdayRole] = useState<'ALL' | 'STAFF' | 'STUDENT' | 'CUSTOMER'>('ALL');
  const [bdayView, setBdayView] = useState<'slider' | 'list'>('slider');
  const [bdayIdx, setBdayIdx] = useState(0);
  const [wishedLocal, setWishedLocal] = useState<Record<string, string | null>>({});

  const [opsTab, setOpsTab] = useState<'customers' | 'leaves' | 'inquiries'>('customers');
  const [opsSearch, setOpsSearch] = useState('');
  const [leaveFilter, setLeaveFilter] = useState<'ALL' | 'pending' | 'approved' | 'rejected'>('ALL');
  const [inqFilter, setInqFilter] = useState<'ALL' | 'NEW' | 'CONTACTED' | 'CONVERTED'>('ALL');

  async function fetchMaster(v = selectedVertical, p = period, d = targetDate) {
    setLoading(true);
    try {
      const res = await adminService.getMasterAnalytics({ vertical: v, period: p, date: d });
      if (res?.data) setAnalytics(res.data);
    } catch {
      // Fall back cleanly to pre-loaded props if analytics route is temporarily unavailable
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setGaugeVerticalKey(selectedVertical);
    fetchMaster(selectedVertical, period, targetDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVertical, period, targetDate]);

  const cardBg = darkTheme ? '#18181B' : '#FFFFFF';
  const cardAltBg = darkTheme ? '#27272A' : '#F8FAFC';
  const cardBorder = darkTheme ? '#27272A' : '#E2E8F0';
  const textPrimary = darkTheme ? '#F1F5F9' : '#0F172A';
  const textSecondary = darkTheme ? '#94A3B8' : '#64748B';

  const fallbackRevenueList = useMemo(() => {
    const billsSum = (fallback?.bills || []).reduce((s, b) => s + Number(b.paidAmount || b.grandTotal || 0), 0);
    const eventsSum = (fallback?.eventBookings || []).reduce((s, e) => s + Number(e.advancePaid || e.totalAmount || 0), 0);
    const plotsSum = (fallback?.plotBookings || []).reduce((s, p) => s + Number(p.tokenPaid || p.totalPrice || 0), 0);
    const rentSum = (fallback?.leases || []).reduce((s, l) => s + Number(l.monthlyRent || 0), 0);
    const swSum = (fallback?.projects || []).reduce((s, p) => s + Number(p.price || 0), 0);
    return [
      { vertical: 'PARLOUR', label: 'Golden Beauty Parlour & Academy', color: '#E11D48', collected: billsSum || Number(fallback?.overviewRevenue || 0), billed: billsSum, count: fallback?.bills?.length || 0 },
      { vertical: 'EVENT', label: 'Jay Gurudev Events & Stage', color: '#7C3AED', collected: eventsSum, billed: eventsSum, count: fallback?.eventBookings?.length || 0 },
      { vertical: 'PLOTTING', label: 'Plotting & Townships', color: '#D97706', collected: plotsSum, billed: plotsSum, count: fallback?.plotBookings?.length || 0 },
      { vertical: 'RENT', label: 'Office Rent & Bijli', color: '#0F766E', collected: rentSum, billed: rentSum, count: fallback?.leases?.length || 0 },
      { vertical: 'SOFTWARE', label: 'RB Software & Tech Institute', color: '#4F46E5', collected: swSum, billed: swSum, count: fallback?.projects?.length || 0 },
    ];
  }, [fallback]);

  const summary = analytics?.summary || {
    staffCount: fallback?.staffList?.length || 0,
    studentsCount: fallback?.students?.length || 0,
    customersCount: fallback?.customers?.length || 0,
    todayCustomersCount: fallback?.appointments?.length || 0,
    todayRevenue: Number(fallback?.overviewRevenue || 0),
    periodCollected: fallbackRevenueList.reduce((s, r) => s + r.collected, 0) || Number(fallback?.overviewRevenue || 0),
    periodBilled: fallbackRevenueList.reduce((s, r) => s + r.billed, 0),
    totalTransactions: fallbackRevenueList.reduce((s, r) => s + r.count, 0),
    pendingLeavesCount: 0,
    pendingInquiriesCount: (fallback?.inquiries?.length || 0) + (fallback?.softwareInquiries?.length || 0),
  };

  const revenueByVertical: any[] =
    Array.isArray(analytics?.revenueByVertical) && analytics.revenueByVertical.length > 0
      ? analytics.revenueByVertical
      : fallbackRevenueList;

  const birthdaysRaw: any[] = useMemo(() => {
    if (Array.isArray(analytics?.birthdays) && analytics.birthdays.length > 0) return analytics.birthdays;
    const items: any[] = [];
    (fallback?.staffList || []).forEach((s) => {
      if (s.dateOfBirth) {
        items.push({
          id: s.id,
          personKey: `STAFF:${s.id}`,
          role: 'STAFF',
          name: s.name,
          phone: s.phone,
          email: s.email,
          photo: s.photo || getDefaultAvatar('STAFF'),
          subtitle: s.designation || 'Staff Member',
          dobIso: String(s.dateOfBirth).slice(0, 10),
          daysUntil: 0,
          isToday: true,
        });
      }
    });
    return items;
  }, [analytics, fallback]);

  const leavesFeed: any[] = Array.isArray(analytics?.leavesFeed) ? analytics.leavesFeed : [];
  const todayCustomers: any[] = Array.isArray(analytics?.todayCustomers) ? analytics.todayCustomers : [];
  const inquiriesFeed: any[] = Array.isArray(analytics?.inquiriesFeed) ? analytics.inquiriesFeed : [];

  const filteredBirthdays = useMemo(
    () => birthdaysRaw.filter((b) => bdayRole === 'ALL' || b.role === bdayRole),
    [birthdaysRaw, bdayRole],
  );

  useEffect(() => {
    setBdayIdx(0);
  }, [bdayRole, filteredBirthdays.length]);

  const filteredTodayCustomers = useMemo(() => {
    const q = opsSearch.trim().toLowerCase();
    if (!q) return todayCustomers;
    return todayCustomers.filter((c) =>
      `${c.name || ''} ${c.phone || ''} ${c.vertical || ''} ${c.service || ''} ${c.status || ''}`.toLowerCase().includes(q),
    );
  }, [todayCustomers, opsSearch]);

  const filteredLeaves = useMemo(() => {
    const q = opsSearch.trim().toLowerCase();
    return leavesFeed.filter((l) => {
      if (leaveFilter !== 'ALL' && l.status !== leaveFilter) return false;
      if (!q) return true;
      return `${l.name || ''} ${l.sub || ''} ${l.reason || ''} ${l.kind || ''}`.toLowerCase().includes(q);
    });
  }, [leavesFeed, leaveFilter, opsSearch]);

  const filteredInquiries = useMemo(() => {
    const q = opsSearch.trim().toLowerCase();
    return inquiriesFeed.filter((i) => {
      if (inqFilter !== 'ALL' && i.status !== inqFilter) return false;
      if (!q) return true;
      return `${i.name || ''} ${i.phone || ''} ${i.vertical || ''} ${i.subject || ''} ${i.notes || ''}`.toLowerCase().includes(q);
    });
  }, [inquiriesFeed, inqFilter, opsSearch]);

  const sortedRevenueByVertical = useMemo(
    () => [...revenueByVertical].sort((a, b) => Number(b.collected || 0) - Number(a.collected || 0)),
    [revenueByVertical],
  );

  const totalCollectedNum = revenueByVertical.reduce((s, r) => s + Number(r.collected || 0), 0);
  const totalTxnsNum = revenueByVertical.reduce((s, r) => s + Number(r.count || 0), 0);
  const totalCollectedDenom = Math.max(1, totalCollectedNum);

  // Build Circle Donut Chart SVG Segments
  const donutSegments = useMemo(() => {
    const r = 64;
    const circumference = 2 * Math.PI * r;
    let offset = 0;
    return revenueByVertical
      .filter((rv) => Number(rv.collected || 0) > 0)
      .map((rv) => {
        const val = Number(rv.collected || 0);
        const segLen = (val / totalCollectedDenom) * circumference;
        const item = {
          ...rv,
          segLen,
          dashArray: `${segLen} ${circumference - segLen}`,
          dashOffset: -offset,
          pct: Math.round((val / totalCollectedDenom) * 100),
        };
        offset += segLen;
        return item;
      });
  }, [revenueByVertical, totalCollectedDenom]);

  const visibleVerticalCards = useMemo(() => {
    if (selectedVertical === 'ALL') return verticalsSummary;
    return verticalsSummary.filter((v) => v.verticalKey === selectedVertical);
  }, [verticalsSummary, selectedVertical]);

  const selectedVerticalTab = visibleVerticalCards[0]?.tabKey;
  const quickEntryOptions = QUICK_ENTRY_OPTIONS.filter(
    (option) =>
      option.verticalKey === 'MASTER' ||
      quickEntryVertical === 'ALL' ||
      option.verticalKey === quickEntryVertical,
  );

  async function handleWish(b: any) {
    const res = await adminService.wishBirthday({
      id: b.id,
      role: b.role,
      name: b.name,
      phone: b.phone,
    });
    setWishedLocal((prev) => ({
      ...prev,
      [b.personKey]: (res as any)?.whatsappUrl || res?.data?.whatsappUrl || 'RECORDED',
    }));
    setMsg(`Birthday wish recorded for ${b.name} (${b.role})!`);
    fetchMaster();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* CLEAN TOP EXECUTIVE STRIP + LIVE FILTER DROPDOWN */}
      <div
        style={{
          background: cardBg,
          border: `1px solid ${cardBorder}`,
          borderRadius: '16px',
          padding: '14px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Master Executive Command
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: textPrimary, marginTop: '2px' }}>
            {userName || 'Master Admin'}{' '}
            <span style={{ fontSize: '12px', fontWeight: 500, color: textSecondary }}>({userEmail || 'admin@gmail.com'})</span>
          </div>
          <div style={{ fontSize: '11.5px', color: textSecondary, marginTop: '2px' }}>
            Branches: <strong>{branchesCount}</strong> • Employees: <strong>{summary.staffCount ?? 0}</strong> • Students:{' '}
            <strong>{summary.studentsCount ?? 0}</strong> • Customers: <strong>{summary.customersCount ?? 0}</strong>
          </div>
        </div>

        {/* Service Filter Dropdown + Period Filter + Date Picker */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: cardAltBg, border: `1px solid ${cardBorder}`, borderRadius: '10px', padding: '5px 10px' }}>
            <Filter size={13} color="#4F46E5" />
            <select
              aria-label="Filter dashboard by service division"
              value={selectedVertical}
              onChange={(e) => setSelectedVertical(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                color: textPrimary,
                fontSize: '12px',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="ALL" style={{ color: '#0F172A' }}>All Services (Master View)</option>
              <option value="PARLOUR" style={{ color: '#0F172A' }}>Golden Beauty Parlour &amp; Academy</option>
              <option value="EVENT" style={{ color: '#0F172A' }}>Jay Gurudev Events &amp; Stage</option>
              <option value="ELECTRONICS" style={{ color: '#0F172A' }}>Electronics &amp; Solar Shop</option>
              <option value="PLOTTING" style={{ color: '#0F172A' }}>Plotting &amp; Lands (KashiPlot)</option>
              <option value="CAR_BOOKING" style={{ color: '#0F172A' }}>Car Booking &amp; Fleet</option>
              <option value="RENT" style={{ color: '#0F172A' }}>Office Rent &amp; Bijli</option>
              <option value="SOFTWARE" style={{ color: '#0F172A' }}>RB Software &amp; Tech Institute</option>
              <option value="VIDEOGRAPHY" style={{ color: '#0F172A' }}>Photo &amp; Videography</option>
              <option value="CONSTRUCTION" style={{ color: '#0F172A' }}>Building Construction</option>
            </select>
          </div>

          {selectedVertical !== 'ALL' && selectedVerticalTab && (
            <button
              type="button"
              onClick={() => onNavigateTab(selectedVerticalTab)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '7px 12px',
                borderRadius: '10px',
                border: 'none',
                background: '#4F46E5',
                color: '#FFFFFF',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Open Full Panel <ExternalLink size={12} />
            </button>
          )}

          <div style={{ display: 'inline-flex', background: cardAltBg, border: `1px solid ${cardBorder}`, borderRadius: '10px', padding: '3px', gap: '3px' }}>
            {([
              { k: 'today', label: 'Today' },
              { k: 'week', label: '7D' },
              { k: 'month', label: 'Month' },
              { k: 'all', label: 'All' },
            ] as const).map((item) => (
              <button
                key={item.k}
                type="button"
                onClick={() => setPeriod(item.k)}
                style={{
                  border: 'none',
                  borderRadius: '7px',
                  padding: '4.5px 9px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: period === item.k ? '#4F46E5' : 'transparent',
                  color: period === item.k ? '#FFFFFF' : textSecondary,
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            style={{
              padding: '6px 9px',
              borderRadius: '10px',
              border: `1px solid ${cardBorder}`,
              background: cardAltBg,
              color: textPrimary,
              fontSize: '11.5px',
              fontWeight: 600,
            }}
          />
        </div>
      </div>

      <section
        aria-labelledby="quick-entry-heading"
        style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '16px 18px' }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
          <div>
            <h2 id="quick-entry-heading" style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: textPrimary }}>
              Quick Add by Business Vertical
            </h2>
            <p style={{ margin: '3px 0 0', fontSize: '11px', color: textSecondary }}>
              Choose a vertical section and continue with its existing entry form.
            </p>
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', border: `1px solid ${cardBorder}`, borderRadius: '10px', padding: '7px 10px', background: cardAltBg }}>
            <Filter size={13} color="#4F46E5" />
            <span className="sr-only">Filter quick entries by vertical</span>
            <select
              aria-label="Filter quick entries by vertical"
              value={quickEntryVertical}
              onChange={(e) => setQuickEntryVertical(e.target.value)}
              style={{ border: 'none', background: 'transparent', color: textPrimary, fontSize: '11.5px', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
            >
              <option value="ALL" style={{ color: '#0F172A' }}>All Verticals</option>
              <option value="PARLOUR" style={{ color: '#0F172A' }}>Beauty Parlour</option>
              <option value="EVENT" style={{ color: '#0F172A' }}>Jay Gurudev Events</option>
              <option value="PLOTTING" style={{ color: '#0F172A' }}>Plotting &amp; Lands</option>
              <option value="RENT" style={{ color: '#0F172A' }}>Office Rent &amp; Bijli</option>
              <option value="SOFTWARE" style={{ color: '#0F172A' }}>RB Software &amp; Tech</option>
              <option value="ELECTRONICS" style={{ color: '#0F172A' }}>Electronics &amp; Solar</option>
              <option value="CONSTRUCTION" style={{ color: '#0F172A' }}>Building Construction</option>
              <option value="VIDEOGRAPHY" style={{ color: '#0F172A' }}>Photo &amp; Videography</option>
              <option value="CAR_BOOKING" style={{ color: '#0F172A' }}>Car Booking &amp; Fleet</option>
              <option value="DYNAMIC" style={{ color: '#0F172A' }}>Other Companies</option>
            </select>
          </label>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {quickEntryOptions.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={`${option.verticalKey}-${option.title}`}
                type="button"
                onClick={() => onNavigateTab(option.tabKey, option.initialSubTab)}
                aria-label={`Open ${option.title} entry form in ${option.verticalName}`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  width: '100%',
                  padding: '11px 12px',
                  borderRadius: '12px',
                  border: `1px solid ${cardBorder}`,
                  background: cardAltBg,
                  color: textPrimary,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '30px', height: '30px', flexShrink: 0, borderRadius: '9px', background: darkTheme ? '#3730A3' : '#E0E7FF', color: darkTheme ? '#E0E7FF' : '#4338CA' }}>
                  <Icon size={15} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                    <strong style={{ fontSize: '12px', lineHeight: 1.35 }}>{option.title}</strong>
                    <ArrowRight size={13} />
                  </span>
                  <span style={{ display: 'block', marginTop: '3px', fontSize: '10px', color: textSecondary }}>{option.verticalName}</span>
                  <span style={{ display: 'block', marginTop: '3px', fontSize: '10.5px', color: textSecondary }}>{option.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* EXECUTIVE KPI STRIP (6 COMPACT CARDS) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          {
            label: 'Total Employees',
            value: summary.staffCount ?? 0,
            sub: 'Staff and employee records',
            icon: Users,
            accent: '#4F46E5',
            onClick: () => onNavigateTab('team'),
          },
          {
            label: 'Academy Students',
            value: summary.studentsCount ?? 0,
            sub: 'Parlour, Computer & Tech',
            icon: UserCheck,
            accent: '#0284C7',
            onClick: () => onNavigateTab('parlour-academy'),
          },
          {
            label: "Today's Customers",
            value: summary.todayCustomersCount ?? 0,
            sub: `CRM Total: ${summary.customersCount ?? 0}`,
            icon: Sparkles,
            accent: '#E11D48',
            onClick: () => setOpsTab('customers'),
          },
          {
            label: "Today's Revenue",
            value: `₹${Number(summary.todayRevenue || 0).toLocaleString('en-IN')}`,
            sub: `Date: ${targetDate}`,
            icon: IndianRupee,
            accent: '#059669',
            onClick: () => setOpsTab('customers'),
          },
          {
            label: 'Total Period Earnings',
            value: `₹${Number(summary.periodCollected ?? totalCollectedNum).toLocaleString('en-IN')}`,
            sub: `${totalTxnsNum} Txns • Billed: ₹${Number(summary.periodBilled || 0).toLocaleString('en-IN')}`,
            icon: TrendingUp,
            accent: '#0F766E',
            onClick: () => onNavigateTab('accounts-pnl'),
          },
          {
            label: 'Pending Desk',
            value: `${summary.pendingLeavesCount ?? 0}L / ${summary.pendingInquiriesCount ?? 0}I`,
            sub: 'Leaves & Open Inquiries',
            icon: Clock,
            accent: '#D97706',
            onClick: () => setOpsTab((summary.pendingLeavesCount || 0) > 0 ? 'leaves' : 'inquiries'),
          },
        ].map((k) => {
          const KIcon = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              onClick={k.onClick}
              style={{
                textAlign: 'left',
                background: cardBg,
                border: `1px solid ${cardBorder}`,
                borderRadius: '14px',
                padding: '13px 14px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: textSecondary, textTransform: 'uppercase' }}>{k.label}</span>
                <KIcon size={14} color={k.accent} />
              </div>
              <div style={{ marginTop: '5px', fontSize: '1.15rem', fontWeight: 700, color: textPrimary }}>{k.value}</div>
              <div style={{ marginTop: '2px', fontSize: '10.5px', color: textSecondary }}>{k.sub}</div>
            </button>
          );
        })}
      </div>

      {/* CIRCLE DONUT GRAPH FOR REVENUE SOURCES + BIRTHDAY SLIDER WITH PORTRAIT IMAGES */}
      <div className="grid gap-4 lg:grid-cols-12 items-stretch">
        {/* CIRCLE / DONUT GRAPH + NUMBERS LEGEND (7 cols) */}
        <div
          className="lg:col-span-7 h-full"
          style={{
            background: cardBg,
            border: `1px solid ${cardBorder}`,
            borderRadius: '16px',
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700, color: textPrimary }}>
                Total Earnings &amp; Division Revenue {loading ? '(Syncing...)' : ''}
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: textSecondary }}>
                Collected vs billed by division ({period.toUpperCase()} • {selectedVertical})
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('accounts-pnl')}
              className="whitespace-nowrap"
              style={{
                border: `1px solid ${cardBorder}`,
                background: cardAltBg,
                color: textPrimary,
                borderRadius: '8px',
                padding: '5px 10px',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Full P&amp;L Ledger →
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-12 flex-1 items-stretch">
            {/* Circular Donut Chart SVG */}
            <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-2xl p-3.5" style={{ background: cardAltBg, border: `1px solid ${cardBorder}` }}>
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90" role="img" aria-label="Service Revenue Donut Graph">
                  <circle cx="80" cy="80" r="64" fill="none" stroke={darkTheme ? '#27272A' : '#E2E8F0'} strokeWidth="18" />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.vertical}
                      cx="80"
                      cy="80"
                      r="64"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      style={{ cursor: 'pointer', transition: 'stroke-dasharray 0.35s ease' }}
                      onClick={() => setSelectedVertical(seg.vertical)}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
                  <span style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: textSecondary }}>Total Earned</span>
                  <span className="mono-num" style={{ fontSize: '15px', fontWeight: 800, color: textPrimary }}>
                    {formatCompactInr(totalCollectedNum)}
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 600, color: '#4F46E5' }}>
                    {totalTxnsNum} Txns
                  </span>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 w-full text-center">
                <div className="rounded-lg px-2 py-1" style={{ background: cardBg, border: `1px solid ${cardBorder}` }}>
                  <span className="block text-[9.5px] font-bold uppercase" style={{ color: textSecondary }}>Collected</span>
                  <span className="mono-num text-[11px] font-bold text-emerald-600">{formatCompactInr(totalCollectedNum)}</span>
                </div>
                <div className="rounded-lg px-2 py-1" style={{ background: cardBg, border: `1px solid ${cardBorder}` }}>
                  <span className="block text-[9.5px] font-bold uppercase" style={{ color: textSecondary }}>Billed</span>
                  <span className="mono-num text-[11px] font-bold" style={{ color: textPrimary }}>{formatCompactInr(Number(summary.periodBilled || totalCollectedNum))}</span>
                </div>
              </div>
              <div className="mt-1.5 text-[10px] font-medium" style={{ color: textSecondary }}>
                Click any slice or row to filter
              </div>
            </div>

            {/* Scrollable Service Revenue Breakdown List */}
            <div className="sm:col-span-7 max-h-[268px] overflow-y-auto pr-1 space-y-1.5">
              {sortedRevenueByVertical.map((rv) => {
                const colVal = Number(rv.collected || 0);
                const pct = Math.round((colVal / totalCollectedDenom) * 100);
                return (
                  <button
                    key={rv.vertical}
                    type="button"
                    onClick={() => setSelectedVertical(rv.vertical === selectedVertical ? 'ALL' : rv.vertical)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: `1px solid ${rv.vertical === selectedVertical ? rv.color : cardBorder}`,
                      background: rv.vertical === selectedVertical ? `${rv.color}12` : cardAltBg,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-2 min-w-0">
                        <span style={{ width: '8px', height: '8px', borderRadius: '999px', background: rv.color }} className="shrink-0" />
                        <span style={{ fontSize: '11.5px', fontWeight: 700, color: textPrimary }} className="truncate">{rv.label}</span>
                      </div>
                      <span className="mono-num shrink-0" style={{ fontSize: '12px', fontWeight: 800, color: textPrimary }}>
                        ₹{colVal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 w-full text-[10px]" style={{ color: textSecondary }}>
                      <span>{rv.count} bookings • {pct}% share</span>
                      {Number(rv.billed || 0) > colVal && (
                        <span className="mono-num">Billed ₹{Number(rv.billed).toLocaleString('en-IN')}</span>
                      )}
                    </div>
                    <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: darkTheme ? '#334155' : '#E2E8F0' }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.max(colVal > 0 ? 4 : 0, pct)}%`, background: rv.color }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* BIRTHDAYS CAROUSEL SLIDER & LIST WITH PORTRAIT IMAGES (5 cols) */}
        <div
          className="lg:col-span-5 h-full"
          style={{
            background: cardBg,
            border: `1px solid ${cardBorder}`,
            borderRadius: '16px',
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#FDF2F8', color: '#DB2777', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Cake size={16} />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: textPrimary }}>
                  Birthdays &amp; Wishes ({filteredBirthdays.length})
                </h2>
                <p style={{ margin: 0, fontSize: '11px', color: textSecondary }}>
                  Employees, Students &amp; VIP Customers
                </p>
              </div>
            </div>

            <div style={{ display: 'inline-flex', gap: '4px', background: cardAltBg, border: `1px solid ${cardBorder}`, borderRadius: '8px', padding: '2px' }}>
              <button
                type="button"
                onClick={() => setBdayView('slider')}
                style={{
                  border: 'none',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: bdayView === 'slider' ? '#4F46E5' : 'transparent',
                  color: bdayView === 'slider' ? '#FFFFFF' : textSecondary,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <SlidersHorizontal size={11} /> Slider
              </button>
              <button
                type="button"
                onClick={() => setBdayView('list')}
                style={{
                  border: 'none',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: bdayView === 'list' ? '#4F46E5' : 'transparent',
                  color: bdayView === 'list' ? '#FFFFFF' : textSecondary,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <List size={11} /> List
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(['ALL', 'STAFF', 'STUDENT', 'CUSTOMER'] as const).map((rl) => (
              <button
                key={rl}
                type="button"
                onClick={() => setBdayRole(rl)}
                style={{
                  borderRadius: '999px',
                  padding: '4px 10px',
                  fontSize: '10.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: `1px solid ${bdayRole === rl ? '#4F46E5' : cardBorder}`,
                  background: bdayRole === rl ? '#4F46E5' : cardAltBg,
                  color: bdayRole === rl ? '#FFFFFF' : textPrimary,
                }}
              >
                {rl === 'ALL' ? 'All Roles' : rl === 'STAFF' ? 'Employees' : rl === 'STUDENT' ? 'Students' : 'Customers'}
              </button>
            ))}
          </div>

          {filteredBirthdays.length === 0 ? (
            <div style={{ padding: '24px 12px', textAlign: 'center', borderRadius: '12px', background: cardAltBg, border: `1px dashed ${cardBorder}`, fontSize: '12px', color: textSecondary }}>
              Add Date of Birth on Employee, Student, or Customer forms to see upcoming birthdays &amp; send wishes.
            </div>
          ) : bdayView === 'slider' ? (
            (() => {
              const current = filteredBirthdays[bdayIdx % filteredBirthdays.length];
              const isWished = current.wishedToday || Boolean(wishedLocal[current.personKey]);
              const waUrl = wishedLocal[current.personKey];
              const avatarSrc = current.photo || getDefaultAvatar(current.role);
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div
                    style={{
                      borderRadius: '16px',
                      padding: '16px',
                      background: current.isToday
                        ? 'linear-gradient(135deg, #831843 0%, #4F46E5 100%)'
                        : darkTheme
                          ? '#27272A'
                          : 'linear-gradient(135deg, #EEF2FF 0%, #FDF2F8 100%)',
                      border: `1px solid ${current.isToday ? 'transparent' : cardBorder}`,
                      color: current.isToday ? '#FFFFFF' : textPrimary,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2.5px 9px',
                          borderRadius: '999px',
                          background: current.isToday ? 'rgba(255,255,255,0.22)' : '#4F46E5',
                          color: '#FFFFFF',
                        }}
                      >
                        {current.role}
                      </span>
                      <span style={{ fontSize: '11px', fontWeight: 700 }}>
                        {current.isToday ? '🎂 Today is their Birthday!' : `In ${current.daysUntil} day(s)`}
                      </span>
                    </div>

                    {/* Portrait Photo + Person Info */}
                    <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div
                        style={{
                          width: '68px',
                          height: '68px',
                          borderRadius: '16px',
                          overflow: 'hidden',
                          border: '2.5px solid rgba(255,255,255,0.75)',
                          flexShrink: 0,
                          boxShadow: '0 6px 16px rgba(15,23,42,0.18)',
                          background: '#1E293B',
                        }}
                      >
                        <img
                          src={avatarSrc}
                          alt={current.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '16.5px', fontWeight: 800, lineHeight: 1.2 }}>{current.name}</div>
                        <div style={{ fontSize: '11.5px', opacity: 0.9, marginTop: '3px' }}>{current.subtitle}</div>
                        <div style={{ marginTop: '4px', fontSize: '11px', opacity: 0.82 }}>
                          DOB: {current.dobIso} • {current.phone || current.email || 'No phone'}
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => handleWish(current)}
                        style={{
                          flex: 1,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          borderRadius: '10px',
                          border: 'none',
                          padding: '8px 12px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          background: isWished ? '#10B981' : current.isToday ? '#FFFFFF' : '#4F46E5',
                          color: isWished ? '#FFFFFF' : current.isToday ? '#0F172A' : '#FFFFFF',
                        }}
                      >
                        {isWished ? <CheckCircle2 size={14} /> : <Send size={13} />}
                        {isWished ? 'Birthday Wished ✓' : 'Wish Happy Birthday 🎉'}
                      </button>
                      {waUrl && waUrl.startsWith('http') && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            borderRadius: '10px',
                            padding: '8px 10px',
                            fontSize: '11px',
                            fontWeight: 700,
                            background: '#22C55E',
                            color: '#FFFFFF',
                            textDecoration: 'none',
                          }}
                        >
                          WhatsApp <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Slider Prev / Indicator / Next */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button
                      type="button"
                      onClick={() => setBdayIdx((i) => (i - 1 + filteredBirthdays.length) % filteredBirthdays.length)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        borderRadius: '8px',
                        border: `1px solid ${cardBorder}`,
                        background: cardAltBg,
                        color: textPrimary,
                        padding: '5px 10px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <ChevronLeft size={13} /> Prev
                    </button>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: textSecondary }}>
                      {(bdayIdx % filteredBirthdays.length) + 1} / {filteredBirthdays.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBdayIdx((i) => (i + 1) % filteredBirthdays.length)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        borderRadius: '8px',
                        border: `1px solid ${cardBorder}`,
                        background: cardAltBg,
                        color: textPrimary,
                        padding: '5px 10px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Next <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', maxHeight: '268px', overflowY: 'auto', paddingRight: '2px' }}>
              {filteredBirthdays.map((b) => {
                const isWished = b.wishedToday || Boolean(wishedLocal[b.personKey]);
                const avatarSrc = b.photo || getDefaultAvatar(b.role);
                return (
                  <div
                    key={b.personKey}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      background: cardAltBg,
                      border: `1px solid ${cardBorder}`,
                      fontSize: '11.5px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                      <img
                        src={avatarSrc}
                        alt={b.name}
                        style={{ width: '36px', height: '36px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: textPrimary }}>
                          {b.name} <span style={{ fontSize: '10px', color: '#4F46E5' }}>({b.role})</span>
                        </div>
                        <div style={{ fontSize: '10.5px', color: textSecondary }}>
                          {b.isToday ? '🎂 Today!' : `In ${b.daysUntil}d`} • {b.dobIso}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleWish(b)}
                      style={{
                        borderRadius: '8px',
                        border: 'none',
                        padding: '5px 9px',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: isWished ? '#10B981' : '#4F46E5',
                        color: '#FFFFFF',
                      }}
                    >
                      {isWished ? 'Wished ✓' : 'Wish 🎉'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* UNIFIED BUSINESS VERTICALS & SINGLE SPEEDOMETER GAUGE */}
      {(() => {
        const activeVerticalCard = verticalsSummary.find((v) => v.verticalKey === gaugeVerticalKey);
        const activeRevRow = revenueByVertical.find((r) => r.vertical === gaugeVerticalKey);
        const gaugeCollected =
          gaugeVerticalKey === 'ALL' ? totalCollectedNum : Number(activeRevRow?.collected || 0);
        const gaugeTxns =
          gaugeVerticalKey === 'ALL' ? totalTxnsNum : Number(activeRevRow?.count || 0);
        const gaugePct =
          gaugeVerticalKey === 'ALL'
            ? totalCollectedNum > 0
              ? 88
              : 15
            : Math.min(100, Math.round((gaugeCollected / totalCollectedDenom) * 100));
        const gaugeColor =
          gaugeVerticalKey === 'ALL' ? '#4F46E5' : activeRevRow?.color || '#4F46E5';
        const gaugeLabel =
          gaugeVerticalKey === 'ALL'
            ? 'All Kashi Verticals Combined'
            : activeVerticalCard?.name || activeRevRow?.label || gaugeVerticalKey;

        return (
          <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '16px 18px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: textPrimary }}>
                  Unified Business Verticals &amp; Speedometer Meter
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: textSecondary }}>
                  Select any vertical on the right to inspect its live performance on the single speedometer gauge
                </p>
              </div>
              {gaugeVerticalKey !== 'ALL' && activeVerticalCard && (
                <button
                  type="button"
                  onClick={() => onNavigateTab(activeVerticalCard.tabKey)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    border: 'none',
                    background: gaugeColor,
                    color: '#FFFFFF',
                    borderRadius: '9px',
                    padding: '6px 12px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Open {activeVerticalCard.name} <ArrowRight size={13} />
                </button>
              )}
            </div>

            <div className="grid gap-4 lg:grid-cols-12 items-stretch">
              {/* Single Central Speedometer Dial (4 cols) */}
              <div
                className="lg:col-span-4 flex flex-col items-center justify-center rounded-2xl p-4"
                style={{ background: cardAltBg, border: `1px solid ${cardBorder}` }}
              >
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '2.5px 10px',
                    borderRadius: '999px',
                    background: `${gaugeColor}1A`,
                    color: gaugeColor,
                    marginBottom: '6px',
                  }}
                >
                  {gaugeLabel}
                </span>

                <SpeedometerGauge
                  pct={gaugePct}
                  color={gaugeColor}
                  collected={gaugeCollected}
                  txns={gaugeTxns}
                  darkTheme={darkTheme}
                />

                {activeVerticalCard && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab(activeVerticalCard.tabKey)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border-0 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                    style={{ background: gaugeColor }}
                  >
                    Manage Division <ArrowRight size={12} />
                  </button>
                )}
              </div>

              {/* Scrollable Unified Verticals Switcher Grid (8 cols) */}
              <div className="lg:col-span-8 max-h-[260px] overflow-y-auto pr-1 grid gap-2 sm:grid-cols-2 content-start">
                <button
                  type="button"
                  onClick={() => setGaugeVerticalKey('ALL')}
                  style={{
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '9px 11px',
                    borderRadius: '11px',
                    cursor: 'pointer',
                    border: `1.5px solid ${gaugeVerticalKey === 'ALL' ? '#4F46E5' : cardBorder}`,
                    background: gaugeVerticalKey === 'ALL' ? (darkTheme ? 'rgba(79,70,229,0.18)' : '#EEF2FF') : cardAltBg,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: textPrimary }}>All Verticals (Total)</div>
                    <div style={{ fontSize: '10.5px', color: textSecondary }}>{totalTxnsNum} total txns across ecosystem</div>
                  </div>
                  <span className="mono-num" style={{ fontSize: '12px', fontWeight: 800, color: '#4F46E5' }}>
                    {formatCompactInr(totalCollectedNum)}
                  </span>
                </button>

                {verticalsSummary.map((v) => {
                  const Icon = v.icon;
                  const revMatch = revenueByVertical.find((r) => r.vertical === v.verticalKey);
                  const colAmt = Number(revMatch?.collected || 0);
                  const vColor = revMatch?.color || '#4F46E5';
                  const active = gaugeVerticalKey === v.verticalKey;
                  return (
                    <div
                      key={v.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        padding: '8px 10px',
                        borderRadius: '11px',
                        border: `1.5px solid ${active ? vColor : cardBorder}`,
                        background: active ? `${vColor}14` : cardAltBg,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setGaugeVerticalKey(v.verticalKey)}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          textAlign: 'left',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          border: 'none',
                          background: 'transparent',
                          padding: 0,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ width: '26px', height: '26px', borderRadius: '7px', background: `${vColor}1E`, color: vColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon size={13} />
                        </div>
                        <div className="min-w-0">
                          <div style={{ fontSize: '11.5px', fontWeight: 700, color: textPrimary }} className="truncate">{v.name}</div>
                          <div style={{ fontSize: '10px', color: textSecondary }} className="truncate">
                            {formatCompactInr(colAmt)} • {revMatch?.count ?? 0} txns
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateTab(v.tabKey)}
                        title={`Open ${v.name}`}
                        style={{
                          borderRadius: '7px',
                          border: `1px solid ${cardBorder}`,
                          background: cardBg,
                          color: textPrimary,
                          padding: '4px 6px',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <ArrowRight size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* LIVE OPERATIONS DESK: Today's Customers, Leaves & Inquiries */}
      <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: '16px', padding: '16px 18px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {([
              { id: 'customers', label: `Today's Customers & Bills (${todayCustomers.length})`, icon: Users },
              { id: 'leaves', label: `Leave Desk (${leavesFeed.length})`, icon: Calendar },
              { id: 'inquiries', label: `Inquiries (${inquiriesFeed.length})`, icon: MessageSquare },
            ] as const).map((t) => {
              const TIcon = t.icon;
              const active = opsTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOpsTab(t.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 12px',
                    borderRadius: '10px',
                    border: `1px solid ${active ? '#4F46E5' : cardBorder}`,
                    background: active ? '#4F46E5' : cardAltBg,
                    color: active ? '#FFFFFF' : textPrimary,
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <TIcon size={13} /> {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={12} className="pointer-events-none absolute left-2.5 top-2 text-slate-400" />
              <input
                value={opsSearch}
                onChange={(e) => setOpsSearch(e.target.value)}
                placeholder="Filter rows..."
                style={{
                  borderRadius: '8px',
                  border: `1px solid ${cardBorder}`,
                  background: cardAltBg,
                  color: textPrimary,
                  padding: '4.5px 22px 4.5px 26px',
                  fontSize: '11px',
                  outline: 'none',
                  width: '150px',
                }}
              />
              {opsSearch && (
                <button
                  type="button"
                  onClick={() => setOpsSearch('')}
                  style={{ position: 'absolute', right: '6px', top: '5px', border: 'none', background: 'none', color: textSecondary, cursor: 'pointer', padding: 0 }}
                >
                  <X size={11} />
                </button>
              )}
            </div>

          {opsTab === 'leaves' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {(['ALL', 'pending', 'approved', 'rejected'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setLeaveFilter(f)}
                  style={{
                    borderRadius: '8px',
                    padding: '4.5px 9px',
                    fontSize: '10.5px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    border: `1px solid ${leaveFilter === f ? '#4F46E5' : cardBorder}`,
                    background: leaveFilter === f ? '#EEF2FF' : 'transparent',
                    color: leaveFilter === f ? '#3730A3' : textSecondary,
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {opsTab === 'inquiries' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {(['ALL', 'NEW', 'CONTACTED', 'CONVERTED'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setInqFilter(f)}
                  style={{
                    borderRadius: '8px',
                    padding: '4.5px 9px',
                    fontSize: '10.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: `1px solid ${inqFilter === f ? '#4F46E5' : cardBorder}`,
                    background: inqFilter === f ? '#EEF2FF' : 'transparent',
                    color: inqFilter === f ? '#3730A3' : textSecondary,
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
          </div>
        </div>

        <div className="max-h-[320px] overflow-y-auto pr-1">
        {opsTab === 'customers' && (
          <div style={{ display: 'grid', gap: '8px' }}>
            {filteredTodayCustomers.length === 0 ? (
              <p style={{ margin: 0, fontSize: '12px', color: textSecondary }}>No customer transactions recorded for the selected date &amp; filter.</p>
            ) : (
              filteredTodayCustomers.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: '11px',
                    background: cardAltBg,
                    border: `1px solid ${cardBorder}`,
                    fontSize: '12px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: textPrimary }}>
                      {c.name}{' '}
                      {c.phone ? (
                        <a href={`tel:${String(c.phone).replace(/[^+\d]/g, '')}`} className="text-[11px] font-semibold text-indigo-600 no-underline hover:underline">
                          ({c.phone})
                        </a>
                      ) : (
                        <span style={{ fontSize: '11px', color: textSecondary }}>(Walk-in)</span>
                      )}
                    </div>
                    <div style={{ fontSize: '11px', color: textSecondary }}>
                      {c.vertical} • {c.service} • {c.date}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="mono-num" style={{ fontWeight: 700, color: '#059669' }}>
                      ₹{Number(c.amount || 0).toLocaleString('en-IN')}
                    </span>
                    <span style={{ padding: '2px 8px', borderRadius: '999px', background: cardBg, border: `1px solid ${cardBorder}`, fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: textPrimary }}>
                      {c.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {opsTab === 'leaves' && (
          <div style={{ display: 'grid', gap: '8px' }}>
            {filteredLeaves.length === 0 ? (
              <p style={{ margin: 0, fontSize: '12px', color: textSecondary }}>No leave applications match this filter.</p>
            ) : (
              filteredLeaves.map((lv) => (
                <div
                  key={lv.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: '11px',
                    background: cardAltBg,
                    border: `1px solid ${cardBorder}`,
                    fontSize: '12px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: textPrimary }}>
                      {lv.name} <span style={{ fontSize: '10px', color: '#4F46E5' }}>({lv.kind})</span>
                    </div>
                    <div style={{ fontSize: '11px', color: textSecondary }}>
                      {lv.sub} • {lv.fromDate} → {lv.toDate} • {lv.reason}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {lv.status === 'pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            if (lv.kind === 'STUDENT') await adminService.approveStudentLeave(lv.id);
                            else await adminService.approveLeave(lv.id);
                            setMsg(`Leave approved for ${lv.name}`);
                            fetchMaster();
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            border: 'none',
                            borderRadius: '7px',
                            background: '#059669',
                            color: '#FFFFFF',
                            padding: '4.5px 9px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          <Check size={12} /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (lv.kind === 'STUDENT') await adminService.rejectStudentLeave(lv.id);
                            else await adminService.rejectLeave(lv.id);
                            setMsg(`Leave rejected for ${lv.name}`);
                            fetchMaster();
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            border: 'none',
                            borderRadius: '7px',
                            background: '#E11D48',
                            color: '#FFFFFF',
                            padding: '4.5px 9px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          <X size={12} /> Reject
                        </button>
                      </>
                    ) : (
                      <span style={{ padding: '2px 8px', borderRadius: '999px', background: cardBg, border: `1px solid ${cardBorder}`, fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: textPrimary }}>
                        {lv.status}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {opsTab === 'inquiries' && (
          <div style={{ display: 'grid', gap: '8px' }}>
            {filteredInquiries.length === 0 ? (
              <p style={{ margin: 0, fontSize: '12px', color: textSecondary }}>No inquiries match the selected vertical or status filter.</p>
            ) : (
              filteredInquiries.map((iq) => (
                <div
                  key={iq.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '9px 12px',
                    borderRadius: '11px',
                    background: cardAltBg,
                    border: `1px solid ${cardBorder}`,
                    fontSize: '12px',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <div style={{ fontWeight: 700, color: textPrimary }}>
                      {iq.name}{' '}
                      {iq.phone && (
                        <a href={`tel:${String(iq.phone).replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 no-underline hover:underline ml-1">
                          <PhoneCall size={10} /> {iq.phone}
                        </a>
                      )}
                    </div>
                    <div style={{ fontSize: '11px', color: textSecondary }} className="truncate">
                      {iq.vertical} • {iq.subject} {iq.notes ? `— ${iq.notes}` : ''}
                    </div>
                  </div>
                  <select
                    value={iq.status}
                    onChange={async (e) => {
                      const next = e.target.value;
                      if (iq.kind === 'SOFTWARE') {
                        await verticalsService.updateSoftwareInquiry(iq.id, next);
                      } else {
                        await adminService.updateInquiry(iq.id, { status: next });
                      }
                      setMsg(`Inquiry ${iq.code} marked ${next}`);
                      fetchMaster();
                    }}
                    style={{
                      borderRadius: '8px',
                      border: `1px solid ${cardBorder}`,
                      background: cardBg,
                      color: textPrimary,
                      padding: '4.5px 8px',
                      fontSize: '11px',
                      fontWeight: 700,
                    }}
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="CONVERTED">CONVERTED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
