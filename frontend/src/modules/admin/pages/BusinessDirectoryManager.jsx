/**
 * @file BusinessDirectoryManager.jsx
 * @description Clean, Fast Master Admin Executive Dashboard — Powered by real MongoDB aggregations.
 * Designed specifically for Master Oversight across Kashi Service's 5 businesses:
 *   - Unified Luminous White + Kashi Royal Wine/Pink (#3a034e / #be185d) & Gold (#a55908) theme
 *   - Authentic real-time DB KPIs (Revenue, Profit, Pending Dues, Inquiries, Users, Attendance & Leaves)
 *   - Compact 5-Business Directory Cards (no bloated auto-expanded sub-dashboards)
 *   - Real-time 7-Day Trend + Recent Live Inquiries & Appointments Feed
 * @module frontend/src/modules/admin/pages/BusinessDirectoryManager
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { dashboardFetcher } from '../../../services/api/admin/adminApi.js';
import {
  LayoutDashboard,
  Users,
  Globe,
  Scissors,
  PartyPopper,
  Compass,
  Key,
  Code2,
  TrendingUp,
  Clock,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Activity,
  BarChart3,
  PieChart,
  AlertCircle,
  IndianRupee,
  MessageSquare,
  Calendar,
  UserCheck,
  Building2,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Shield,
  DollarSign,
  Search,
} from 'lucide-react';

const VERTICAL_META = {
  'golden-beauty-parlour': {
    icon: Scissors,
    color: '#be185d',
    bgColor: '#fdf2f8',
    dashboardPath: '/admin/golden-beauty-parlour',
    usersPath: '/admin/users?business=PARLOUR',
    websitePath: '/storefront',
    submodules: [
      { label: 'Parlour Overview', path: '/admin/golden-beauty-parlour' },
      { label: 'Appointments & Meet', path: '/admin/parlour-appointments' },
      { label: 'POS Sales & Billing', path: '/admin/parlour-sales' },
      { label: 'Services & Plans', path: '/admin/parlour-services' },
    ],
  },
  'event-decoration': {
    icon: PartyPopper,
    color: '#a55908',
    bgColor: '#fffbeb',
    dashboardPath: '/admin/event-decoration',
    usersPath: '/admin/users?business=EVENTS',
    websitePath: '/events',
    submodules: [
      { label: 'Events Overview', path: '/admin/event-decoration' },
      { label: 'Event Packages', path: '/admin/event-decoration?tab=PACKAGES' },
      { label: 'Bookings & Inventory', path: '/admin/event-decoration?tab=BOOKINGS' },
      { label: 'Client Proposals', path: '/admin/event-decoration?tab=PROPOSALS' },
    ],
  },
  plotting: {
    icon: Compass,
    color: '#059669',
    bgColor: '#ecfdf5',
    dashboardPath: '/admin/plotting',
    usersPath: '/admin/plotting-users',
    websitePath: '/plotting',
    submodules: [
      { label: 'Plotting Overview', path: '/admin/plotting' },
      { label: 'Plots & Land Inventory', path: '/admin/plotting-inventory' },
      { label: 'Plot Inquiries', path: '/admin/plotting-inquiries' },
      { label: 'Sales Agents', path: '/admin/plotting-agents' },
    ],
  },
  'rent-office': {
    icon: Key,
    color: '#3a034e',
    bgColor: '#fdf4ff',
    dashboardPath: '/admin/rent-office',
    usersPath: '/admin/rent-tenants',
    websitePath: '/rent',
    submodules: [
      { label: 'Commercial Overview', path: '/admin/rent-office' },
      { label: 'Building Floors Master', path: '/admin/rent-floors' },
      { label: 'Electricity (Bijli) Bills', path: '/admin/electricity-billing' },
      { label: 'Owner Payout Ledger', path: '/admin/rental-owner-payments' },
    ],
  },
  'rb-software': {
    icon: Code2,
    color: '#4f46e5',
    bgColor: '#eef2ff',
    dashboardPath: '/admin/rb-software',
    usersPath: '/admin/software-clients',
    websitePath: '/software',
    submodules: [
      { label: 'Software Hub Overview', path: '/admin/rb-software' },
      { label: 'Categories & Services', path: '/admin/rb-software?tab=categories' },
      { label: 'Client Inquiries', path: '/admin/rb-software?tab=inquiries' },
      { label: 'Academy & Internships', path: '/admin/rb-software?tab=academy' },
    ],
  },
};

const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
  return `₹${num.toLocaleString('en-IN')}`;
};

const formatNumber = (num) => Number(num || 0).toLocaleString('en-IN');

const MiniBarChart = ({ data }) => {
  if (!data || data.length === 0) return null;
  const maxRev = Math.max(...data.map((d) => d.revenue || 0), 1);

  return (
    <div style={{ width: '100%' }}>
      <svg width="100%" height={116} viewBox={`0 0 ${data.length * 44} 116`} preserveAspectRatio="none">
        {data.map((d, i) => {
          const val = d.revenue || 0;
          const barH = val > 0 ? Math.max((val / maxRev) * 80, 6) : 4;
          return (
            <g key={i}>
              <rect
                x={i * 44 + 8}
                y={94 - barH}
                width={28}
                height={barH}
                rx={6}
                fill={val > 0 ? '#831843' : '#f1e4f3'}
                opacity={val > 0 ? 0.72 + (i / data.length) * 0.28 : 1}
              />
              <text x={i * 44 + 22} y={110} textAnchor="middle" fontSize="10" fill="#6b5b76" fontWeight="700">
                {d.day}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const DonutChart = ({ segments, size = 136 }) => {
  if (!segments || segments.length === 0) return null;
  const total = segments.reduce((s, seg) => s + (seg.revenue || 0), 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 12;
  const circumference = 2 * Math.PI * r;
  let accumulated = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {total === 0 ? (
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1e4f3" strokeWidth={18} />
      ) : (
        segments.map((seg, i) => {
          const pct = seg.revenue / total;
          if (pct <= 0) return null;
          const dashLen = circumference * pct;
          const dashOffset = -circumference * accumulated;
          accumulated += pct;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={18}
              strokeDasharray={`${dashLen} ${circumference - dashLen}`}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90, ${cx}, ${cy})`}
            />
          );
        })
      )}
      <circle cx={cx} cy={cy} r={r - 14} fill="#ffffff" />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="13" fontWeight="900" fill="#3a034e">
        {total > 0 ? formatCurrency(total) : '₹0'}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize="9" fill="#6b5b76" fontWeight="700">
        {total > 0 ? 'Activity Share' : 'No Revenue Yet'}
      </text>
    </svg>
  );
};

export default function BusinessDirectoryManager() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [revenuePeriod, setRevenuePeriod] = useState('MONTH'); // 'TODAY' | 'MONTH' | 'ALL'
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCard, setExpandedCard] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const response = await dashboardFetcher.getBusinessOverview();
      const payload = response?.data?.data || response?.data || response;

      if (payload && payload.verticals) {
        setData(payload);
        setLastRefreshed(new Date());
      } else {
        setError('Unable to read Master Dashboard data from server.');
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to sync Master Dashboard metrics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const globalRollup = data?.globalRollup || {};
  const verticals = data?.verticals || {};
  const revenueTrend = data?.revenueTrend || [];
  const revenueDistribution = data?.revenueDistribution || [];
  const recentInquiries = data?.recentInquiries || [];
  const recentAppointments = data?.recentAppointments || [];
  const systemHealth = data?.systemHealth || {};

  const activeRevenueValue =
    revenuePeriod === 'TODAY'
      ? globalRollup.todayRevenue
      : revenuePeriod === 'ALL'
      ? globalRollup.totalRevenue
      : globalRollup.monthlyRevenue;

  const verticalEntries = useMemo(() => {
    const list = Object.entries(verticals).map(([key, v]) => ({
      key,
      ...v,
      ...VERTICAL_META[key],
    }));
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (v) =>
        v.name?.toLowerCase().includes(q) ||
        v.type?.toLowerCase().includes(q) ||
        v.submodules?.some((s) => s.label.toLowerCase().includes(q))
    );
  }, [verticals, searchQuery]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '1440px', margin: '0 auto' }}>
      {/* ── 1. Master Header (Clean Minimal Title + Actions) ── */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #f1e4f3',
          borderRadius: '16px',
          padding: 'clamp(0.9rem, 2vw, 1.25rem) clamp(1rem, 2vw, 1.4rem)',
          boxShadow: '0 4px 16px rgba(58, 3, 78, 0.04)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 2.3vw, 1.55rem)', fontWeight: 900, color: '#1f0728', letterSpacing: '-0.02em' }}>
            Kashi Service Master Overview
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => fetchData(true)}
            disabled={refreshing}
            style={{
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #e9d5ff',
              background: '#fdf4ff',
              color: '#3a034e',
              fontSize: '12.5px',
              fontWeight: 800,
              cursor: refreshing ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            <span>{refreshing ? 'Syncing...' : 'Refresh DB'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              padding: '9px 15px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
              color: '#ffffff',
              fontSize: '12.5px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px rgba(131, 24, 67, 0.2)',
            }}
          >
            <Globe size={14} />
            <span>Public Portal</span>
          </button>
        </div>
      </div>

      {/* ── Error Banner ── */}
      {error && !loading && (
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '14px',
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#991b1b', fontSize: '13.5px', fontWeight: 700 }}>
            <AlertCircle size={18} color="#dc2626" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchData()}
            style={{
              padding: '7px 14px',
              borderRadius: '8px',
              border: 'none',
              background: '#dc2626',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* ── Loading Skeleton ── */}
      {loading && (
        <div className="admin-kpi-grid-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.15rem', height: '104px' }} />
          ))}
        </div>
      )}

      {/* ── Main Content ── */}
      {!loading && data && (
        <>
          {/* ── 2. Essential Master KPI Cards (2/row Mobile, 3/row Tablet & Laptop) ── */}
          <div className="admin-kpi-grid-3">
            {/* Revenue Card with Period Filter */}
            <div
              style={{
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 65%, #a55908 100%)',
                borderRadius: '16px',
                padding: '1.15rem',
                color: '#ffffff',
                boxShadow: '0 8px 22px rgba(58, 3, 78, 0.16)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, opacity: 0.9 }}>Revenue</span>
                <div style={{ display: 'flex', gap: '3px', background: 'rgba(255,255,255,0.16)', borderRadius: '6px', padding: '2px' }}>
                  {[
                    { id: 'TODAY', label: 'Today' },
                    { id: 'MONTH', label: 'Month' },
                    { id: 'ALL', label: 'All' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setRevenuePeriod(p.id)}
                      style={{
                        border: 'none',
                        borderRadius: '4px',
                        padding: '2px 6px',
                        fontSize: '10px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        background: revenuePeriod === p.id ? '#ffffff' : 'transparent',
                        color: revenuePeriod === p.id ? '#3a034e' : '#ffffff',
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900 }}>{formatCurrency(activeRevenueValue)}</div>
              <div style={{ fontSize: '11px', opacity: 0.88 }}>
                Today: {formatCurrency(globalRollup.todayRevenue)} • All: {formatCurrency(globalRollup.totalRevenue)}
              </div>
            </div>

            {/* Net Profit & Expenses */}
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#6b5b76' }}>Monthly Net Profit</span>
                <TrendingUp size={16} color="#059669" />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: (globalRollup.totalNetProfit || 0) >= 0 ? '#059669' : '#dc2626' }}>
                {formatCurrency(globalRollup.totalNetProfit)}
              </div>
              <div style={{ fontSize: '11px', color: '#6b5b76', fontWeight: 600 }}>
                Expenses: {formatCurrency(globalRollup.totalMonthlyExpenses)}
              </div>
            </div>

            {/* Pending Dues */}
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#6b5b76' }}>Pending Dues</span>
                <Clock size={16} color="#a55908" />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#a55908' }}>
                {formatCurrency(globalRollup.totalPendingPayments)}
              </div>
              <div style={{ fontSize: '11px', color: '#6b5b76', fontWeight: 600 }}>
                Unpaid Bills & Rent Balance
              </div>
            </div>

            {/* Active Customer Inquiries */}
            <div
              onClick={() => navigate('/admin/customer-requests')}
              style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.15rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '6px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#6b5b76' }}>Total Inquiries</span>
                <MessageSquare size={16} color="#be185d" />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#3a034e' }}>
                {formatNumber(globalRollup.totalInquiries)}
              </div>
              <div style={{ fontSize: '11px', color: '#be185d', fontWeight: 700 }}>
                {formatNumber(globalRollup.totalPendingInquiries)} Pending Follow-up →
              </div>
            </div>

            {/* Clients & Registered Users */}
            <div
              onClick={() => navigate('/admin/users')}
              style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.15rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '6px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#6b5b76' }}>Clients & Users</span>
                <Users size={16} color="#3a034e" />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#3a034e' }}>
                {formatNumber(globalRollup.totalUsers)}
              </div>
              <div style={{ fontSize: '11px', color: '#6b5b76', fontWeight: 600 }}>
                {formatNumber(globalRollup.totalCustomers)} Clients • {formatNumber(globalRollup.totalStudents)} Students
              </div>
            </div>

            {/* Staff Attendance & Leaves */}
            <div
              onClick={() => navigate('/admin/staff-attendance')}
              style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.15rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '6px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#6b5b76' }}>Staff Today</span>
                <UserCheck size={16} color="#059669" />
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#3a034e' }}>
                {formatNumber(globalRollup.todayCheckedInStaff)} / {formatNumber(globalRollup.totalStaff)}
              </div>
              <div style={{ fontSize: '11px', color: globalRollup.pendingLeavesCount > 0 ? '#a55908' : '#059669', fontWeight: 700 }}>
                {formatNumber(globalRollup.pendingLeavesCount)} Leave Requests • {formatNumber(globalRollup.totalBranches)} Branches
              </div>
            </div>
          </div>

          {/* ── 3. Master Quick Controls Bar (2/row Mobile, 3/row Tablet & Laptop) ── */}
          <div className="admin-kpi-grid-3">
            {[
              { label: 'All Users & Auth', path: '/admin/users', icon: Users },
              { label: 'Role Permissions', path: '/admin/roles', icon: Shield },
              { label: 'Staff Attendance', path: '/admin/staff-attendance', icon: Clock },
              { label: 'Leave Requests', path: '/admin/leave-management', icon: Calendar },
              { label: 'Staff Payroll', path: '/admin/staff-salary', icon: DollarSign },
              { label: 'Branch Settings', path: '/admin/branches', icon: Building2 },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={idx}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    background: '#ffffff',
                    border: '1px solid #f1e4f3',
                    color: '#3a034e',
                    textDecoration: 'none',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    boxShadow: '0 2px 6px rgba(58, 3, 78, 0.03)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <Icon size={15} color="#be185d" />
                    <span>{item.label}</span>
                  </span>
                  <ArrowUpRight size={14} color="#a55908" />
                </NavLink>
              );
            })}
          </div>

          {/* ── 4. 5 Business Verticals Summary Directory (Compact, Clean, Never Cluttered) ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#3a034e' }}>
                  Business Portals Directory (5 Businesses)
                </h2>
                <div style={{ fontSize: '12px', color: '#6b5b76' }}>
                  Open any dedicated business dashboard or manage its users directly
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#ffffff',
                  border: '1px solid #e9d5ff',
                  borderRadius: '10px',
                  padding: '6px 12px',
                }}
              >
                <Search size={14} color="#be185d" />
                <input
                  type="text"
                  placeholder="Filter business..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', outline: 'none', fontSize: '12.5px', color: '#3a034e', width: '160px', background: 'transparent' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1rem' }}>
              {verticalEntries.map((b) => {
                const VIcon = b.icon || LayoutDashboard;
                const isExpanded = expandedCard === b.key;
                return (
                  <div
                    key={b.key}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #f1e4f3',
                      borderRadius: '16px',
                      padding: '1.15rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.9rem',
                      boxShadow: '0 4px 14px rgba(58, 3, 78, 0.04)',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          <div
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '10px',
                              background: b.bgColor,
                              color: b.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <VIcon size={19} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#3a034e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {b.name}
                            </div>
                            <div style={{ fontSize: '11px', color: '#6b5b76', fontWeight: 600 }}>{b.type}</div>
                          </div>
                        </div>
                        <a
                          href={b.websitePath}
                          target="_blank"
                          rel="noreferrer"
                          title="Open Public Website"
                          style={{
                            padding: '4px 8px',
                            borderRadius: '7px',
                            border: '1px solid #e9d5ff',
                            background: '#fdf4ff',
                            color: '#3a034e',
                            fontSize: '11px',
                            fontWeight: 700,
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            flexShrink: 0,
                          }}
                        >
                          <span>Site</span>
                          <ExternalLink size={11} />
                        </a>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, 1fr)',
                          gap: '6px',
                          background: '#fffdfa',
                          border: '1px solid #f1e4f3',
                          borderRadius: '10px',
                          padding: '8px',
                          textAlign: 'center',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '10px', color: '#6b5b76', fontWeight: 600 }}>Revenue</div>
                          <div style={{ fontSize: '13px', fontWeight: 900, color: '#3a034e' }}>{formatCurrency(b.totalRevenue)}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '10px', color: '#6b5b76', fontWeight: 600 }}>{b.activeItemsLabel || 'Active'}</div>
                          <div style={{ fontSize: '13px', fontWeight: 900, color: b.color }}>{formatNumber(b.activeItems)}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '10px', color: '#6b5b76', fontWeight: 600 }}>Users</div>
                          <div style={{ fontSize: '13px', fontWeight: 900, color: '#3a034e' }}>{formatNumber(b.totalUsers)}</div>
                        </div>
                      </div>
                    </div>

                    {isExpanded && b.submodules?.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '4px', borderTop: '1px dashed #e9d5ff' }}>
                        {b.submodules.map((sm, sIdx) => (
                          <NavLink
                            key={sIdx}
                            to={sm.path}
                            style={{
                              padding: '6px 10px',
                              borderRadius: '8px',
                              background: '#fdf8ff',
                              color: '#3a034e',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              textDecoration: 'none',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <span>{sm.label}</span>
                            <ArrowUpRight size={12} color="#be185d" />
                          </NavLink>
                        ))}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <NavLink
                        to={b.dashboardPath}
                        style={{
                          flex: 1,
                          padding: '8px 12px',
                          borderRadius: '9px',
                          background: 'linear-gradient(135deg, #3a034e 0%, #831843 100%)',
                          color: '#ffffff',
                          fontSize: '12px',
                          fontWeight: 800,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                        }}
                      >
                        <LayoutDashboard size={13} />
                        <span>Open Dashboard</span>
                      </NavLink>
                      <button
                        type="button"
                        onClick={() => setExpandedCard(isExpanded ? null : b.key)}
                        style={{
                          padding: '8px 10px',
                          borderRadius: '9px',
                          border: '1px solid #e9d5ff',
                          background: '#fdf4ff',
                          color: '#3a034e',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                        title="Toggle quick links"
                      >
                        {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── 5. Analytics Row (7-Day Real Revenue + Vertical Activity Distribution) ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '1rem' }}>
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BarChart3 size={17} color="#be185d" />
                  <span style={{ fontWeight: 900, fontSize: '0.95rem', color: '#3a034e' }}>Revenue Trend (Last 7 Days)</span>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#a55908' }}>DB Paid Bills</span>
              </div>
              <MiniBarChart data={revenueTrend} />
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.75rem' }}>
                <PieChart size={17} color="#a55908" />
                <span style={{ fontWeight: 900, fontSize: '0.95rem', color: '#3a034e' }}>Vertical Activity Share</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                <DonutChart segments={revenueDistribution} size={130} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {revenueDistribution.map((seg, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: seg.color, flexShrink: 0 }} />
                      <span style={{ color: '#52415c', fontWeight: 600, minWidth: '130px' }}>{seg.name}</span>
                      <span style={{ fontWeight: 800, color: '#3a034e' }}>{seg.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── 6. Live Database Feed: Recent Inquiries & Recent Appointments ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: '1rem' }}>
            {/* Recent Customer Inquiries */}
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span style={{ fontWeight: 900, fontSize: '0.95rem', color: '#3a034e' }}>Recent Customer Inquiries (DB)</span>
                <NavLink to="/admin/customer-requests" style={{ fontSize: '12px', fontWeight: 800, color: '#be185d', textDecoration: 'none' }}>
                  View All →
                </NavLink>
              </div>
              {recentInquiries.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: '#6b5b76', fontSize: '12.5px', background: '#fffdfa', borderRadius: '10px', border: '1px dashed #e9d5ff' }}>
                  No recent inquiries recorded in database yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {recentInquiries.map((inq) => (
                    <div
                      key={inq._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 10px',
                        borderRadius: '10px',
                        background: '#fffdfa',
                        border: '1px solid #f1e4f3',
                        gap: '8px',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#3a034e' }}>{inq.customerName}</div>
                        <div style={{ fontSize: '11px', color: '#6b5b76', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {inq.serviceName || inq.serviceType} • {inq.customerPhone}
                        </div>
                      </div>
                      <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', background: '#fdf4ff', color: '#be185d', flexShrink: 0 }}>
                        {inq.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Appointments */}
            <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span style={{ fontWeight: 900, fontSize: '0.95rem', color: '#3a034e' }}>Recent Appointments (DB)</span>
                <NavLink to="/admin/parlour-appointments" style={{ fontSize: '12px', fontWeight: 800, color: '#be185d', textDecoration: 'none' }}>
                  Manage →
                </NavLink>
              </div>
              {recentAppointments.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: '#6b5b76', fontSize: '12.5px', background: '#fffdfa', borderRadius: '10px', border: '1px dashed #e9d5ff' }}>
                  No appointments recorded in database yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {recentAppointments.map((apt) => (
                    <div
                      key={apt._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 10px',
                        borderRadius: '10px',
                        background: '#fffdfa',
                        border: '1px solid #f1e4f3',
                        gap: '8px',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#3a034e' }}>{apt.customer}</div>
                        <div style={{ fontSize: '11px', color: '#6b5b76' }}>
                          Staff: {apt.staff} • {apt.date || 'Today'}
                        </div>
                      </div>
                      <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', background: '#ecfdf5', color: '#059669', flexShrink: 0, textTransform: 'uppercase' }}>
                        {apt.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
