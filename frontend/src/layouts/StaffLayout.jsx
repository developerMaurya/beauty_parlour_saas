/**
 * @file StaffLayout.jsx
 * @description Premium Responsive Staff Portal Layout with dynamic permission-based sidebar,
 * branch switcher, attendance status, notifications, and mobile navigation.
 * @module frontend/src/layouts/StaffLayout
 */

import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useStaff } from '../context/StaffContext.jsx';

export default function StaffLayout() {
  const {
    staffUser,
    staffProfile,
    branches,
    currentBranchId,
    switchBranch,
    unreadCount,
    logout,
    hasPermission,
  } = useStaff();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/staff/login');
  };

  const currentBranch = branches.find((b) => b._id === currentBranchId) || branches[0];

  const vertical = (staffUser?.targetBusiness || 'PARLOUR').toUpperCase();
  const isSoftware = vertical === 'SOFTWARE';

  const verticalMeta = {
    EVENTS: {
      name: 'Jaygurudev Events',
      subtitle: staffProfile?.designation || 'Event Crew & Ops',
      emoji: '🔱',
      gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
      accentColor: '#f59e0b',
      activeBg: 'linear-gradient(90deg, rgba(245, 158, 11, 0.15), rgba(217, 119, 6, 0.15))',
      dashboardPath: '/staff/event-dashboard',
      dashboardLabel: 'Event Crew Desk',
      customerLabel: 'Event Clients',
      customerIcon: '🔱',
    },
    PLOTTING: {
      name: 'Plotting & Realty',
      subtitle: staffProfile?.designation || 'Sales Officer',
      emoji: '🏡',
      gradient: 'linear-gradient(135deg, #10b981, #059669)',
      accentColor: '#10b981',
      activeBg: 'linear-gradient(90deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.15))',
      dashboardPath: '/staff/plotting-dashboard',
      dashboardLabel: 'Plotting Field Desk',
      customerLabel: 'Property Buyers',
      customerIcon: '🏡',
    },
    SOFTWARE: {
      name: 'RB Software Hub',
      subtitle: staffProfile?.designation || 'Software Engineer',
      emoji: '💻',
      gradient: 'linear-gradient(135deg, #0284c7, #0369a1)',
      accentColor: '#38bdf8',
      activeBg: 'linear-gradient(90deg, rgba(56, 189, 248, 0.18), rgba(2, 132, 199, 0.12))',
      dashboardPath: '/staff/software-dashboard',
      dashboardLabel: 'Engineer Workspace',
      customerLabel: 'Software Clients',
      customerIcon: '💻',
    },
    PARLOUR: {
      name: 'Golden Beauty Parlour',
      subtitle: staffProfile?.designation || 'Salon Specialist',
      emoji: '💄',
      gradient: 'linear-gradient(135deg, #3a034e, #831843 60%, #c9820f)',
      accentColor: '#831843',
      activeBg: 'linear-gradient(90deg, rgba(58, 3, 78, 0.12), rgba(131, 24, 67, 0.12))',
      dashboardPath: '/staff/dashboard',
      dashboardLabel: 'Salon Dashboard',
      customerLabel: 'Salon Customers',
      customerIcon: '💄',
    },
  }[vertical] || {
    name: 'Staff Portal',
    subtitle: staffProfile?.designation || 'Specialist',
    emoji: '✂️',
    gradient: 'linear-gradient(135deg, #3a034e, #831843 60%, #c9820f)',
    accentColor: '#831843',
    activeBg: 'linear-gradient(90deg, rgba(58, 3, 78, 0.12), rgba(131, 24, 67, 0.12))',
    dashboardPath: '/staff/dashboard',
    dashboardLabel: 'Dashboard',
    customerLabel: 'Customers',
    customerIcon: '👥',
  };

  // Unified Luminous White + Kashi Wine/Pink/Gold Theme across all verticals (including Software)
  const theme = {
    pageBg: '#fffdfa',
    contentBg: '#fffdfa',
    sidebarBg: '#ffffff',
    headerBg: '#ffffff',
    borderColor: '#f1e4f3',
    textColor: '#2e1039',
    subTextColor: '#6b5b76',
    navHoverBg: '#fdf4ff',
    cardBg: '#ffffff',
    badgeBg: '#fdf4ff',
    badgeBorder: '#f0abfc',
    badgeText: '#3a034e',
    logoBoxBg: '#ffffff',
    quickActionBg: '#fffbeb',
    quickActionBorder: '#fde68a',
    quickActionText: '#a55908',
    profileAvatarBg: 'linear-gradient(135deg, #3a034e, #831843 60%, #c9820f)',
  };

  // Dynamic Role & Vertical Navigation for Parlour Staff & Software Dev Staff
  const getVerticalOperations = () => {
    if (vertical === 'SOFTWARE') {
      return [
        { label: 'Engineer Workspace', path: '/staff/software-dashboard', icon: '💻' },
        { label: 'Training & Tech Interns', path: '/staff/interns', icon: '🎓' },
        { label: 'Sprint & Tasks', path: '/staff/tasks', icon: '⚡' },
        { label: 'Docs & Tech Stack', path: '/staff/documents', icon: '📑' },
      ];
    }
    // Default: PARLOUR (Comprehensive Beauty & Salon Operations)
    return [
      { label: 'Salon Dashboard', path: '/staff/dashboard', icon: '💄' },
      { label: 'My Assigned Work', path: '/staff/my-work', icon: '✂️' },
      { label: 'Appointments & Tokens', path: '/staff/appointments', icon: '📅' },
      { label: 'Academy Students (Limits)', path: '/staff/students', icon: '🎓' },
      { label: 'Parlour Products & POS', path: '/staff/products', icon: '🛍️' },
      { label: 'Customer Services & Ledger', path: '/staff/customer-services', icon: '📋' },
      { label: 'Salon Services Catalog', path: '/staff/services', icon: '✨' },
    ];
  };

  const navSections = [
    {
      title: `${verticalMeta.name} Desk`,
      items: getVerticalOperations(),
    },
    {
      title: 'Attendance & HR',
      items: [
        { label: 'Staff Attendance', path: '/staff/attendance', icon: '⏱️' },
        { label: 'Leave Requests', path: '/staff/leaves', icon: '🏖️' },
        { label: 'Salary & Payslips', path: '/staff/salary', icon: '💰' },
        ...(vertical === 'SOFTWARE'
          ? [{ label: 'Birthdays & Announcements', path: '/staff/notifications', icon: '🎂' }]
          : []),
      ],
    },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: theme.pageBg, color: theme.textColor, fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Mobile / Tablet Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="staff-mobile-backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            zIndex: 9998,
          }}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        style={{
          width: '260px',
          maxWidth: '85vw',
          background: theme.sidebarBg,
          borderRight: `1px solid ${theme.borderColor}`,
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 9999,
          boxShadow: '2px 0 12px rgba(58, 3, 78, 0.05)',
          transform: mobileMenuOpen ? 'translateX(0)' : undefined,
          transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className={mobileMenuOpen ? 'sidebar-open' : 'sidebar-desktop'}
      >
        {/* Master Corporate Brand Logo & Vertical Header */}
        <div
          style={{
            padding: '16px 18px 14px',
            borderBottom: `1px solid ${theme.borderColor}`,
            background: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            position: 'relative',
          }}
        >
          {/* Close Drawer Button (Visible on Mobile / Tablet < 1024px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="show-on-tablet-down-inline"
            aria-label="Close Menu"
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              background: '#fdf4ff',
              border: `1px solid ${theme.borderColor}`,
              color: theme.textColor,
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 800,
              zIndex: 2,
            }}
          >
            ✕
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '10px',
              background: '#ffffff',
            }}
          >
            <img
              src="/kashi-logo.png"
              alt="Kashi Service Logo"
              style={{
                maxHeight: '42px',
                width: 'auto',
                maxWidth: '100%',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 10px',
              background: theme.cardBg,
              border: `1px solid ${theme.borderColor}`,
              borderRadius: '10px',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: verticalMeta.gradient,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                boxShadow: `0 3px 8px ${verticalMeta.accentColor}33`,
                flexShrink: 0,
              }}
            >
              {verticalMeta.emoji}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: '800', fontSize: '13px', color: theme.textColor, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {verticalMeta.name}
              </div>
              <div style={{ fontSize: '10px', color: theme.subTextColor, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600' }}>
                {verticalMeta.subtitle}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Nav Links */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }}>
          {navSections.map((section, idx) => {
            const filteredItems = section.items.filter((item) => {
              if (item.permission && !hasPermission(item.permission) && staffUser?.role !== 'ADMIN') {
                return false;
              }
              return true;
            });

            if (filteredItems.length === 0) return null;

            return (
              <div key={idx} style={{ marginBottom: '20px' }}>
                <div
                  style={{
                    fontSize: '11px',
                    textTransform: 'uppercase',
                    color: theme.subTextColor,
                    fontWeight: '800',
                    letterSpacing: '0.8px',
                    padding: '0 12px 6px',
                  }}
                >
                  {section.title}
                </div>
                {filteredItems.map((item) => {
                  const isActive = location.pathname === item.path || (item.path !== '/staff/dashboard' && item.path !== '/staff/software-dashboard' && location.pathname.startsWith(`${item.path}/`));
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        color: isActive ? '#3a034e' : theme.textColor,
                        background: isActive ? '#fdf4ff' : 'transparent',
                        borderLeft: isActive ? `3px solid ${verticalMeta.accentColor}` : '3px solid transparent',
                        border: isActive ? '1px solid #e9d5ff' : '1px solid transparent',
                        fontWeight: isActive ? '750' : '500',
                        fontSize: '13.5px',
                        marginBottom: '4px',
                        transition: 'all 0.15s ease',
                        boxShadow: isActive ? '0 2px 6px rgba(58, 3, 78, 0.08)' : 'none',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '16px' }}>{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                      {item.badge > 0 && (
                        <span
                          style={{
                            background: verticalMeta.accentColor,
                            color: '#fff',
                            fontSize: '10px',
                            fontWeight: '700',
                            padding: '2px 6px',
                            borderRadius: '10px',
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Staff User Footer */}
        <div
          style={{
            padding: '14px 16px',
            borderTop: `1px solid ${theme.borderColor}`,
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: staffProfile?.photo ? `url(${staffProfile.photo}) center/cover` : theme.profileAvatarBg,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '13px',
                flexShrink: 0,
              }}
            >
              {!staffProfile?.photo && (staffProfile?.name?.[0] || staffUser?.username?.[0] || 'S')}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: theme.textColor, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {staffProfile?.name || staffUser?.username}
              </div>
              <div style={{ fontSize: '11px', color: theme.subTextColor }}>
                ID: {staffProfile?.employeeId || 'STAFF'}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            style={{
              background: '#fef2f2',
              border: '1px solid #fee2e2',
              borderRadius: '6px',
              color: '#ef4444',
              cursor: 'pointer',
              fontSize: '15px',
              padding: '6px 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            🚪
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column', minWidth: 0, background: theme.pageBg }} className="main-content-layout">
        {/* Top Header Bar */}
        <header
          style={{
            height: '64px',
            background: theme.headerBg,
            borderBottom: `1px solid ${theme.borderColor}`,
            boxShadow: '0 1px 4px rgba(58, 3, 78, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 clamp(12px, 2.5vw, 24px)',
            gap: '8px',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          {/* Left: Mobile hamburger & Active Branch */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: '1 1 auto' }}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open Navigation Menu"
              style={{
                display: 'none',
                background: theme.cardBg,
                border: `1px solid ${theme.borderColor}`,
                color: theme.textColor,
                fontSize: '18px',
                borderRadius: '8px',
                padding: '6px 10px',
                cursor: 'pointer',
                flexShrink: 0,
              }}
              className="mobile-hamburger-btn"
            >
              ☰
            </button>

            {/* Mobile Mini Brand Logo (< 1024px) */}
            <img
              src="/kashi-logo.png"
              alt="Kashi"
              className="show-on-tablet-down-inline"
              style={{ height: '28px', width: 'auto', objectFit: 'contain', flexShrink: 0 }}
            />

            {/* Branch Switcher Dropdown */}
            {branches.length > 1 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: theme.cardBg, padding: '5px 10px', borderRadius: '8px', border: `1px solid ${theme.borderColor}`, minWidth: 0, maxWidth: '220px' }}>
                <span className="hide-on-xs" style={{ fontSize: '13px', flexShrink: 0 }}>🏢</span>
                <select
                  value={currentBranchId}
                  onChange={(e) => switchBranch(e.target.value)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: theme.textColor,
                    fontSize: '12.5px',
                    fontWeight: '600',
                    outline: 'none',
                    cursor: 'pointer',
                    maxWidth: '100%',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {branches.map((b) => (
                    <option key={b._id} value={b._id} style={{ background: theme.headerBg, color: theme.textColor }}>
                      {b.name} {b.isDefault ? '(Main)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            ) : currentBranch ? (
              <div className="hide-on-xs" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: theme.subTextColor, minWidth: 0 }}>
                <span style={{ flexShrink: 0 }}>🏢</span>
                <span style={{ fontWeight: '700', color: theme.textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{currentBranch.name}</span>
              </div>
            ) : null}
          </div>

          {/* Right: Quick Actions & Profile Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(6px, 1.5vw, 14px)', flexShrink: 0 }}>
            {/* Quick POS Shortcut for Parlour staff */}
            {!isSoftware && (
              <NavLink
                to="/staff/products"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: theme.quickActionBg,
                  border: `1px solid ${theme.quickActionBorder}`,
                  padding: '5px 12px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: theme.quickActionText,
                  fontSize: '12.5px',
                  fontWeight: '700',
                }}
              >
                <span>🛍️</span>
                <span className="hide-on-mobile">Quick POS</span>
              </NavLink>
            )}

            {/* Software Environment Pill for Software Staff */}
            {isSoftware && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(56, 189, 248, 0.1)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  padding: '5px 12px',
                  borderRadius: '8px',
                  color: '#38bdf8',
                  fontSize: '12px',
                  fontWeight: '700',
                  fontFamily: 'monospace',
                }}
              >
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                <span>v2.4.0 • prod</span>
              </div>
            )}

            {/* Chat Icon */}
            <NavLink
              to="/staff/chat"
              title={isSoftware ? 'Team Dev Chat' : 'Salon Chat'}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: theme.cardBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                color: theme.textColor,
                fontSize: '16px',
                border: `1px solid ${theme.borderColor}`,
              }}
            >
              💬
            </NavLink>

            {/* Notification Bell */}
            <NavLink
              to="/staff/notifications"
              title="Notifications"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: theme.cardBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                color: theme.textColor,
                fontSize: '16px',
                border: `1px solid ${theme.borderColor}`,
                position: 'relative',
              }}
            >
              🔔
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: '#ef4444',
                    color: '#fff',
                    fontSize: '10px',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `2px solid ${theme.headerBg}`,
                  }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </NavLink>

            {/* Profile Dropdown Toggle */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: theme.cardBg,
                  border: `1px solid ${theme.borderColor}`,
                  borderRadius: '20px',
                  padding: '4px 10px 4px 4px',
                  cursor: 'pointer',
                  color: theme.textColor,
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: verticalMeta.gradient,
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    fontSize: '12px',
                  }}
                >
                  {staffProfile?.name?.[0] || 'S'}
                </div>
                <span style={{ fontSize: '13px', fontWeight: '600', color: theme.textColor }}>
                  {staffProfile?.name?.split(' ')?.[0] || 'Staff'}
                </span>
                <span style={{ fontSize: '10px', color: theme.subTextColor }}>▼</span>
              </button>

              {profileDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '42px',
                    right: 0,
                    width: '210px',
                    background: theme.sidebarBg,
                    borderRadius: '10px',
                    border: `1px solid ${theme.borderColor}`,
                    boxShadow: '0 12px 30px rgba(58, 3, 78, 0.12)',
                    padding: '8px 0',
                    zIndex: 50,
                  }}
                >
                  <div style={{ padding: '8px 16px', borderBottom: `1px solid ${theme.borderColor}` }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: theme.textColor }}>
                      {staffProfile?.name || staffUser?.username}
                    </div>
                    <div style={{ fontSize: '11px', color: theme.subTextColor }}>
                      {staffProfile?.department || (isSoftware ? 'Software Engineering' : 'Salon Specialist')}
                    </div>
                  </div>
                  <NavLink
                    to="/staff/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    style={{
                      display: 'block',
                      padding: '8px 16px',
                      color: theme.textColor,
                      textDecoration: 'none',
                      fontSize: '13px',
                    }}
                  >
                    👤 My Profile
                  </NavLink>
                  <NavLink
                    to="/staff/attendance"
                    onClick={() => setProfileDropdownOpen(false)}
                    style={{
                      display: 'block',
                      padding: '8px 16px',
                      color: theme.textColor,
                      textDecoration: 'none',
                      fontSize: '13px',
                    }}
                  >
                    ⏱️ Attendance Punch
                  </NavLink>
                  <NavLink
                    to="/staff/settings"
                    onClick={() => setProfileDropdownOpen(false)}
                    style={{
                      display: 'block',
                      padding: '8px 16px',
                      color: theme.textColor,
                      textDecoration: 'none',
                      fontSize: '13px',
                    }}
                  >
                    ⚙️ Settings
                  </NavLink>
                  <NavLink
                    to="/staff/security"
                    onClick={() => setProfileDropdownOpen(false)}
                    style={{
                      display: 'block',
                      padding: '8px 16px',
                      color: theme.textColor,
                      textDecoration: 'none',
                      fontSize: '13px',
                    }}
                  >
                    🛡️ Active Devices & Sessions
                  </NavLink>
                  <div style={{ borderTop: `1px solid ${theme.borderColor}`, margin: '4px 0' }} />
                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 16px',
                      color: '#ef4444',
                      background: 'transparent',
                      border: 'none',
                      fontSize: '13px',
                      cursor: 'pointer',
                      fontWeight: '600',
                    }}
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Child Routes Outlet */}
        <main style={{ flex: 1, padding: 'clamp(12px, 2.5vw, 24px)', maxWidth: '1440px', width: '100%', margin: '0 auto', boxSizing: 'border-box', minWidth: 0 }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 1023.98px) {
          .sidebar-desktop {
            transform: translateX(-100%) !important;
          }
          .sidebar-open {
            transform: translateX(0) !important;
          }
          .main-content-layout {
            margin-left: 0 !important;
            width: 100% !important;
          }
          .mobile-hamburger-btn {
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
          }
        }
        @media (min-width: 1024px) {
          .staff-mobile-backdrop {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
