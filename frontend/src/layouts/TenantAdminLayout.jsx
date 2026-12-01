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

export const TenantAdminLayout = () => {
  const { user, logout, isLoading } = useTenantAdmin();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 1024 : false));
  const location = useLocation();
  const navigate = useNavigate();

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

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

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
      accentColor: '#facc15',
      badge: 'Master',
      badgeBg: '#ca8a04',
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
      accentColor: '#c084fc',
      badge: 'Salon',
      badgeBg: '#7e22ce',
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
      accentColor: '#facc15',
      badge: 'Event',
      badgeBg: '#ca8a04',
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
      accentColor: '#4ade80',
      badge: 'Plots',
      badgeBg: '#16a34a',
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
      accentColor: '#fbbf24',
      badge: 'Rent',
      badgeBg: '#b45309',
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
      accentColor: '#94a3b8',
      badge: 'System',
      badgeBg: '#334155',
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

  // Luxury White Sidebar Theme matching the Kashi Service Logo
  const sidebarBg = '#ffffff';
  const activePillBg = '#7e22ce';
  const activeTextColor = '#ffffff';
  const accentColor = '#7e22ce';

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '50%', border: '3.5px solid #16a34a', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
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
                  background: isSectionOpen ? '#faf5ff' : '#ffffff',
                  border: `1px solid ${isSectionOpen ? '#d8b4fe' : '#e2e8f0'}`,
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                  marginTop: '3px',
                  boxShadow: isSectionOpen ? '0 2px 8px rgba(124, 58, 237, 0.06)' : 'none',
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
                    background: isSectionOpen ? '#f5f3ff' : '#ffffff',
                    userSelect: 'none',
                    transition: 'background 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = isSectionOpen ? '#ede9fe' : '#f8fafc';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = isSectionOpen ? '#f5f3ff' : '#ffffff';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span style={{ fontSize: '16px', flexShrink: 0 }}>{section.iconEmoji}</span>
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: '0.84rem',
                        color: isSectionOpen ? '#581c87' : '#0f172a',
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
                          background: section.badgeBg || '#f59e0b',
                          color: '#ffffff',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          flexShrink: 0,
                          boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
                        }}
                      >
                        {section.badge}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      color: isSectionOpen ? '#7c3aed' : '#94a3b8',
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

                {/* Inside Dropdown: Items (Overview & User Management for all business modules) */}
                {isSectionOpen && (
                  <div style={{ padding: '6px 8px 8px', display: 'flex', flexDirection: 'column', gap: '3px', background: '#faf5ff' }}>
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
                            color: isItemActive ? '#6b21a8' : '#334155',
                            background: isItemActive ? '#ffffff' : 'transparent',
                            border: `1px solid ${isItemActive ? '#c084fc' : 'transparent'}`,
                            textDecoration: 'none',
                            transition: 'all 0.15s ease',
                            boxShadow: isItemActive ? '0 2px 8px rgba(168, 85, 247, 0.15)' : 'none',
                          }}
                          onMouseEnter={(e) => {
                            if (!isItemActive) {
                              e.currentTarget.style.background = '#ffffff';
                              e.currentTarget.style.color = '#0f172a';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isItemActive) {
                              e.currentTarget.style.background = 'transparent';
                              e.currentTarget.style.color = '#334155';
                            }
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ItemIcon size={14} color={isItemActive ? '#7c3aed' : '#64748b'} />
                            <span>{item.label}</span>
                          </div>
                          {item.badge && (
                            <span
                              style={{
                                fontSize: '9px',
                                fontWeight: 800,
                                background: isItemActive ? '#facc15' : '#e2e8f0',
                                color: isItemActive ? '#0f172a' : '#475569',
                                padding: '1px 6px',
                                borderRadius: '4px',
                                letterSpacing: '0.04em',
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

        {/* ── Bottom Upgrade Plan Button ── */}
        <div style={{ padding: '0.85rem 1rem 1.25rem' }}>
          <button
            onClick={() => navigate('/admin/billing')}
            style={{
              width: '100%',
              padding: '11px',
              borderRadius: '12px',
              background: isParlour
                ? 'linear-gradient(135deg, #7e22ce 0%, #9333ea 50%, #a855f7 100%)'
                : isPlotting
                ? 'linear-gradient(135deg, #15803d 0%, #16a34a 50%, #22c55e 100%)'
                : isRent
                ? 'linear-gradient(135deg, #facc15 0%, #eab308 50%, #ca8a04 100%)'
                : 'linear-gradient(135deg, #facc15 0%, #eab308 50%, #b45309 100%)',
              color: isRent || isEvents ? '#0f172a' : '#ffffff',
              border: 'none',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: isParlour
                ? '0 6px 18px rgba(126, 34, 206, 0.45)'
                : isPlotting
                ? '0 6px 18px rgba(22, 163, 74, 0.45)'
                : '0 6px 18px rgba(250, 204, 21, 0.35)',
            }}
          >
            {isParlour ? <Crown size={17} /> : isPlotting ? <Trees size={17} /> : isRent ? <Building size={17} /> : <span style={{ fontSize: '15px', lineHeight: 1 }}>🔱</span>}
            <span>{isEvents ? 'Visit Events Site' : 'Upgrade Plan'}</span>
          </button>
        </div>
      </aside>

      {/* ── Main Right Content Area (Responsive on all screen sizes) ── */}
      <div
        className="admin-main-viewport"
        style={{
          marginLeft: isMobile ? 0 : '260px',
          width: isMobile ? '100%' : 'calc(100% - 260px)',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          transition: 'margin-left 0.25s ease',
        }}
      >
        {/* ── Mobile Top Bar (Sticky, visible ONLY when screen is narrow < 1024px) ── */}
        {isMobile && (
          <header
            className="admin-mobile-topbar"
            style={{
              height: '56px',
              background: '#ffffff',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 1rem',
              position: 'sticky',
              top: 0,
              zIndex: 40,
              color: '#0f172a',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                style={{
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0f172a',
                  cursor: 'pointer',
                }}
                title="Open Navigation Menu"
              >
                <Menu size={20} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img
                  src="/kashi-logo.png"
                  alt="Kashi Service Logo"
                  style={{ height: '32px', width: 'auto', objectFit: 'contain' }}
                />
              </div>
            </div>

            {/* Quick Actions on Mobile Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => navigate('/admin/customer-requests')}
                style={{
                  background: '#fdf4ff',
                  border: '1px solid #d8b4fe',
                  color: '#3a034e',
                  padding: '5px 10px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  whiteSpace: 'nowrap',
                }}
              >
                <MessageSquare size={13} color="#7e22ce" />
                <span className="hide-on-xs">Requests</span>
              </button>

              <div
                onClick={() => navigate('/admin/profile')}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #c9820f 100%)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '13px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(58, 3, 78, 0.25)',
                }}
              >
                {user?.name?.[0]?.toUpperCase() || 'A'}
              </div>
            </div>
          </header>
        )}

        <Outlet />
      </div>
    </div>
  );
};

export default TenantAdminLayout;
