/**
 * @file CustomerLayout.jsx
 * @description State-of-the-art Customer Portal Layout.
 * Features glassmorphic design, active tracking ticker, branch selector,
 * dynamic sidebar with notification badges, and responsive drawer.
 * @module frontend/src/layouts/CustomerLayout
 */

import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext.jsx';

export default function CustomerLayout() {
  const { customer, activeBranch, activeAppointment, unreadCount, logout } = useCustomer();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/customer/login');
  };

  const navSections = [
    {
      title: 'Appointments & Tracking',
      items: [
        { label: 'Dashboard', path: '/customer/dashboard', icon: '✨' },
        { label: 'Book Appointment', path: '/customer/book', icon: '📅' },
        { label: 'Appointments', path: '/customer/appointments', icon: '🕒' },
        { label: 'Live Service Tracking', path: '/customer/appointments/tracking', icon: '📍' },
        { label: 'Appointment History', path: '/customer/appointments/history', icon: '📜' },
      ],
    },
    {
      title: 'Catalog & Salon Packages',
      items: [
        { label: 'Beauty Services', path: '/customer/services', icon: '💇‍♀️' },
        { label: 'Salon Packages', path: '/customer/packages', icon: '🎁' },
        { label: 'My Packages & Sessions', path: '/customer/packages/my', icon: '🎟️' },
        { label: 'Exclusive Offers', path: '/customer/offers', icon: '🏷️' },
        { label: 'Favorites', path: '/customer/favorites', icon: '💖' },
      ],
    },
    {
      title: 'Billing & Ledger',
      items: [
        { label: 'Payments & Balance', path: '/customer/payments', icon: '💳' },
        { label: 'Tax Invoices', path: '/customer/payments/invoices', icon: '🧾' },
        { label: 'Refund Requests', path: '/customer/refund-requests', icon: '🔄' },
      ],
    },
    {
      title: 'History & Ratings',
      items: [
        { label: 'Service History', path: '/customer/services/history', icon: '📖' },
        { label: 'Salon Visits', path: '/customer/visits', icon: '🏢' },
        { label: 'Verified Reviews', path: '/customer/reviews', icon: '⭐' },
      ],
    },
    {
      title: 'Communication & Vault',
      items: [
        { label: 'Salon Chat', path: '/customer/chat', icon: '💬' },
        { label: 'Notifications', path: '/customer/notifications', icon: '🔔', badge: unreadCount },
        { label: 'Helpdesk Tickets', path: '/customer/requests', icon: '🎫' },
        { label: 'Saved Addresses', path: '/customer/addresses', icon: '🏡' },
        { label: 'Treatment Documents', path: '/customer/documents', icon: '📁' },
        { label: 'Calendar', path: '/customer/calendar', icon: '📆' },
        { label: 'Customer Dossier & Reports', path: '/customer/reports', icon: '📊' },
        { label: 'Journey Timeline', path: '/customer/timeline', icon: '🧭' },
        { label: 'Account & Security', path: '/customer/settings', icon: '⚙️' },
      ],
    },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0d14', color: '#f8fafc', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
      {/* Mobile / Tablet Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="cust-mobile-backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(3px)',
            zIndex: 9998,
          }}
        />
      )}

      {/* Sidebar (Desktop fixed 280px, Mobile/Tablet drawer) */}
      <aside
        className={`cust-sidebar ${mobileMenuOpen ? 'cust-sidebar-open' : ''}`}
        style={{
          width: '280px',
          maxWidth: '85vw',
          background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.98) 0%, rgba(10, 13, 20, 0.99) 100%)',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 9999,
          transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Brand Header */}
        <div style={{ padding: '20px 18px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', position: 'relative' }}>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="show-on-tablet-down-inline"
            aria-label="Close Menu"
            style={{
              position: 'absolute',
              top: '14px',
              right: '14px',
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              color: '#ffffff',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            ✕
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 16px rgba(236, 72, 153, 0.3)',
                fontSize: '22px',
              }}
            >
              💄
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '18px', letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #fff 30%, #e2e8f0 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                LUXE SALON
              </div>
              <div style={{ fontSize: '11px', color: '#ec4899', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Customer Portal
              </div>
            </div>
          </div>

          {activeBranch && (
            <div style={{ marginTop: '14px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '8px', padding: '6px 10px', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <span style={{ fontSize: '14px' }}>📍</span>
              <span style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activeBranch.name || 'Primary Branch'}
              </span>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }}>
          {navSections.map((sec, idx) => (
            <div key={idx} style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.08em', padding: '0 10px 8px' }}>
                {sec.title}
              </div>
              {sec.items.map((item) => {
                const isActive = location.pathname === item.path || (item.path !== '/customer/dashboard' && location.pathname.startsWith(item.path));
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      marginBottom: '4px',
                      textDecoration: 'none',
                      fontSize: '13.5px',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? '#ffffff' : '#94a3b8',
                      background: isActive ? 'linear-gradient(90deg, rgba(236, 72, 153, 0.2) 0%, rgba(139, 92, 246, 0.1) 100%)' : 'transparent',
                      borderLeft: isActive ? '3px solid #ec4899' : '3px solid transparent',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '16px' }}>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                    {item.badge > 0 && (
                      <span style={{ background: '#ec4899', color: '#ffffff', fontSize: '11px', fontWeight: 700, padding: '2px 7px', borderRadius: '10px' }}>
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Profile Card / Footer */}
        <div style={{ padding: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(0, 0, 0, 0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
              {customer?.profilePhoto || customer?.photo || customer?.picture ? (
                <img
                  src={customer?.profilePhoto || customer?.photo || customer?.picture}
                  alt={customer?.name || 'Customer'}
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fb = e.currentTarget.parentElement?.querySelector('.cust-layout-avatar-fallback');
                    if (fb) fb.style.display = 'flex';
                  }}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '1.5px solid #ec4899',
                    flexShrink: 0,
                    display: 'block',
                  }}
                />
              ) : null}
              <div
                className="cust-layout-avatar-fallback"
                style={{
                  display: customer?.profilePhoto || customer?.photo || customer?.picture ? 'none' : 'flex',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '14px',
                  flexShrink: 0,
                }}
              >
                {customer?.name?.charAt(0) || 'C'}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {customer?.name || 'Customer'}
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {customer?.phone || customer?.email || 'Active VIP'}
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#ef4444',
                borderRadius: '8px',
                padding: '6px 10px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="cust-main-viewport" style={{ flex: 1, marginLeft: '280px', display: 'flex', flexDirection: 'column', minHeight: '100vh', minWidth: 0 }}>
        {/* Top Header */}
        <header
          style={{
            height: '66px',
            background: 'rgba(10, 13, 20, 0.88)',
            backdropFilter: 'blur(16px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 clamp(12px, 2.5vw, 32px)',
            gap: '10px',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          {/* Left: Hamburger + Quick Active Service Tracker Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: '1 1 auto' }}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="cust-hamburger-btn"
              aria-label="Open Menu"
              style={{
                display: 'none',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#ffffff',
                borderRadius: '8px',
                padding: '6px 10px',
                fontSize: '18px',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              ☰
            </button>

            {activeAppointment ? (
              <div
                onClick={() => navigate(`/customer/appointments/${activeAppointment._id}/tracking`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.15) 0%, rgba(59, 130, 246, 0.15) 100%)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  padding: '5px 12px',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981', flexShrink: 0 }} />
                <span style={{ fontSize: '12px', color: '#10b981', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeAppointment.scheduledStartTime} — {activeAppointment.status?.toUpperCase()}
                </span>
                <span className="hide-on-mobile" style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'underline', whiteSpace: 'nowrap' }}>Track →</span>
              </div>
            ) : (
              <div style={{ fontSize: '13px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Welcome, <strong style={{ color: '#cbd5e1' }}>{customer?.name?.split(' ')?.[0] || 'Guest'}</strong>
              </div>
            )}
          </div>

          {/* Action Tools */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <NavLink
              to="/customer/book"
              style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                color: '#ffffff',
                textDecoration: 'none',
                padding: '8px clamp(10px, 2vw, 18px)',
                borderRadius: '10px',
                fontSize: '12.5px',
                fontWeight: 700,
                boxShadow: '0 4px 14px rgba(236, 72, 153, 0.35)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                whiteSpace: 'nowrap',
              }}
            >
              <span>✨</span>
              <span className="hide-on-xs">Book</span>
              <span className="hide-on-mobile">Appointment</span>
            </NavLink>

            <NavLink
              to="/customer/notifications"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                position: 'relative',
                color: '#cbd5e1',
              }}
            >
              <span>🔔</span>
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '18px', height: '18px', borderRadius: '50%', background: '#ec4899', color: '#ffffff', fontSize: '10px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {unreadCount}
                </span>
              )}
            </NavLink>
          </div>
        </header>

        {/* Content Body */}
        <main style={{ flex: 1, padding: 'clamp(14px, 2.5vw, 32px)', minWidth: 0 }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 1023.98px) {
          .cust-sidebar {
            transform: translateX(-100%) !important;
          }
          .cust-sidebar.cust-sidebar-open {
            transform: translateX(0) !important;
          }
          .cust-main-viewport {
            margin-left: 0 !important;
            width: 100% !important;
          }
          .cust-hamburger-btn {
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
          }
        }
        @media (min-width: 1024px) {
          .cust-mobile-backdrop {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
