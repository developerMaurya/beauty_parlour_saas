import GlobalCustomerHeaderPill from '../../../components/common/GlobalCustomerHeaderPill.jsx';
/**
 * @file PlatformHubPage.jsx
 * @description Customer-Facing Public Portal for Kashi Service Ecosystem.
 * - Simple clean website visitor experience for customers
 * - Top Right: Customer Login / Customer Profile Pill (Red Circle Avatar)
 * - Service Cards: Visit Website only (NO Admin/Staff buttons for customers)
 * - Customers cannot access or control Admin/Staff dashboards
 * @module frontend/src/modules/public/pages/PlatformHubPage
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Globe,
  Scissors,
  PartyPopper,
  Compass,
  Key,
  Code2,
  Camera,
  Video,
  Film,
  Zap,
  LogIn,
  LogOut,
  User,
  ExternalLink,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { useCustomer } from '@/context/CustomerContext.jsx';
import EventServicesView from '@/modules/events/EventServicesView.jsx';
import PlottingServicesView from '@/modules/plotting/PlottingServicesView.jsx';
import RentServicesView from '@/modules/rent/RentServicesView.jsx';
import SoftwareServicesView from '@/modules/software/SoftwareServicesView.jsx';
import BeautyParlourModuleHub from '@/modules/beauty-parlour/BeautyParlourModuleHub.jsx';

export default function PlatformHubPage() {
  const navigate = useNavigate();
  const { customer, isAuthenticated, logout, openAuthModal, submitServiceBooking } = useCustomer();
  const [searchParams] = useSearchParams();
  useEffect(() => {
    if (searchParams.get('auth') === 'login' || searchParams.get('auth') === 'register') {
      openAuthModal();
    }
  }, [searchParams]);
  const [activeVerticalTab, setActiveVerticalTab] = useState('ALL');
  const [activeNavSection, setActiveNavSection] = useState('HOME'); // 'HOME' | 'ABOUT' | 'INQUIRY' | 'CONTACT'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    phone: '',
    serviceType: 'parlour',
    preferredDate: '',
    message: '',
  });

  const handleHubInquirySubmit = (e) => {
    e.preventDefault();
    if (!inquiryForm.name.trim() || !inquiryForm.phone.trim()) return;
    const serviceMap = {
      parlour: 'Golden Beauty Parlour & Salon',
      events: 'Jay Gurudev Event & Management',
      plotting: 'Real Estate Plotting & Colonies',
      rent: 'Office & Commercial Rent',
      software: 'RB Software & Tech Hub',
    };
    try {
      submitServiceBooking?.({
        serviceType: inquiryForm.serviceType,
        serviceName: serviceMap[inquiryForm.serviceType] || 'Kashi Service Inquiry',
        customerName: inquiryForm.name.trim(),
        customerPhone: inquiryForm.phone.trim(),
        eventDate: inquiryForm.preferredDate,
        notes: inquiryForm.message.trim() || 'Direct inquiry via Main Home Hub',
      });
    } catch (err) {
      console.warn('Hub inquiry save error:', err);
    }
    setInquirySuccess(true);
    setInquiryForm({
      name: '',
      phone: '',
      serviceType: inquiryForm.serviceType,
      preferredDate: '',
      message: '',
    });
    setTimeout(() => setInquirySuccess(false), 4500);
  };

  const businessCards = [
    {
      id: 'BEAUTY',
      name: 'Golden Beauty Parlour & Salon',
      category: 'Luxury Salon & Beauty Academy',
      tagline: 'Bridal makeovers, hair styling, skin aesthetics & doorstep home treatments.',
      icon: Scissors,
      color: '#ec4899',
      bgLight: '#fdf2f8',
      websiteRoute: '/storefront',
      badge: 'Open Now',
      features: [
        'Bridal & Pre-Bridal Luxury Makeovers',
        'Advanced Hair Spa, Styling & Keratin Treatment',
        'Skin Aesthetics, Facials & Glow Therapies',
        'Certified Beauty Training Academy Courses',
        'Verified Doorstep Home Services',
      ],
    },
    {
      id: 'EVENTS',
      name: 'Jay Gurudev Event & Management',
      category: 'Aadiyogi Stage Decor, Banquets & Royal Weddings',
      tagline: 'Har Pal Ko Banayein Khaas... Aadiyogi Theme Stage + Royal Bridal Entry in one grand package.',
      icon: PartyPopper,
      color: '#eab308',
      bgLight: '#fefce8',
      websiteRoute: '/events',
      badge: 'Wedding Special Package',
      features: [
        '🔱 Aadiyogi Theme Wedding Stage (Mahadev + Nandi + Trishul)',
        '🌸 Royal Bridal Entry (15ft Illuminated Flower Arch Tunnel)',
        '☁️ Heavy Dry Ice Fog Effect (1st Entry + Stage Vimal Cloud)',
        '✨ Special Entry Cracker Effect (Safe Cold Pyro Fireworks)',
        '🌺 Real Fresh & Luxury Artificial Flower Decorations',
        '📞 Direct Booking: 76519 72973 • Bhaisodi, Sarnath, Varanasi',
      ],
    },
    {
      id: 'PLOTTING',
      name: 'Real Estate Plotting & Colonies',
      category: 'Residential Townships & Plots',
      tagline: 'Prime residential land plots, colony layouts, transparent registry & easy EMI.',
      icon: Compass,
      color: '#059669',
      bgLight: '#ecfdf5',
      websiteRoute: '/plotting',
      badge: 'RERA Approved',
      features: [
        'Interactive Colony Layout & Dimension Plans',
        'Available Plots with Instant Dimension Details',
        'Easy 12-60 Months Customer EMI Calculator',
        'Immediate Registry & Clear Legal Title',
        'Expressway & Highway Connected Locations',
      ],
    },
    {
      id: 'RENT',
      name: 'Office & Commercial Rent',
      category: 'Corporate Leases & Showrooms',
      tagline: 'Furnished office suites, co-working spaces, prime retail shops & commercial premises.',
      icon: Key,
      color: '#0284c7',
      bgLight: '#f0f9ff',
      websiteRoute: '/rent',
      badge: 'Spaces Ready',
      features: [
        'Furnished Corporate Office & Private Cabins',
        'Ground Floor High-Footfall Retail Showrooms',
        'Digital Lease Agreements & Clear Documentation',
        'Automated Monthly Rent Receipts & WhatsApp Alerts',
        'Ample Customer Parking & 24/7 Security',
      ],
    },
    {
      id: 'SOFTWARE',
      name: 'RB Software & Tech Hub',
      category: 'Enterprise Cloud SaaS, Billing ERP & Mobile Apps',
      tagline: 'High-speed business software, OmniPOS billing with thermal print & dynamic UPI QR, web & mobile platforms.',
      icon: Code2,
      color: '#6366f1',
      bgLight: '#eef2ff',
      websiteRoute: '/software',
      badge: 'Next-Gen Tech',
      features: [
        'Custom Business Software & Cloud Multi-Tenant Architecture',
        'OmniPOS Smart Thermal Billing POS with GST & Dynamic UPI QR',
        'Customer Mobile Booking Apps (iOS & Android Native)',
        'Official Meta WhatsApp Business Cloud Messaging Automations',
        '24/7 Cloud Cluster Monitoring & 99.98% Guaranteed SLA',
      ],
    },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#ffffff',
        color: '#0f172a',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* ── 1. Clean Responsive Customer Header ── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid #e2e8f0',
          padding: '0.75rem clamp(1rem, 3vw, 2rem)',
          width: '100%',
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          {/* Logo & Brand */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', minWidth: 0 }}
            onClick={() => {
              setActiveVerticalTab('ALL');
              setActiveNavSection('HOME');
              setMobileMenuOpen(false);
              navigate('/');
            }}
          >
            <img
              src="/kashi-logo.png"
              alt="Kashi Service Logo"
              style={{
                height: 'clamp(34px, 4vw, 46px)',
                width: 'auto',
                maxWidth: '150px',
                objectFit: 'contain',
                display: 'block',
                flexShrink: 0,
              }}
            />
            <span
              className="hide-on-mobile"
              style={{
                fontSize: '10px',
                fontWeight: 800,
                padding: '3px 9px',
                borderRadius: '999px',
                background: '#fdf4ff',
                color: '#3a034e',
                border: '1px solid #e9d5ff',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                whiteSpace: 'nowrap',
              }}
            >
              Services Portal
            </span>
          </div>

          {/* Desktop Navigation Links (>= 1024px) - Home, About, Inquiry & Contact */}
          <nav className="hide-on-tablet-down" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {[
              { id: 'HOME', label: 'Home' },
              { id: 'ABOUT', label: 'About' },
              { id: 'INQUIRY', label: 'Inquiry' },
              { id: 'CONTACT', label: 'Contact' },
            ].map((item) => {
              const isActive = activeNavSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveNavSection(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{
                    background: isActive ? '#fdf4ff' : 'transparent',
                    border: isActive ? '1px solid #e9d5ff' : '1px solid transparent',
                    fontSize: '13.5px',
                    fontWeight: isActive ? 800 : 600,
                    color: isActive ? '#3a034e' : '#475569',
                    cursor: 'pointer',
                    padding: '6px 14px',
                    borderRadius: '8px',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Top Right: Global Universal Customer Header Pill & Mobile Menu Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            <GlobalCustomerHeaderPill theme="light" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Navigation Menu"
              className="show-on-tablet-down-inline"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#fdf4ff',
                border: '1px solid #e9d5ff',
                color: '#3a034e',
                cursor: 'pointer',
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer (< 1024px) - Home, About, Inquiry & Contact */}
        {mobileMenuOpen && (
          <div
            className="show-on-tablet-down"
            style={{
              flexDirection: 'column',
              gap: '6px',
              paddingTop: '12px',
              marginTop: '12px',
              borderTop: '1px solid #f1f5f9',
            }}
          >
            {[
              { id: 'HOME', label: '🏠 Home' },
              { id: 'ABOUT', label: '🏛️ About' },
              { id: 'INQUIRY', label: '📝 Inquiry' },
              { id: 'CONTACT', label: '📞 Contact' },
            ].map((item) => {
              const isActive = activeNavSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveNavSection(item.id);
                    setMobileMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: 'none',
                    background: isActive ? 'linear-gradient(135deg, #3a034e, #831843)' : '#f8fafc',
                    color: isActive ? '#ffffff' : '#0f172a',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    width: '100%',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ── 2. Conditional Content by Selected Menu Section (Home / About / Contact) ── */}
      {activeNavSection === 'HOME' && (
        <>
          {/* ── Business Verticals & Customer Cards ── */}
          <section
            style={{
              maxWidth: '1280px',
              margin: '0 auto',
              padding: 'clamp(1.25rem, 3vw, 2.25rem) clamp(1rem, 3vw, 2rem) clamp(2rem, 4vw, 3.5rem)',
              width: '100%',
            }}
          >
            <div style={{ marginBottom: '1.5rem' }}>
              <h1
                style={{
                  fontSize: 'clamp(1.5rem, 3vw, 2.25rem)',
                  fontWeight: 900,
                  lineHeight: 1.2,
                  letterSpacing: '-0.025em',
                  color: '#0f172a',
                  margin: '0 0 0.4rem',
                }}
              >
                <span
                  style={{
                    background: 'linear-gradient(135deg, #3a034e 0%, #831843 55%, #c9820f 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Kashi Service
                </span>{' '}
                — Our Businesses &amp; Services
              </h1>
              <p
                style={{
                  fontSize: 'clamp(0.9rem, 1.8vw, 1rem)',
                  lineHeight: 1.5,
                  color: '#64748b',
                  margin: 0,
                }}
              >
                Select any service vertical below to visit its dedicated website and explore offerings.
              </p>
            </div>
            {/* Business Cards Grid (Visit Website Only) */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                gap: 'clamp(1rem, 2.5vw, 1.5rem)',
              }}
            >
              {businessCards.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '1.75rem',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.borderColor = b.color;
                      e.currentTarget.style.boxShadow = `0 8px 24px ${b.color}20`;
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.borderColor = '#e2e8f0';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.04)';
                    }}
                  >
                    <div>
                      {/* Header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <div
                          style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '12px',
                            background: b.bgLight,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: b.color,
                          }}
                        >
                          <Icon size={24} />
                        </div>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '3px 10px',
                            borderRadius: '999px',
                            background: b.bgLight,
                            color: b.color,
                          }}
                        >
                          {b.badge}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>
                        {b.name}
                      </h3>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: b.color, marginBottom: '8px' }}>
                        {b.category}
                      </div>
                      <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                        {b.tagline}
                      </p>

                      {/* Features list */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
                        {b.features.map((feat, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#334155' }}>
                            <CheckCircle2 size={15} color={b.color} />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Single Clean Action: Visit Website (Customer-Safe) */}
                    <div style={{ paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                      <button
                        onClick={() => {
                          if (b.websiteRoute) {
                            navigate(b.websiteRoute);
                          }
                        }}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          borderRadius: '10px',
                          fontSize: '13.5px',
                          fontWeight: 800,
                          border: 'none',
                          background: b.color,
                          color: '#ffffff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          boxShadow: `0 4px 14px ${b.color}35`,
                          transition: 'transform 0.15s ease',
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
                        onMouseOut={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
                      >
                        <ExternalLink size={16} />
                        <span>Visit Website</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {activeNavSection === 'ABOUT' && (
        <section style={{ maxWidth: '1080px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', width: '100%' }}>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: 'clamp(1.5rem, 4vw, 2.75rem)', boxShadow: '0 8px 30px rgba(58, 3, 78, 0.06)' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 800, padding: '4px 12px', borderRadius: '999px', background: '#fdf4ff', color: '#3a034e', border: '1px solid #e9d5ff' }}>
              ABOUT KASHI SERVICE
            </span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.35rem)', fontWeight: 900, color: '#0f172a', margin: '1rem 0 0.75rem' }}>
              Trusted Multi-Business Group in Varanasi
            </h2>
            <p style={{ fontSize: '1rem', color: '#475569', lineHeight: 1.75, marginBottom: '1.5rem' }}>
              <strong>Kashi Service</strong> brings together 5 dedicated service verticals under one trusted roof — from bridal makeovers and cosmetology training at <strong>Golden Beauty Parlour</strong>, grand royal stage setups at <strong>Jay Gurudev Event & Management</strong>, RERA-ready colonies with <strong>Real Estate Plotting</strong>, commercial <strong>Office & Godam Spaces</strong>, to modern cloud ERP & billing solutions at <strong>RB Software & Tech Hub</strong>.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
              {[
                { label: 'Active Service Verticals', val: '5 Businesses', color: '#3a034e' },
                { label: 'Regional Trust', val: 'Varanasi & UP', color: '#831843' },
                { label: 'Support & Booking', val: 'Online & Walk-in', color: '#a55908' },
              ].map((stat, idx) => (
                <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.1rem' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b' }}>{stat.label}</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 900, color: stat.color, marginTop: '4px' }}>{stat.val}</div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setActiveNavSection('HOME')}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #3a034e, #831843)',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '13.5px',
                cursor: 'pointer',
              }}
            >
              ← Back to Services Hub
            </button>
          </div>
        </section>
      )}

      {activeNavSection === 'INQUIRY' && (
        <section style={{ maxWidth: '820px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', width: '100%' }}>
          <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '22px', padding: 'clamp(1.5rem, 4vw, 2.75rem)', boxShadow: '0 10px 32px rgba(58, 3, 78, 0.06)' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 800, padding: '4px 12px', borderRadius: '999px', background: '#fdf4ff', color: '#3a034e', border: '1px solid #e9d5ff' }}>
              SERVICE INQUIRY • KASHI SERVICE
            </span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.25rem)', fontWeight: 900, color: '#3a034e', margin: '1rem 0 0.5rem' }}>
              Send a Quick Service Inquiry
            </h2>
            <p style={{ fontSize: '0.96rem', color: '#52415c', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              Select any Kashi Service vertical below and share your requirement. Our dedicated team will call or message you on WhatsApp promptly.
            </p>

            {inquirySuccess ? (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '16px', padding: '1.75rem', textAlign: 'center', marginBottom: '1.25rem' }}>
                <CheckCircle2 size={38} color="#16a34a" style={{ margin: '0 auto 10px' }} />
                <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', fontWeight: 900, color: '#166534' }}>
                  Inquiry Submitted Successfully!
                </h3>
                <p style={{ margin: 0, fontSize: '13.5px', color: '#15803d' }}>
                  Thank you! Your inquiry is saved in the Kashi Service portal and our advisor will contact you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleHubInquirySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: '5px' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ananya Verma"
                      value={inquiryForm.name}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #e9d5ff', fontSize: '13.5px', background: '#fffdfa' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: '5px' }}>
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={inquiryForm.phone}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #e9d5ff', fontSize: '13.5px', background: '#fffdfa' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: '5px' }}>
                      Select Service *
                    </label>
                    <select
                      value={inquiryForm.serviceType}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, serviceType: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #e9d5ff', fontSize: '13.5px', background: '#fffdfa', color: '#3a034e', fontWeight: 600 }}
                    >
                      <option value="parlour">Golden Beauty Parlour & Salon</option>
                      <option value="events">Jay Gurudev Event & Management</option>
                      <option value="plotting">Real Estate Plotting & Colonies</option>
                      <option value="rent">Office & Commercial Rent (Godam)</option>
                      <option value="software">RB Software & Tech Hub</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: '5px' }}>
                      Preferred Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={inquiryForm.preferredDate}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, preferredDate: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #e9d5ff', fontSize: '13.5px', background: '#fffdfa' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: '5px' }}>
                    Your Requirement / Message
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Share your booking date, plot preference, software scope, or event requirement..."
                    value={inquiryForm.message}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #e9d5ff', fontSize: '13.5px', background: '#fffdfa', resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setActiveNavSection('HOME')}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '10px',
                      border: '1px solid #e9d5ff',
                      background: '#fdf4ff',
                      color: '#3a034e',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    ← Back to Home
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '11px 26px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '13.5px',
                      cursor: 'pointer',
                      boxShadow: '0 6px 18px rgba(131, 24, 67, 0.25)',
                    }}
                  >
                    Submit Inquiry →
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      )}

      {activeNavSection === 'CONTACT' && (
        <section style={{ maxWidth: '960px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', width: '100%' }}>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: 'clamp(1.5rem, 4vw, 2.75rem)', boxShadow: '0 8px 30px rgba(58, 3, 78, 0.06)' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 800, padding: '4px 12px', borderRadius: '999px', background: '#fffbeb', color: '#a55908', border: '1px solid #fde68a' }}>
              CONTACT KASHI SERVICE
            </span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.25rem)', fontWeight: 900, color: '#0f172a', margin: '1rem 0 0.75rem' }}>
              Get in Touch with Our Team
            </h2>
            <p style={{ fontSize: '0.98rem', color: '#475569', lineHeight: 1.6, marginBottom: '1.75rem' }}>
              Reach out directly for parlour bookings, wedding event setups, plot site visits, office rentals, cinema shoots, or software demos.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#64748b' }}>📍 HEAD OFFICE ADDRESS</div>
                <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
                  Bhaisodi, Sarnath & Naibazar Sathwa Road, Varanasi, Uttar Pradesh
                </div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#64748b' }}>📞 HELPLINE & BOOKINGS</div>
                <div style={{ fontSize: '15.5px', fontWeight: 800, color: '#3a034e', marginTop: '6px' }}>
                  +91 76519 72973 / +91 98765 43210
                </div>
              </div>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#64748b' }}>🕒 TIMINGS</div>
                <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#059669', marginTop: '6px' }}>
                  Monday – Sunday · 09:00 AM – 09:00 PM
                </div>
              </div>
            </div>
            <button
              onClick={() => setActiveNavSection('HOME')}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #3a034e, #831843)',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '13.5px',
                cursor: 'pointer',
              }}
            >
              ← Back to Services Hub
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
