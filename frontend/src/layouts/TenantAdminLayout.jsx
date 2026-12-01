/**
 * @file TenantAdminLayout.jsx
 * @description Master Luxury Admin Layout with dedicated business vertical sidebars:
 *   1. 💄 Golden Beauty Parlour (Purple Theme #241434 with Crown logo & user screenshot menu)
 *   2. 🏡 Kashi Plotting Services (Forest Green Theme #0a2618 with House/Tree logo & user screenshot menu)
 *   3. Multi-business quick switcher to seamlessly jump between Parlour, Plotting, Events, Rent & Software
 * @module frontend/src/layouts/TenantAdminLayout
 */

import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Scissors,
  PartyPopper,
  Compass,
  Key,
  Code2,
  LayoutDashboard,
  Users,
  UserCheck,
  GraduationCap,
  Calendar,
  CreditCard,
  Package,
  Globe,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Sun,
  Moon,
  Bell,
  UserCog,
  Crown,
  Shield,
  HeartHandshake,
  Tag,
  BarChart3,
  Download,
  Headphones,
  Search,
  MessageSquare,
  Layers,
  Box,
  ShoppingBag,
  Trees,
  Home,
  Zap,
  Building,
  HelpCircle,
  Image,
  MessageSquareQuote,
  Database,
  Cloud,
  FileText,
  Camera,
  Video,
  Clock,
  DollarSign,
  Award,
  Maximize2,
} from 'lucide-react';
import { useTenantAdmin } from '../context/TenantAdminContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { inquiryFetcher } from '../services/api/admin/adminApi.js';

