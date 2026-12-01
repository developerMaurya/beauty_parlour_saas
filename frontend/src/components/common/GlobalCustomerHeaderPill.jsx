/**
 * @file GlobalCustomerHeaderPill.jsx
 * @description Ultra-Luxury Unified Header Profile Component & Dropdown Menu.
 * Replaces disconnected raw buttons with an Apple/Google/Airbnb-level cohesive customer profile chip.
 * Displays user photo/monogram, live status, and a full-featured dropdown portal.
 * @module frontend/src/components/common/GlobalCustomerHeaderPill
 */

import React, { useState, useRef, useEffect } from 'react';
import { useCustomer } from '../../context/CustomerContext.jsx';
import GlobalCustomerAuthModal from './GlobalCustomerAuthModal.jsx';
import GlobalCustomerProfileModal from './GlobalCustomerProfileModal.jsx';
import {
  LogIn,
  User,
  UserPlus,
  Calendar,
  LogOut,
  ChevronDown,
  Sparkles,
  Heart,
  CreditCard,
  Compass,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';

export default function GlobalCustomerHeaderPill({ theme = 'dark' }) {
  const {
    customer,
    isAuthenticated,
    openAuthModal,
    openProfileModal,
    logout,
    myBookings = [],
    wishlist = [],
    payments = [],
  } = useCustomer();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isLight = theme === 'light';

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const handleOpenTab = (tab) => {
    setDropdownOpen(false);
    openProfileModal(tab);
  };

  const activeCount = myBookings.filter((b) => b.status !== 'Completed' && b.status !== 'Cancelled').length;
  const photoUrl = customer?.profilePhoto || customer?.photo || customer?.picture || customer?.avatar;

  return (
    <>
      <div ref={dropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
        {isAuthenticated && customer ? (
          <div>
            {/* Unified Professional Profile Chip */}
            <button
              type="button"
              className="customer-header-chip"
              onClick={() => setDropdownOpen((prev) => !prev)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 10px 4px 5px',
                borderRadius: '999px',
                background: dropdownOpen
                  ? isLight ? '#fdf4ff' : 'rgba(255, 255, 255, 0.12)'
                  : isLight ? '#ffffff' : 'rgba(15, 23, 42, 0.75)',
                border: dropdownOpen
                  ? '1.5px solid #be185d'
                  : isLight ? '1.5px solid #e9d5ff' : '1.5px solid rgba(255, 255, 255, 0.18)',
                boxShadow: dropdownOpen
                  ? '0 0 0 3px rgba(190, 24, 93, 0.14), 0 4px 12px rgba(58, 3, 78, 0.1)'
                  : '0 2px 8px rgba(58, 3, 78, 0.08)',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                backdropFilter: 'blur(12px)',
                userSelect: 'none',
                maxWidth: '100%',
              }}
              title="Click to open Customer Menu & Services"
            >
              {/* Avatar with Verified Status Indicator */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={customer?.name || 'Customer'}
                    referrerPolicy="no-referrer"
                    crossOrigin="anonymous"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.parentElement?.querySelector('.avatar-fallback');
                      if (fallback) fallback.style.display = 'flex';
                    }}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1.5px solid #be185d',
                      display: 'block',
                    }}
                  />
                ) : null}
                <div
                  className="avatar-fallback"
                  style={{
                    display: photoUrl ? 'none' : 'flex',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
                    color: '#ffffff',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: '13px',
                    letterSpacing: '0.02em',
                    boxShadow: '0 2px 8px rgba(131, 24, 67, 0.28)',
                  }}
                >
                  {customer?.name ? customer.name.charAt(0).toUpperCase() : 'C'}
                </div>
                {/* Active Green Dot */}
                <span
                  style={{
                    position: 'absolute',
                    bottom: '-1px',
                    right: '-1px',
                    width: '9px',
                    height: '9px',
                    background: '#22c55e',
                    border: isLight ? '2px solid #ffffff' : '2px solid #0f172a',
                    borderRadius: '50%',
                  }}
                />
              </div>

              {/* Customer Name & Dynamic Badge */}
              <div className="customer-chip-text" style={{ textAlign: 'left', lineHeight: 1.15 }}>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 800,
                    color: isLight ? '#3a034e' : '#f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span>Hi, {customer?.name ? customer.name.split(' ')[0] : 'Guest'}</span>
                </div>
                <div
                  className="customer-chip-subtitle"
                  style={{
                    fontSize: '10px',
                    color: activeCount > 0 ? '#be185d' : isLight ? '#a55908' : '#94a3b8',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {activeCount > 0 ? (
                    <span>● {activeCount} Active</span>
                  ) : (
                    <span>My Account</span>
                  )}
                </div>
              </div>

              {/* Chevron Down Arrow */}
              <ChevronDown
                size={13}
                style={{
                  color: isLight ? '#64748b' : '#94a3b8',
                  transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                  flexShrink: 0,
                }}
              />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: '320px',
                  maxWidth: 'calc(100vw - 24px)',
                  background: isLight ? '#ffffff' : '#0f172a',
                  border: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '20px',
                  boxShadow: isLight
                    ? '0 20px 40px -15px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)'
                    : '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 30px rgba(56, 189, 248, 0.1)',
                  padding: '12px',
                  zIndex: 100000,
                  color: isLight ? '#0f172a' : '#f8fafc',
                  backdropFilter: 'blur(20px)',
                  animation: 'dropdownFadeIn 0.15s ease-out',
                }}
              >
                {/* Header Profile Identity Card */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    background: isLight ? '#f8fafc' : 'rgba(255, 255, 255, 0.04)',
                    borderRadius: '14px',
                    border: isLight ? '1px solid #f1f5f9' : '1px solid rgba(255, 255, 255, 0.06)',
                    marginBottom: '10px',
                  }}
                >
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={customer?.name || 'Customer'}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.parentElement?.querySelector('.dropdown-avatar-fallback');
                        if (fallback) fallback.style.display = 'flex';
                      }}
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid #38bdf8',
                        display: 'block',
                      }}
                    />
                  ) : null}
                  <div
                    className="dropdown-avatar-fallback"
                    style={{
                      display: photoUrl ? 'none' : 'flex',
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
                      color: '#ffffff',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '17px',
                      boxShadow: '0 4px 10px rgba(239, 68, 68, 0.35)',
                    }}
                  >
                    {customer?.name ? customer.name.charAt(0).toUpperCase() : 'C'}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 800,
                        color: isLight ? '#0f172a' : '#ffffff',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {customer?.name || 'Customer'}
                    </div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        color: isLight ? '#64748b' : '#94a3b8',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {customer?.email || customer?.phone || 'Customer Account'}
                    </div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        marginTop: '3px',
                        background: 'rgba(34, 197, 94, 0.15)',
                        color: '#22c55e',
                        padding: '1px 6px',
                        borderRadius: '6px',
                        fontSize: '10px',
                        fontWeight: 800,
                      }}
                    >
                      <CheckCircle2 size={10} /> Verified Customer
                    </div>
                  </div>
                </div>

                {/* Quick Stats Strip */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '6px',
                    marginBottom: '10px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenTab('bookings')}
                    style={{
                      background: isLight ? '#eff6ff' : 'rgba(56, 189, 248, 0.08)',
                      border: isLight ? '1px solid #dbeafe' : '1px solid rgba(56, 189, 248, 0.2)',
                      padding: '8px 4px',
                      borderRadius: '10px',
                      textAlign: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '15px', fontWeight: 900, color: '#38bdf8' }}>{myBookings.length}</div>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: isLight ? '#1e40af' : '#94a3b8' }}>Bookings</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTab('wishlist')}
                    style={{
                      background: isLight ? '#fdf2f8' : 'rgba(244, 63, 94, 0.08)',
                      border: isLight ? '1px solid #fce7f3' : '1px solid rgba(244, 63, 94, 0.2)',
                      padding: '8px 4px',
                      borderRadius: '10px',
                      textAlign: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '15px', fontWeight: 900, color: '#f43f5e' }}>{wishlist.length}</div>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: isLight ? '#9d174d' : '#94a3b8' }}>Saved</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTab('payments')}
                    style={{
                      background: isLight ? '#f0fdf4' : 'rgba(34, 197, 94, 0.08)',
                      border: isLight ? '1px solid #dcfce7' : '1px solid rgba(34, 197, 94, 0.2)',
                      padding: '8px 4px',
                      borderRadius: '10px',
                      textAlign: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '15px', fontWeight: 900, color: '#22c55e' }}>{payments.length}</div>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: isLight ? '#166534' : '#94a3b8' }}>Invoices</div>
                  </button>
                </div>

                {/* Primary Menu Options */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <button
                    type="button"
                    onClick={() => handleOpenTab('profile')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'transparent',
                      color: isLight ? '#334155' : '#e2e8f0',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.07)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <User size={15} color="#38bdf8" />
                      <span>My Profile & Settings</span>
                    </div>
                    <ArrowRight size={13} color="#64748b" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTab('bookings')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'transparent',
                      color: isLight ? '#334155' : '#e2e8f0',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.07)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Calendar size={15} color="#ec4899" />
                      <span>Appointments & Bookings</span>
                    </div>
                    {myBookings.length > 0 && (
                      <span
                        style={{
                          background: '#ec4899',
                          color: '#ffffff',
                          fontSize: '10px',
                          fontWeight: 900,
                          padding: '1px 6px',
                          borderRadius: '8px',
                        }}
                      >
                        {myBookings.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTab('inquiries')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'transparent',
                      color: isLight ? '#334155' : '#e2e8f0',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.07)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <FileText size={15} color="#8b5cf6" />
                      <span>Inquiries & Requests</span>
                    </div>
                    <ArrowRight size={13} color="#64748b" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTab('tracking')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'transparent',
                      color: isLight ? '#334155' : '#e2e8f0',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.07)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Compass size={15} color="#10b981" />
                      <span>Live Service Tracker</span>
                    </div>
                    <ArrowRight size={13} color="#64748b" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTab('payments')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'transparent',
                      color: isLight ? '#334155' : '#e2e8f0',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.07)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CreditCard size={15} color="#f59e0b" />
                      <span>Payment History & Invoices</span>
                    </div>
                    <ArrowRight size={13} color="#64748b" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTab('wishlist')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'transparent',
                      color: isLight ? '#334155' : '#e2e8f0',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.07)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Heart size={15} color="#f43f5e" />
                      <span>Saved / Wishlist</span>
                    </div>
                    <ArrowRight size={13} color="#64748b" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTab('security')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'transparent',
                      color: isLight ? '#334155' : '#e2e8f0',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isLight ? '#f1f5f9' : 'rgba(255, 255, 255, 0.07)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <ShieldCheck size={15} color="#06b6d4" />
                      <span>Security & Password</span>
                    </div>
                    <ArrowRight size={13} color="#64748b" />
                  </button>
                </div>

                {/* Divider */}
                <div
                  style={{
                    height: '1px',
                    background: isLight ? '#e2e8f0' : 'rgba(255, 255, 255, 0.08)',
                    margin: '8px 0',
                  }}
                />

                {/* Logout Action */}
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: 'none',
                    background: isLight ? '#fff1f2' : 'rgba(239, 68, 68, 0.12)',
                    color: '#ef4444',
                    fontSize: '12.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = isLight ? '#fee2e2' : 'rgba(239, 68, 68, 0.22)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = isLight ? '#fff1f2' : 'rgba(239, 68, 68, 0.12)';
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign Out of Account</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '3px',
              borderRadius: '999px',
              background: isLight ? '#fdf8ff' : 'rgba(255, 255, 255, 0.08)',
              border: isLight ? '1px solid #e9d5ff' : '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: '0 2px 10px rgba(58, 3, 78, 0.06)',
              gap: '2px',
            }}
          >
            <button
              type="button"
              onClick={() =>
                openAuthModal(
                  null,
                  'Welcome back! Sign in to manage your bookings & personal account',
                  'google_popup'
                )
              }
              title="Sign In to your account"
              style={{
                padding: '5px clamp(8px, 1.4vw, 12px)',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                border: 'none',
                background: 'transparent',
                color: isLight ? '#3a034e' : '#ffffff',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = isLight ? '#f5eaf9' : 'rgba(255,255,255,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <User size={13} strokeWidth={2.2} />
              <span>Sign In</span>
            </button>

            <button
              type="button"
              onClick={() =>
                openAuthModal(
                  null,
                  'Create your personal Kashi Service account in seconds',
                  'register'
                )
              }
              title="Register a new customer account"
              style={{
                padding: '5px clamp(8px, 1.5vw, 12px)',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 800,
                border: 'none',
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                boxShadow: '0 2px 8px rgba(131, 24, 67, 0.25)',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              <UserPlus size={12.5} strokeWidth={2.3} />
              <span className="hide-on-xs">Register</span>
            </button>
          </div>
        )}
      </div>

      {/* Global Modals Mounted Automatically */}
      <GlobalCustomerAuthModal />
      <GlobalCustomerProfileModal />
    </>
  );
}