export const TenantAdminLayout = () => {
  const { user, logout, isLoading } = useTenantAdmin();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 1024 : false));
  const [bellOpen, setBellOpen] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [pendingInquiryCount, setPendingInquiryCount] = useState(0);
  const topbarDropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Fetch recent customer inquiries for top-right Notification Bell dropdown
  useEffect(() => {
    let active = true;
    const loadTopbarNotifications = async () => {
      try {
        const res = await inquiryFetcher.list({ limit: 6 });
        const list = res?.data?.inquiries || res?.data?.data || res?.data || [];
        if (!active || !Array.isArray(list)) return;
        setRecentInquiries(list.slice(0, 6));
        const pending = list.filter((i) => !i.status || String(i.status).toLowerCase() === 'pending').length;
        setPendingInquiryCount(pending || list.length);
      } catch {
        // Keep clean empty fallback when offline
      }
    };
    loadTopbarNotifications();
    return () => {
      active = false;
    };
  }, [location.pathname]);

  // Close topbar dropdowns on outside click or Escape
  useEffect(() => {
    const handleOutside = (e) => {
      if (topbarDropdownRef.current && !topbarDropdownRef.current.contains(e.target)) {
        setBellOpen(false);
        setQuickMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setBellOpen(false);
        setQuickMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  // Listen for window resize to toggle mobile mode smoothly
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close mobile sidebar & topbar dropdowns on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setBellOpen(false);
    setQuickMenuOpen(false);
  }, [location.pathname, location.search]);

  // Determine current active business vertical: 'PARLOUR' | 'PLOTTING' | 'RENT' | 'EVENTS' | 'SOFTWARE'
  const isPlottingRoute =
    location.pathname.includes('plotting') ||
    location.pathname.includes('plot') ||
    location.pathname.includes('kashiplot');

  const isRentRoute =
    location.pathname.includes('rent') ||
    location.pathname.includes('office') ||
    location.pathname.includes('commercial') ||
    location.pathname.includes('godam');

  const isEventsRoute =
    location.pathname.includes('event') ||
    location.pathname.includes('jay-gurudev') ||
    location.pathname.includes('decor') ||
    location.pathname.includes('aadiyogi');

  const isSoftwareRoute =
    location.pathname.includes('software') ||
    location.pathname.includes('tech') ||
    location.pathname.includes('media') ||
    location.pathname.includes('photography') ||
    location.pathname.includes('videography') ||
    location.pathname.includes('camera');

  const [activeVertical, setActiveVertical] = useState(
    isSoftwareRoute
      ? 'SOFTWARE'
      : isEventsRoute
      ? 'EVENTS'
      : isRentRoute
      ? 'RENT'
      : isPlottingRoute
      ? 'PLOTTING'
      : 'PARLOUR'
  );

  useEffect(() => {
    if (isSoftwareRoute) {
      setActiveVertical('SOFTWARE');
    } else if (isEventsRoute) {
      setActiveVertical('EVENTS');
    } else if (isRentRoute) {
      setActiveVertical('RENT');
    } else if (isPlottingRoute) {
      setActiveVertical('PLOTTING');
    } else if (
      location.pathname.includes('parlour') ||
      location.pathname.includes('beauty') ||
      location.pathname === '/admin/dashboard' ||
      location.pathname === '/admin'
    ) {
      setActiveVertical('PARLOUR');
    }
  }, [location.pathname, isPlottingRoute, isRentRoute, isEventsRoute, isSoftwareRoute]);

  // ══════════════════════════════════════════════════════════════════════════
  // INDEPENDENT SIMPLE DROPDOWN STATE (Master, Parlour, Event, Plot, Rent, etc.)
  // ══════════════════════════════════════════════════════════════════════════
  const [openSections, setOpenSections] = useState({
    master: true,
    parlour: false,
    events: false,
    plotting: false,
    rent: false,
    software: false,
    system: false,
  });

  // Independent toggle handler — toggles only the targeted key, NEVER closes others!
  const toggleSection = (id, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const expandAllSections = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setOpenSections({
      master: true,
      parlour: true,
      events: true,
      plotting: true,
      rent: true,
      software: true,
      system: true,
    });
  };

  const collapseAllSections = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setOpenSections({
      master: false,
      parlour: false,
      events: false,
      plotting: false,
      rent: false,
      software: false,
      system: false,
    });
  };

  // Auto-open active module on route change without closing others
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const business = (searchParams.get('business') || searchParams.get('vertical') || '').toUpperCase();

    if (business === 'PARLOUR') {
      setOpenSections((prev) => ({ ...prev, parlour: true }));
    } else if (business === 'EVENTS') {
      setOpenSections((prev) => ({ ...prev, events: true }));
    } else if (business === 'PLOTTING') {
      setOpenSections((prev) => ({ ...prev, plotting: true }));
    } else if (business === 'RENT') {
      setOpenSections((prev) => ({ ...prev, rent: true }));
    } else if (business === 'SOFTWARE') {
      setOpenSections((prev) => ({ ...prev, software: true }));
    } else if (business === 'SYSTEM' || location.pathname.includes('system')) {
      setOpenSections((prev) => ({ ...prev, system: true }));
    } else if (
      location.pathname === '/admin/dashboard' ||
      (location.pathname === '/admin/users' && !business) ||
      location.pathname.includes('role') ||
      location.pathname.includes('master')
    ) {
      setOpenSections((prev) => ({ ...prev, master: true }));
    } else if (isSoftwareRoute) {
      setOpenSections((prev) => ({ ...prev, software: true }));
    } else if (isEventsRoute) {
      setOpenSections((prev) => ({ ...prev, events: true }));
    } else if (isRentRoute) {
      setOpenSections((prev) => ({ ...prev, rent: true }));
    } else if (isPlottingRoute) {
      setOpenSections((prev) => ({ ...prev, plotting: true }));
    } else if (
      location.pathname.includes('parlour') ||
      location.pathname.includes('beauty')
    ) {
      setOpenSections((prev) => ({ ...prev, parlour: true }));
    }
  }, [location.pathname, location.search, isSoftwareRoute, isEventsRoute, isRentRoute, isPlottingRoute]);

  // ══════════════════════════════════════════════════════════════════════════
  // SIMPLE BUSINESS DROPDOWN DATA (Folder with Overview & User Management)
  // ══════════════════════════════════════════════════════════════════════════
  const menuDropdownSections = [
    {
      id: 'master',
      title: 'Master Management',
      shortTitle: 'Master Management',
      iconEmoji: '👑',
      accentColor: '#3a034e',
      badge: 'Master',
      badgeBg: '#3a034e',
      items: [
        { label: 'Master Overview', path: '/admin/dashboard', icon: LayoutDashboard, badge: 'Overview' },
        { label: 'All Users & Credentials', path: '/admin/users', icon: Key || Users, badge: 'Auth' },
        { label: 'Role Management', path: '/admin/roles', icon: Shield, badge: 'Roles' },
        { label: 'Unified Multi-Attendance', path: '/admin/staff-attendance', icon: Clock, badge: 'Punch' },
        { label: 'Leave Management', path: '/admin/leave-management', icon: Calendar, badge: 'Leaves' },
        { label: 'Staff Salary & Payroll', path: '/admin/staff-salary', icon: DollarSign, badge: 'Payroll' },
      ],
    },
    {
      id: 'parlour',
      title: 'Golden Beauty Parlour',
      shortTitle: 'Golden Beauty Parlour',
      iconEmoji: '💄',
      accentColor: '#be185d',
      badge: 'Salon',
      badgeBg: '#831843',
      items: [
        { label: 'Beauty Parlour Overview', path: '/admin/golden-beauty-parlour', icon: LayoutDashboard, badge: 'Overview' },
        { label: 'Customer Inquiries & Requests', path: '/admin/parlour-inquiries', icon: MessageSquare, badge: 'Inquiries' },
        { label: 'Appointment Requests', path: '/admin/parlour-appointments', icon: Calendar, badge: 'Bookings' },
        { label: 'Sale', path: '/admin/parlour-sales', icon: ShoppingBag, badge: 'Sale' },
        { label: 'Products & Stock Inventory', path: '/admin/parlour-products', icon: Box, badge: 'Stock' },
        { label: 'Live Floor Queue & Slots', path: '/admin/parlour-queue', icon: Clock, badge: 'Live Floor' },
        { label: 'Issue Salon Product', path: '/admin/parlour-assignments', icon: Package, badge: 'Issue' },
        { label: 'Salary', path: '/admin/parlour-salary', icon: Users, badge: 'Salary' },
        { label: 'Certificate Generator', path: '/admin/parlour-certificates', icon: Award, badge: 'Certificate' },
        { label: 'Salon Photo & Video Gallery', path: '/admin/parlour-gallery', icon: Video, badge: 'Gallery' },
        { label: 'Parlour Services', path: '/admin/parlour-services', icon: Scissors, badge: 'Services' },
        { label: 'Sub-Services Master', path: '/admin/parlour-subservices', icon: Scissors, badge: 'Master' },
        { label: 'Parlour Plans & Packages', path: '/admin/parlour-plans', icon: Layers, badge: 'Plans' },
        { label: 'Parlour Offers & Coupons', path: '/admin/parlour-offers', icon: Tag, badge: 'Offers' },
        { label: 'Parlour Academy Students', path: '/admin/parlour-students', icon: GraduationCap, badge: 'Academy' },
        { label: 'Parlour Users', path: '/admin/users?business=PARLOUR', icon: Users, badge: 'Users' },
      ],
    },
    {
      id: 'events',
      title: 'Jaygurudev Event & Management',
      shortTitle: 'Jaygurudev Event & Mgmt',
      iconEmoji: '🔱',
      accentColor: '#a55908',
      badge: 'Event',
      badgeBg: '#a55908',
      items: [
        { label: 'Overview', path: '/admin/event-decoration', icon: LayoutDashboard, badge: 'Overview' },
        { label: 'Events & Services', path: '/admin/event-decoration?tab=EVENTS', icon: Sparkles, badge: 'Services' },
        { label: 'Event Package', path: '/admin/event-decoration?tab=PACKAGES', icon: Package, badge: 'Packages' },
        { label: 'Bookings & Inventory Billing', path: '/admin/event-decoration?tab=BOOKINGS', icon: Calendar, badge: 'Bookings' },
        { label: 'Customer Requests & Proposals', path: '/admin/event-decoration?tab=PROPOSALS', icon: FileText, badge: 'Requests' },
        { label: 'Event Photo & Video Gallery', path: '/admin/event-decoration?tab=GALLERY', icon: Video, badge: 'Gallery' },
        { label: 'Event Users', path: '/admin/users?business=EVENTS', icon: Users, badge: 'Users' },
      ],
    },
    {
      id: 'plotting',
      title: 'Plotting & Real Estate',
      shortTitle: 'Plotting & Real Estate',
      iconEmoji: '🏡',
      accentColor: '#3a034e',
      badge: 'Plots',
      badgeBg: '#3a034e',
      items: [
        { label: 'Plotting Overview', path: '/admin/plotting', icon: LayoutDashboard, badge: 'Overview' },
        { label: 'Plot Inquiries & Requests', path: '/admin/plotting-inquiries', icon: MessageSquare, badge: 'Inquiries' },
        { label: 'Plots & Land Inventory', path: '/admin/plotting-inventory', icon: Trees, badge: 'Plots' },
        { label: 'Project Media & Video Gallery', path: '/admin/plotting-gallery', icon: Video, badge: 'Gallery' },
        { label: 'Plot Buyers & Clients', path: '/admin/plotting-users', icon: Users, badge: 'Buyers' },
        { label: 'Sales Agents & Commission', path: '/admin/plotting-agents', icon: Compass, badge: 'Agents' },
      ],
    },
    {
      id: 'rent',
      title: 'Office & Rental Management',
      shortTitle: 'Office & Rental Mgmt',
      iconEmoji: '🏢',
      accentColor: '#831843',
      badge: 'Rent',
      badgeBg: '#831843',
      items: [
        { label: 'Commercial Halls (L×W×H)', path: '/admin/rent-halls', icon: Maximize2 || Building, badge: 'Halls' },
        { label: 'Building Floors Master', path: '/admin/rent-floors', icon: Layers, badge: 'Floors' },
        { label: 'Residential & Brokerage', path: '/admin/rent-office?tab=residential', icon: Home, badge: 'Brokerage' },
        { label: '⚡ Electricity (Bijli) Bills', path: '/admin/electricity-billing', icon: Zap, badge: 'Bijli Bill' },
        { label: '👤 Owner Rent & Payouts', path: '/admin/rental-owner-payments', icon: DollarSign || CreditCard, badge: 'Owner Payout' },
        { label: 'Rental Tenants & Users', path: '/admin/rent-tenants', icon: Users, badge: 'Tenants' },
      ],
    },
    {
      id: 'software',
      title: 'RB Software & Tech Hub',
      shortTitle: 'RB Software & Tech Hub',
      iconEmoji: '💻',
      accentColor: '#be185d',
      badge: 'Software',
      badgeBg: '#3a034e',
      items: [
        { label: 'Categories & Services', path: '/admin/rb-software?tab=categories', icon: Code2, badge: 'Catalog' },
        { label: 'Projects Portfolio', path: '/admin/rb-software?tab=projects', icon: Globe, badge: 'Projects' },
        { label: 'Client Inquiries', path: '/admin/rb-software?tab=inquiries', icon: MessageSquare, badge: 'Inquiries' },
        { label: 'Computer Academy & Fees', path: '/admin/rb-software?tab=academy', icon: GraduationCap, badge: 'Academy' },
        { label: 'Internship CRM & Letters', path: '/admin/rb-software?tab=internship', icon: Award, badge: 'Interns' },
        { label: 'Trainers & Staff Payroll', path: '/admin/rb-software?tab=staff', icon: DollarSign, badge: 'Payroll' },
        { label: 'Software Clients', path: '/admin/software-clients', icon: Users, badge: 'Clients' },
      ],
    },
    {
      id: 'system',
      title: 'Central Administration',
      shortTitle: 'Central Administration',
      iconEmoji: '⚙️',
      accentColor: '#52415c',
      badge: 'System',
      badgeBg: '#52415c',
      items: [
        { label: 'Configuration', path: '/admin/system/config', icon: Settings, badge: 'Config' },
      ],
    },
  ];

  // Colors & Configuration for Active Vertical
  const isParlour = activeVertical === 'PARLOUR';
  const isPlotting = activeVertical === 'PLOTTING';
  const isRent = activeVertical === 'RENT';
  const isEvents = activeVertical === 'EVENTS';
  const isSoftware = activeVertical === 'SOFTWARE';

  // Unified Luminous White Sidebar Theme matching the Kashi Service Logo
  const sidebarBg = '#ffffff';
  const activePillBg = '#3a034e';
  const activeTextColor = '#ffffff';
  const accentColor = '#be185d';

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fffdfa' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '50%', border: '3.5px solid #3a034e', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', maxWidth: '100vw', overflowX: 'hidden', background: '#fffdfa', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
      {/* ── Mobile Backdrop Overlay (Click to close drawer) ── */}
      {isMobile && mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 99998,
            transition: 'opacity 0.25s ease',
          }}
        />
      )}

      {/* ── Left Branded Sidebar (Desktop fixed 260px, Mobile drawer 280px) ── */}
      <aside
        className={`admin-sidebar-drawer ${mobileMenuOpen ? 'drawer-open' : ''}`}
        style={{
          width: isMobile ? '280px' : '260px',
          background: '#ffffff',
          color: '#0f172a',
          borderRight: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: isMobile ? 99999 : 50,
          overflowY: 'auto',
          boxShadow: isMobile ? '8px 0 30px rgba(0,0,0,0.15)' : '2px 0 12px rgba(0,0,0,0.03)',
          transform: isMobile ? (mobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)') : 'translateX(0)',
          transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Master Corporate Brand Logo (Pure White Background for Crisp Contrast) */}
        <div
          style={{
            padding: '20px 18px 16px',
            borderBottom: '1px solid #e2e8f0',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            position: 'relative',
          }}
          onClick={() => navigate('/admin/dashboard')}
          title="Kashi Service Multi-Business Administration"
        >
          <img
            src="/kashi-logo.png"
            alt="Kashi Service Logo"
            style={{
              maxHeight: '56px',
              maxWidth: '100%',
              width: 'auto',
              objectFit: 'contain',
              display: 'block',
            }}
          />
          {isMobile && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMobileMenuOpen(false);
              }}
              style={{
                position: 'absolute',
                top: '16px',
                right: '12px',
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748b',
                cursor: 'pointer',
              }}
              title="Close Navigation"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* ── Main Navigation: Independent Multi-Level Dropdowns ── */}
        <div style={{ padding: '0.85rem 0.75rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, background: '#ffffff' }}>
          {/* Section Divider & Expand / Collapse Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.4rem 0.35rem 0.35rem' }}>
            <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 800, color: '#64748b' }}>
              BUSINESS MODULES
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                type="button"
                onClick={expandAllSections}
                title="Expand all dropdowns"
                style={{
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  color: '#475569',
                  fontSize: '9.5px',
                  fontWeight: 700,
                  padding: '3px 7px',
                  cursor: 'pointer',
                }}
              >
                + Expand All
              </button>
              <button
                type="button"
                onClick={collapseAllSections}
                title="Collapse all dropdowns"
                style={{
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  color: '#475569',
                  fontSize: '9.5px',
                  fontWeight: 700,
                  padding: '3px 7px',
                  cursor: 'pointer',
                }}
              >
                - Collapse All
              </button>
            </div>
          </div>

          {/* Dropdown Sections (Each completely independent) */}
          {menuDropdownSections.map((section) => {
            const isSectionOpen = !!openSections[section.id];
            return (
              <div
                key={section.id}
                style={{
                  borderRadius: '12px',
                  background: isSectionOpen ? '#fdf8ff' : '#ffffff',
                  border: `1px solid ${isSectionOpen ? '#e9d5ff' : '#f1e4f3'}`,
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                  marginTop: '3px',
                  boxShadow: isSectionOpen ? '0 2px 8px rgba(58, 3, 78, 0.05)' : 'none',
                }}
              >
                {/* Level 1: Main Business Dropdown Header */}
                <div
                  onClick={(e) => toggleSection(section.id, e)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 12px',
                    cursor: 'pointer',
                    background: isSectionOpen ? '#fdf4ff' : '#ffffff',
                    userSelect: 'none',
                    transition: 'background 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = isSectionOpen ? '#f5eaf9' : '#fffdfa';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = isSectionOpen ? '#fdf4ff' : '#ffffff';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span style={{ fontSize: '16px', flexShrink: 0 }}>{section.iconEmoji}</span>
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: '0.83rem',
                        color: isSectionOpen ? '#3a034e' : '#2e1039',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {section.shortTitle}
                    </span>
                    {section.badge && (
                      <span
                        style={{
                          fontSize: '9px',
                          fontWeight: 800,
                          background: isSectionOpen ? (section.badgeBg || '#3a034e') : '#fdf4ff',
                          color: isSectionOpen ? '#ffffff' : '#3a034e',
                          border: isSectionOpen ? 'none' : '1px solid #e9d5ff',
                          padding: '2px 6px',
                          borderRadius: '5px',
                          flexShrink: 0,
                        }}
                      >
                        {section.badge}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      color: isSectionOpen ? '#be185d' : '#94a3b8',
                      transform: isSectionOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      flexShrink: 0,
                      marginLeft: '4px',
                    }}
                  >
                    <ChevronDown size={15} />
                  </div>
                </div>

                {/* Inside Dropdown: Items */}
                {isSectionOpen && (
                  <div style={{ padding: '6px 8px 8px', display: 'flex', flexDirection: 'column', gap: '3px', background: '#fffdfa' }}>
                    {section.items && section.items.map((item, iIdx) => {
                      const ItemIcon = item.icon || LayoutDashboard;
                      const currentFullPath = location.pathname + (location.search || '');
                      const isItemActive =
                        item.path === '/admin/system/config'
                          ? location.pathname.includes('/admin/system')
                          : item.path === '/admin/parlour-appointments'
                          ? location.pathname.includes('appointments') || (location.pathname.includes('golden-beauty-parlour') && location.search.includes('tab=appointments'))
                          : item.path === '/admin/parlour-inquiries'
                          ? location.pathname.includes('inquiries') || (location.pathname.includes('golden-beauty-parlour') && location.search.includes('tab=requests'))
                          : item.path === '/admin/parlour-gallery'
                          ? location.pathname.includes('parlour-gallery') || (location.pathname.includes('golden-beauty-parlour') && location.search.includes('tab=gallery'))
                          : item.path === '/admin/golden-beauty-parlour'
                          ? location.pathname === '/admin/golden-beauty-parlour' && (!location.search || location.search === '' || location.search === '?tab=overview')
                          : item.path === '/admin/plotting-inquiries'
                          ? location.pathname.includes('plotting-inquiries') || (location.pathname === '/admin/plotting' && location.search.includes('tab=requests'))
                          : item.path === '/admin/plotting-inventory'
                          ? location.pathname.includes('plotting-inventory') || (location.pathname === '/admin/plotting' && location.search.includes('tab=inventory'))
                          : item.path === '/admin/plotting-gallery'
                          ? location.pathname.includes('plotting-gallery') || (location.pathname === '/admin/plotting' && location.search.includes('tab=gallery'))
                          : item.path === '/admin/plotting-agents'
                          ? location.pathname.includes('plotting-agents') || (location.pathname.includes('plotting-users') && location.search.includes('tab=agents'))
                          : item.path === '/admin/plotting-users'
                          ? location.pathname === '/admin/plotting-users' && (!location.search || !location.search.includes('tab=agents'))
                          : item.path === '/admin/plotting'
                          ? location.pathname === '/admin/plotting' && (!location.search || location.search === '' || location.search === '?tab=overview')
                          : item.path.includes('?')
                          ? currentFullPath === item.path
                          : location.pathname === item.path && (!location.search || location.search === '');
                      return (
                        <NavLink
                          key={iIdx}
                          to={item.path}
                          onClick={() => isMobile && setMobileMenuOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            fontSize: '0.8rem',
                            fontWeight: isItemActive ? 800 : 600,
                            color: isItemActive ? '#3a034e' : '#52415c',
                            background: isItemActive ? '#fdf4ff' : 'transparent',
                            border: `1px solid ${isItemActive ? '#e9d5ff' : 'transparent'}`,
                            textDecoration: 'none',
                            transition: 'all 0.15s ease',
                            boxShadow: isItemActive ? '0 2px 6px rgba(58, 3, 78, 0.06)' : 'none',
                          }}
                          onMouseEnter={(e) => {
                            if (!isItemActive) {
                              e.currentTarget.style.background = '#ffffff';
                              e.currentTarget.style.color = '#3a034e';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isItemActive) {
                              e.currentTarget.style.background = 'transparent';
                              e.currentTarget.style.color = '#52415c';
                            }
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                            <ItemIcon size={14} color={isItemActive ? '#be185d' : '#6b5b76'} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
                          </div>
                          {item.badge && (
                            <span
                              style={{
                                fontSize: '9px',
                                fontWeight: 800,
                                background: isItemActive ? '#3a034e' : '#f1e4f3',
                                color: isItemActive ? '#ffffff' : '#52415c',
                                padding: '1px 6px',
                                borderRadius: '4px',
                                letterSpacing: '0.03em',
                                flexShrink: 0,
                              }}
                            >
                              {item.badge}
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Logout Button */}
          <div
            onClick={logout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.85rem',
              borderRadius: '10px',
              fontSize: '0.84rem',
              fontWeight: 700,
              color: '#dc2626',
              cursor: 'pointer',
              marginTop: '8px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#fee2e2')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#fef2f2')}
          >
            <LogOut size={16} />
            <span>Logout Account</span>
          </div>
        </div>

        {/* ── Bottom Billing & Plan Control Button ── */}
        <div style={{ padding: '0.85rem 1rem 1.25rem' }}>
          <button
            onClick={() => navigate('/admin/billing')}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '11px',
              background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #a55908 100%)',
              color: '#ffffff',
              border: 'none',
              fontWeight: 800,
              fontSize: '12.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 6px 16px rgba(58, 3, 78, 0.2)',
            }}
          >
            <Crown size={16} />
            <span>{isEvents ? 'Billing & Plans' : 'Billing & Subscription'}</span>
          </button>
        </div>
      </aside>

      {/* ── Main Right Content Area (Responsive on all screen sizes) ── */}
      <div
        className="admin-main-viewport"
        style={{
          marginLeft: isMobile ? 0 : '260px',
          width: isMobile ? '100%' : 'calc(100% - 260px)',
          maxWidth: isMobile ? '100vw' : 'calc(100% - 260px)',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          overflowX: 'hidden',
          boxSizing: 'border-box',
          transition: 'margin-left 0.25s ease',
        }}
      >
        {/* ── Unified Global Sticky Topbar (Desktop & Mobile — Kashi Sewa Admin) ── */}
        <header
          className="admin-mobile-topbar"
          style={{
            height: '58px',
            background: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            borderBottom: '1px solid #f1e4f3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 clamp(0.85rem, 2.2vw, 1.5rem)',
            position: 'sticky',
            top: 0,
            zIndex: 45,
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            color: '#3a034e',
            boxShadow: '0 2px 12px rgba(58, 3, 78, 0.05)',
          }}
        >
          {/* Left: Mobile Menu Toggle + Minimal Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            {isMobile && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                style={{
                  background: '#fdf4ff',
                  border: '1px solid #e9d5ff',
                  borderRadius: '10px',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#3a034e',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
                title="Open Navigation Menu"
              >
                <Menu size={20} />
              </button>
            )}

            <div
              onClick={() => navigate('/admin/dashboard')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, cursor: 'pointer' }}
              title="Kashi Sewa Admin Overview"
            >
              <img
                src="/kashi-logo.png"
                alt="Kashi Service Logo"
                style={{ height: '28px', width: 'auto', objectFit: 'contain' }}
              />
            </div>
          </div>

          {/* Right: Bell Notifications/Inquiries + Top-Right Logo Quick Actions Dropdown */}
          <div
            ref={topbarDropdownRef}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0, position: 'relative' }}
          >
            {/* Notification Bell Icon (Replaces Message icon — opens live Inquiries & Notifications dropdown) */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setBellOpen((prev) => !prev);
                  setQuickMenuOpen(false);
                }}
                aria-label="Inquiries & Notifications"
                title="Customer Inquiries & Notifications"
                style={{
                  position: 'relative',
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: bellOpen ? '#fdf2f8' : '#fffdfa',
                  border: bellOpen ? '1px solid #be185d' : '1px solid #e9d5ff',
                  color: '#3a034e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Bell size={18} color={bellOpen ? '#be185d' : '#3a034e'} />
                {pendingInquiryCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      minWidth: '18px',
                      height: '18px',
                      padding: '0 4px',
                      borderRadius: '999px',
                      background: 'linear-gradient(135deg, #be185d 0%, #831843 100%)',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #ffffff',
                      boxShadow: '0 2px 6px rgba(131, 24, 67, 0.35)',
                    }}
                  >
                    {pendingInquiryCount > 99 ? '99+' : pendingInquiryCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: 'min(340px, 88vw)',
                    background: '#ffffff',
                    border: '1px solid #e9d5ff',
                    borderRadius: '14px',
                    boxShadow: '0 14px 36px rgba(58, 3, 78, 0.14)',
                    zIndex: 90,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      padding: '12px 14px',
                      borderBottom: '1px solid #f1e4f3',
                      background: '#fffdfa',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <Bell size={15} color="#be185d" />
                      <span style={{ fontSize: '13px', fontWeight: 900, color: '#1f0728' }}>
                        Inquiries & Notifications
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 800,
                        background: '#fdf2f8',
                        color: '#831843',
                        border: '1px solid #fbcfe8',
                        padding: '2px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      {pendingInquiryCount} Active
                    </span>
                  </div>

                  <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {recentInquiries.length === 0 ? (
                      <div style={{ padding: '18px 14px', textAlign: 'center', color: '#64748b', fontSize: '12.5px' }}>
                        Koi pending notification nahi hai. Sabhi inquiries dekhen neeche button par click karke.
                      </div>
                    ) : (
                      recentInquiries.map((inq, idx) => (
                        <div
                          key={inq._id || inq.id || idx}
                          onClick={() => {
                            setBellOpen(false);
                            navigate('/admin/customer-requests');
                          }}
                          style={{
                            padding: '10px 14px',
                            borderBottom: '1px solid #f8fafc',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: '8px',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#fdf4ff')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = '#ffffff')}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1f0728', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {inq.customerName || inq.name || 'Customer Inquiry'}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {inq.serviceName || inq.serviceType || 'Service Request'} {inq.customerPhone || inq.phone ? `• ${inq.customerPhone || inq.phone}` : ''}
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '2px 7px',
                              borderRadius: '999px',
                              background: String(inq.status).toLowerCase() === 'confirmed' ? '#dcfce7' : '#fffbeb',
                              color: String(inq.status).toLowerCase() === 'confirmed' ? '#15803d' : '#a55908',
                              flexShrink: 0,
                            }}
                          >
                            {inq.status || 'Pending'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  <div
                    style={{
                      padding: '10px 12px',
                      borderTop: '1px solid #f1e4f3',
                      background: '#fffdfa',
                      display: 'flex',
                      gap: '8px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setBellOpen(false);
                        navigate('/admin/customer-requests');
                      }}
                      style={{
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: '9px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #3a034e 0%, #831843 100%)',
                        color: '#ffffff',
                        fontSize: '11.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      All Inquiries →
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBellOpen(false);
                        navigate('/admin/notifications');
                      }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '9px',
                        border: '1px solid #e2e8f0',
                        background: '#ffffff',
                        color: '#334155',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Alerts
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Top-Right Logo / Admin Profile Badge -> Opens Quick Actions Dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setQuickMenuOpen((prev) => !prev);
                  setBellOpen(false);
                }}
                aria-label="Kashi Admin Quick Actions"
                title="Quick Actions & Admin Menu"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 10px 4px 4px',
                  borderRadius: '999px',
                  background: quickMenuOpen ? '#fdf2f8' : '#fffdfa',
                  border: quickMenuOpen ? '1px solid #be185d' : '1px solid #e9d5ff',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #a55908 100%)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: '12.5px',
                    boxShadow: '0 2px 6px rgba(58, 3, 78, 0.22)',
                    flexShrink: 0,
                  }}
                >
                  {user?.name?.[0]?.toUpperCase() || 'K'}
                </div>
                <ChevronDown size={14} color="#6b5b76" />
              </button>

              {quickMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: '250px',
                    background: '#ffffff',
                    border: '1px solid #e9d5ff',
                    borderRadius: '14px',
                    boxShadow: '0 14px 36px rgba(58, 3, 78, 0.15)',
                    zIndex: 90,
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ padding: '12px 14px', borderBottom: '1px solid #f1e4f3', background: '#fffdfa' }}>
                    <div style={{ fontSize: '13px', fontWeight: 900, color: '#1f0728' }}>
                      {user?.name || 'Kashi Sewa Admin'}
                    </div>
                    <div style={{ fontSize: '11px', color: '#831843', fontWeight: 700, marginTop: '2px' }}>
                      Quick Actions & Vertical Switcher
                    </div>
                  </div>

                  <div style={{ padding: '6px' }}>
                    {[
                      { label: 'Master Overview', path: '/admin/dashboard', icon: LayoutDashboard },
                      { label: 'Customer Inquiries', path: '/admin/customer-requests', icon: Bell },
                      { label: 'Golden Beauty Parlour', path: '/admin/golden-beauty-parlour', icon: Scissors },
                      { label: 'Plotting & Real Estate', path: '/admin/plotting', icon: Trees },
                      { label: 'Jay Gurudev Events', path: '/admin/event-decoration', icon: PartyPopper },
                      { label: 'Office & Godam Rent', path: '/admin/rent-office', icon: Building },
                      { label: 'RB Software & Tech Hub', path: '/admin/rb-software', icon: Code2 },
                    ].map((qa) => {
                      const QIcon = qa.icon;
                      return (
                        <button
                          key={qa.path}
                          type="button"
                          onClick={() => {
                            setQuickMenuOpen(false);
                            navigate(qa.path);
                          }}
                          style={{
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'transparent',
                            color: '#334155',
                            fontSize: '12.5px',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#fdf4ff';
                            e.currentTarget.style.color = '#3a034e';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = '#334155';
                          }}
                        >
                          <QIcon size={14} color="#be185d" />
                          <span>{qa.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ padding: '6px', borderTop: '1px solid #f1e4f3', background: '#fffdfa' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickMenuOpen(false);
                        navigate('/admin/profile');
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'transparent',
                        color: '#334155',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <UserCog size={14} color="#3a034e" />
                      <span>Profile & Account</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setQuickMenuOpen(false);
                        navigate('/admin/billing');
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'transparent',
                        color: '#334155',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <Crown size={14} color="#a55908" />
                      <span>Billing & Subscription</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setQuickMenuOpen(false);
                        window.open('/', '_blank');
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'transparent',
                        color: '#334155',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <Globe size={14} color="#059669" />
                      <span>Open Public Website</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setQuickMenuOpen(false);
                        logout();
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'transparent',
                        color: '#dc2626',
                        fontSize: '12.5px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <LogOut size={14} color="#dc2626" />
                      <span>Logout Account</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main
          className="admin-outlet-shell"
          style={{
            width: '100%',
            maxWidth: '100%',
            minWidth: 0,
            flex: 1,
            boxSizing: 'border-box',
            overflowX: 'hidden',
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TenantAdminLayout;
