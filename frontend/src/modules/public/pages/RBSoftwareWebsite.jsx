/**
 * @file RBSoftwareWebsite.jsx
 * @description Clean, Sweet & Modern Software Engineering & Tech Hub Website for "RB Software & Tech Hub"
 * Styled in Kashi Luminous White (#ffffff / #fffdfa) + Royal Wine-Pink (#3a034e, #be185d) & Warm Gold (#a55908) theme.
 * - Purely focused on Cloud SaaS, OmniPOS Billing ERP, Next.js Websites, E-Commerce, Mobile Apps & WhatsApp Automation
 * - Zero Photography / Cinema Studio / Camera Gear clutter
 * - Responsive across Mobile, Tablet, Laptop & Desktop with always-accessible "Main Home" link (/)
 * @module frontend/src/modules/public/pages/RBSoftwareWebsite
 */

import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import GlobalCustomerHeaderPill from '../../../components/common/GlobalCustomerHeaderPill.jsx';
import { useCustomer } from '../../../context/CustomerContext.jsx';
import {
  Code2,
  Cpu,
  Layers,
  Server,
  Cloud,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Globe2,
  Smartphone,
  MessageSquare,
  Sparkles,
  Phone,
  MonitorCheck,
  MapPin,
  Menu,
  X,
  Home,
  FileText,
  Clock,
  Check,
  Send,
} from 'lucide-react';

export default function RBSoftwareWebsite() {
  const { isAuthenticated, customer, openAuthModal, submitServiceBooking } = useCustomer();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = (searchParams.get('tab') || 'home').toLowerCase();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [softwareCategory, setSoftwareCategory] = useState('ALL');
  const [selectedSolution, setSelectedSolution] = useState(null);

  // Clean Software Estimator State
  const [calcSoftware, setCalcSoftware] = useState('omnipos');
  const [calcMobileApp, setCalcMobileApp] = useState('none');
  const [calcSupportTier, setCalcSupportTier] = useState('standard');
  const [calcWhatsappApi, setCalcWhatsappApi] = useState(true);
  const [calcClientName, setCalcClientName] = useState('');
  const [calcClientPhone, setCalcClientPhone] = useState('');
  const [calcSubmitted, setCalcSubmitted] = useState(false);

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const softwareServices = [
    {
      id: 'SFT-1',
      name: 'OmniPOS Cloud Billing & Inventory ERP',
      category: 'Billing POS',
      tagline: 'Fast thermal invoice printing, barcode scanning, multi-counter billing & GST reports.',
      techStack: ['React', 'Node.js', 'MongoDB / Postgres', 'Thermal ESC/POS'],
      badge: 'Flagship POS',
      price: '₹18,500 One-time',
      deliveryTime: '3 – 5 Days',
      features: [
        'Multi-counter synchronized billing with instant thermal slip print',
        'Dynamic UPI QR automatically printed on every bill (GPay, PhonePe, Paytm)',
        'Real-time low stock alerts & automated purchase orders',
        'GST-ready JSON export & daily revenue summary',
      ],
    },
    {
      id: 'SFT-2',
      name: 'Multi-Tenant SaaS Cloud Platform',
      category: 'Cloud SaaS',
      tagline: 'White-label SaaS platforms with custom client portals, role permissions & recurring billing.',
      techStack: ['Node.js', 'React', 'MongoDB', 'Redis', 'Docker'],
      badge: 'Enterprise SaaS',
      price: '₹45,000 Setup',
      deliveryTime: '14 – 21 Days',
      features: [
        'Isolated tenant architecture with custom subdomains & SSL',
        'Granular Role Permissions (Admin, Manager, Staff, Customer)',
        'Razorpay / Cashfree subscription billing integration',
        'Automated cloud backups & centralized health dashboard',
      ],
    },
    {
      id: 'SFT-3',
      name: 'Modern Business Websites & Portals',
      category: 'Websites',
      tagline: 'Clean mobile-first corporate websites, service catalogs & instant inquiry workflows.',
      techStack: ['React', 'Next.js', 'Vite', 'Responsive CSS'],
      badge: 'Fast Launch',
      price: '₹14,999 Starting',
      deliveryTime: '5 – 7 Days',
      features: [
        '100% responsive across Mobile, Tablet, Laptop & Desktop',
        'SEO-ready architecture with fast page load speed',
        'Direct WhatsApp booking dispatch & interactive calculators',
        'Easy-to-manage service catalog & content dashboard',
      ],
    },
    {
      id: 'SFT-4',
      name: 'E-Commerce Stores & Retail Marketplaces',
      category: 'E-Commerce',
      tagline: 'Online stores with smart cart, UPI checkout, order tracking & inventory sync.',
      techStack: ['React', 'Node.js', 'Razorpay', 'Shiprocket API'],
      badge: 'Online Store',
      price: '₹28,000 Setup',
      deliveryTime: '10 – 14 Days',
      features: [
        'Product variants, discount coupons & real-time stock control',
        'Seamless UPI, Cards, NetBanking & Cash on Delivery',
        'WhatsApp order alerts to both merchant and buyer',
        'Dedicated merchant analytics & GST invoice generator',
      ],
    },
    {
      id: 'SFT-5',
      name: 'Android & iOS Customer Booking Apps',
      category: 'Mobile Apps',
      tagline: 'Branded native mobile apps for appointment booking, live tracking & push offers.',
      techStack: ['React Native', 'Flutter', 'Firebase', 'REST API'],
      badge: 'Mobile App',
      price: '₹38,000 Starting',
      deliveryTime: '14 – 25 Days',
      features: [
        'OTP & Google one-tap login for effortless onboarding',
        'Live booking queue status & instant push notifications',
        'In-app payments & digital service receipts',
        'Play Store & App Store release assistance',
      ],
    },
    {
      id: 'SFT-6',
      name: 'Custom CRM, Payroll & WhatsApp Automation',
      category: 'Enterprise ERP',
      tagline: 'Complete internal software for attendance, salary slips, student/client tracking & alerts.',
      techStack: ['Node.js', 'React', 'MongoDB', 'Meta Cloud API'],
      badge: 'Automation',
      price: '₹32,000 Custom',
      deliveryTime: '10 – 18 Days',
      features: [
        'Staff shift attendance check-in/out & monthly salary ledger',
        'Official Meta WhatsApp Business automated bill & reminder alerts',
        'Student/client quota tracking & multi-branch analytics',
        'Custom report exports (CSV / PDF print)',
      ],
    },
  ];

  const portfolioProjects = [
    {
      id: 'PRJ-1',
      title: 'Kashi Multi-Business Super Platform',
      client: 'Kashi Service Group • Varanasi',
      category: 'Multi-Tenant SaaS',
      summary: 'Unified portal orchestrating Beauty Parlour, Events, Real Estate Plotting, Rentals & Software verticals with real-time DB sync.',
      metrics: '5 Business Portals • Live Floor Queue & Billing',
    },
    {
      id: 'PRJ-2',
      title: 'Golden Salon & Academy ERP',
      client: 'Golden Beauty Parlour',
      category: 'Salon POS & CRM',
      summary: 'Walk-in token queue, live chair timers, specialist assignment, academy student practical quotas & retail POS invoicing.',
      metrics: '99.9% Uptime • Instant Thermal Receipts',
    },
    {
      id: 'PRJ-3',
      title: 'Prime Commercial Rent & Utility Suite',
      client: 'Kashi Office & Commercial Leasing',
      category: 'Property Management SaaS',
      summary: 'Floor lease tracking, monthly owner payout ledger, sub-meter electricity billing & tenant payment receipts.',
      metrics: 'Zero Manual Ledger Errors',
    },
    {
      id: 'PRJ-4',
      title: 'Aadiyogi Wedding Cost Estimator Portal',
      client: 'Jay Gurudev Event & Management',
      category: 'Interactive Web App',
      summary: 'Real-time package calculator with instant WhatsApp quote generation and admin proposal inbox.',
      metrics: 'Instant Quote-to-WhatsApp Flow',
    },
  ];

  const filteredSoftware = useMemo(() => {
    if (softwareCategory === 'ALL') return softwareServices;
    return softwareServices.filter((s) => s.category === softwareCategory);
  }, [softwareCategory]);

  const estimateTotal = useMemo(() => {
    let total = 0;
    if (calcSoftware === 'omnipos') total += 18500;
    if (calcSoftware === 'saas') total += 45000;
    if (calcSoftware === 'website') total += 14999;
    if (calcSoftware === 'ecommerce') total += 28000;
    if (calcSoftware === 'enterprise_erp') total += 32000;

    if (calcMobileApp === 'android') total += 24000;
    if (calcMobileApp === 'both') total += 38000;

    if (calcSupportTier === 'priority') total += 6000;
    if (calcWhatsappApi) total += 5500;
    return total;
  }, [calcSoftware, calcMobileApp, calcSupportTier, calcWhatsappApi]);

  const handleDispatchQuote = (e) => {
    e.preventDefault();
    try {
      submitServiceBooking({
        serviceType: 'software',
        serviceName: `Software Quote: ${calcSoftware.toUpperCase()}`,
        customerName: calcClientName || customer?.name || 'Tech Client',
        customerPhone: calcClientPhone || customer?.phone || '+91 76519 72973',
        notes: `Estimate ₹${estimateTotal.toLocaleString('en-IN')} | Mobile: ${calcMobileApp} | WhatsApp API: ${calcWhatsappApi ? 'Yes' : 'No'}`,
      });
    } catch (err) {
      console.warn(err);
    }

    const msg = `*💻 RB SOFTWARE & TECH HUB — PROJECT ESTIMATE*
---------------------------------------------
*Client Name:* ${calcClientName || 'Valued Client'}
*Phone:* ${calcClientPhone || 'Not provided'}
*Core Platform:* ${calcSoftware.toUpperCase()}
*Mobile App:* ${calcMobileApp.toUpperCase()}
*WhatsApp Automation:* ${calcWhatsappApi ? 'Included' : 'No'}
*Support Tier:* ${calcSupportTier.toUpperCase()}
*Estimated Budget:* ₹${estimateTotal.toLocaleString('en-IN')}

Please share project roadmap & timeline!`;

    setCalcSubmitted(true);
    window.open(`https://wa.me/917651972973?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'software', label: 'Software & SaaS' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'calculator', label: 'Cost Estimator' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#fffdfa', color: '#0f172a', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', display: 'flex', flexDirection: 'column', width: '100%', overflowX: 'hidden' }}>
      {/* ── CLEAN STICKY WHITE HEADER (Kashi Brand Theme) ── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 60,
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid #f1e6ea',
          padding: '0.65rem clamp(0.85rem, 3vw, 2.5rem)',
          boxShadow: '0 2px 12px rgba(58, 3, 78, 0.05)',
          width: '100%',
        }}
      >
        <div style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          {/* Brand Logo */}
          <div
            onClick={() => handleTabChange('home')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', minWidth: 0 }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(131, 24, 67, 0.25)',
                flexShrink: 0,
                padding: '3px',
              }}
            >
              <img
                src="/kashi-logo.png"
                alt="RB Software Hub"
                style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#ffffff', borderRadius: '7px' }}
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 'clamp(0.95rem, 2vw, 1.2rem)', fontWeight: 900, color: '#3a034e', letterSpacing: '-0.02em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                RB Software <span style={{ color: '#be185d' }}>&amp; Tech Hub</span>
              </div>
              <div className="hide-on-xs" style={{ fontSize: '9px', color: '#a55908', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                CLOUD SAAS • OMNIPOS • WEB &amp; APPS
              </div>
            </div>
          </div>

          {/* Desktop Navigation (>= 1024px) */}
          <nav className="hide-on-tablet-down" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {navItems.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  style={{
                    background: isActive ? 'linear-gradient(135deg, #3a034e, #be185d)' : 'transparent',
                    color: isActive ? '#ffffff' : '#475569',
                    border: 'none',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: isActive ? 800 : 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Always-Visible Main Home + Customer Pill + Quote + Mobile Menu */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button
              onClick={() => navigate('/')}
              style={{
                background: '#fdf4ff',
                border: '1px solid #e9d5ff',
                color: '#3a034e',
                padding: '7px clamp(8px, 1.8vw, 12px)',
                borderRadius: '9px',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                whiteSpace: 'nowrap',
              }}
              title="Back to Kashi Service Main Home Page"
            >
              <Home size={14} />
              <span className="hide-on-xs">Main Home</span>
            </button>

            <GlobalCustomerHeaderPill theme="light" />

            <button
              onClick={() => handleTabChange('calculator')}
              className="hide-on-mobile"
              style={{
                background: 'linear-gradient(135deg, #3a034e 0%, #be185d 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '9px',
                fontSize: '12.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 4px 12px rgba(190, 24, 93, 0.25)',
                whiteSpace: 'nowrap',
              }}
            >
              <Sparkles size={14} />
              <span>Get Quote</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="show-on-tablet-down-inline"
              aria-label="Toggle Menu"
              style={{
                background: '#fdf4ff',
                border: '1px solid #e9d5ff',
                color: '#3a034e',
                width: '38px',
                height: '38px',
                borderRadius: '9px',
                cursor: 'pointer',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="show-on-tablet-down"
            style={{
              flexDirection: 'column',
              gap: '6px',
              paddingTop: '12px',
              marginTop: '10px',
              borderTop: '1px solid #f1e6ea',
            }}
          >
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/');
              }}
              style={{
                background: '#fdf4ff',
                border: '1px solid #e9d5ff',
                color: '#3a034e',
                padding: '10px 14px',
                borderRadius: '9px',
                fontSize: '13.5px',
                fontWeight: 800,
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              🏠 Back to Kashi Service Main Home
            </button>
            {navItems.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  style={{
                    background: isActive ? 'linear-gradient(135deg, #3a034e, #be185d)' : '#f8fafc',
                    color: isActive ? '#ffffff' : '#0f172a',
                    border: 'none',
                    padding: '10px 14px',
                    borderRadius: '9px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ── Breadcrumb on Sub-Tabs ── */}
      {activeTab !== 'home' && (
        <div
          style={{
            background: '#faf5ff',
            borderBottom: '1px solid #e9d5ff',
            padding: '10px clamp(1rem, 3vw, 2.5rem)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => handleTabChange('home')}
              style={{ background: 'transparent', border: 'none', color: '#3a034e', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Home size={14} />
              <span>RB Software Home</span>
            </button>
            <span style={{ color: '#94a3b8' }}>/</span>
            <span style={{ color: '#be185d', fontWeight: 800 }}>
              {navItems.find((n) => n.id === activeTab)?.label || activeTab}
            </span>
          </div>
          <button
            onClick={() => handleTabChange('home')}
            style={{ background: '#ffffff', border: '1px solid #d8b4fe', color: '#3a034e', padding: '5px 12px', borderRadius: '7px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <ArrowLeft size={13} /> Back
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB 1: HOME
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'home' && (
        <main style={{ flex: 1 }}>
          {/* Hero Section */}
          <section
            style={{
              background: 'linear-gradient(135deg, #fdf4ff 0%, #ffffff 55%, #fff1f2 100%)',
              borderBottom: '1px solid #f1e6ea',
              padding: 'clamp(2rem, 4.5vw, 4.25rem) clamp(1rem, 3vw, 2.5rem)',
            }}
          >
            <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '2.5rem', alignItems: 'center' }}>
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    background: '#ffffff',
                    border: '1px solid #fbcfe8',
                    padding: '5px 14px',
                    borderRadius: '999px',
                    color: '#be185d',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    marginBottom: '1.1rem',
                  }}
                >
                  <Code2 size={14} />
                  <span>ENTERPRISE SOFTWARE &amp; CLOUD ENGINEERING</span>
                </div>

                <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.25rem)', fontWeight: 900, color: '#0f172a', lineHeight: 1.15, margin: '0 0 1rem', letterSpacing: '-0.025em' }}>
                  Smart Business Software,{' '}
                  <span
                    style={{
                      background: 'linear-gradient(135deg, #3a034e 0%, #be185d 60%, #a55908 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    SaaS &amp; OmniPOS Solutions
                  </span>
                </h1>

                <p style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.08rem)', color: '#475569', lineHeight: 1.65, margin: '0 0 1.75rem', maxWidth: '600px' }}>
                  Clean, reliable digital infrastructure engineered in Varanasi — multi-tenant cloud platforms, GST thermal POS billing, e-commerce websites, and mobile apps tailored for growth.
                </p>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleTabChange('software')}
                    style={{
                      background: 'linear-gradient(135deg, #3a034e 0%, #be185d 100%)',
                      color: '#ffffff',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '10px',
                      fontWeight: 800,
                      fontSize: '0.92rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 6px 18px rgba(190, 24, 93, 0.25)',
                    }}
                  >
                    <span>Explore Software Products</span>
                    <ArrowRight size={17} />
                  </button>

                  <button
                    onClick={() => handleTabChange('calculator')}
                    style={{
                      background: '#ffffff',
                      color: '#3a034e',
                      border: '1.5px solid #d8b4fe',
                      padding: '12px 20px',
                      borderRadius: '10px',
                      fontWeight: 800,
                      fontSize: '0.92rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                    }}
                  >
                    <FileText size={16} />
                    <span>Instant Price Estimator</span>
                  </button>
                </div>
              </div>

              {/* Clean Highlight Card Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '1rem' }}>
                {[
                  { icon: MonitorCheck, title: 'OmniPOS Billing', desc: 'Thermal slips + Dynamic UPI QR', color: '#be185d', bg: '#fdf2f8' },
                  { icon: Cloud, title: 'Cloud SaaS ERP', desc: 'Multi-branch roles & analytics', color: '#3a034e', bg: '#faf5ff' },
                  { icon: Smartphone, title: 'Mobile & Web Apps', desc: 'Fast React, Next.js & Flutter UI', color: '#a55908', bg: '#fffbeb' },
                  { icon: MessageSquare, title: 'WhatsApp Alerts', desc: 'Automated receipts & reminders', color: '#059669', bg: '#ecfdf5' },
                ].map((box, idx) => {
                  const BoxIcon = box.icon;
                  return (
                    <div
                      key={idx}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '16px',
                        padding: '1.35rem',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
                      }}
                    >
                      <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: box.bg, color: box.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                        <BoxIcon size={22} />
                      </div>
                      <h3 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{box.title}</h3>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', lineHeight: 1.4 }}>{box.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Featured Software Offerings Preview */}
          <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px', marginBottom: '1.75rem' }}>
              <div>
                <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 4px' }}>
                  Core Software Solutions
                </h2>
                <p style={{ margin: 0, fontSize: '0.92rem', color: '#64748b' }}>
                  Ready-to-deploy systems and bespoke engineering built for retail, salons, schools &amp; enterprises.
                </p>
              </div>
              <button
                onClick={() => handleTabChange('software')}
                style={{ background: '#fdf4ff', border: '1px solid #e9d5ff', color: '#3a034e', padding: '8px 16px', borderRadius: '9px', fontWeight: 800, fontSize: '12.5px', cursor: 'pointer' }}
              >
                View All 6 Modules →
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.35rem' }}>
              {softwareServices.slice(0, 3).map((srv) => (
                <div
                  key={srv.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '11px', fontWeight: 800, background: '#fdf2f8', color: '#be185d', padding: '3px 10px', borderRadius: '999px' }}>
                        {srv.badge}
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: 900, color: '#047857' }}>{srv.price}</span>
                    </div>
                    <h3 style={{ margin: '0 0 6px', fontSize: '1.12rem', fontWeight: 800, color: '#0f172a' }}>{srv.name}</h3>
                    <p style={{ margin: '0 0 1rem', fontSize: '0.84rem', color: '#64748b', lineHeight: 1.5 }}>{srv.tagline}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '1.25rem' }}>
                      {srv.features.slice(0, 3).map((f, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '12px', color: '#334155' }}>
                          <CheckCircle2 size={14} color="#be185d" style={{ flexShrink: 0, marginTop: '2px' }} />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedSolution(srv)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '9px',
                      border: '1px solid #fbcfe8',
                      background: '#fdf2f8',
                      color: '#be185d',
                      fontWeight: 800,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Inspect Specifications →
                  </button>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB 2: SOFTWARE & SAAS CATALOG
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'software' && (
        <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', width: '100%', flex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.4rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
              Software Products &amp; Cloud Solutions
            </h1>
            <p style={{ fontSize: '0.96rem', color: '#64748b', margin: 0 }}>
              Filter by category to explore POS billing, custom websites, SaaS platforms &amp; mobile applications.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {['ALL', 'Billing POS', 'Cloud SaaS', 'Websites', 'E-Commerce', 'Mobile Apps', 'Enterprise ERP'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSoftwareCategory(cat)}
                style={{
                  background: softwareCategory === cat ? 'linear-gradient(135deg, #3a034e, #be185d)' : '#ffffff',
                  color: softwareCategory === cat ? '#ffffff' : '#475569',
                  border: softwareCategory === cat ? 'none' : '1px solid #cbd5e1',
                  padding: '7px 15px',
                  borderRadius: '999px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {cat === 'ALL' ? 'All Solutions' : cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
            {filteredSoftware.map((srv) => (
              <div
                key={srv.id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '11px', fontWeight: 800, background: '#faf5ff', color: '#3a034e', padding: '3px 10px', borderRadius: '999px', border: '1px solid #e9d5ff' }}>
                      {srv.category}
                    </span>
                    <span style={{ fontSize: '15px', fontWeight: 900, color: '#047857' }}>{srv.price}</span>
                  </div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>{srv.name}</h3>
                  <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>{srv.tagline}</p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '1rem' }}>
                    {srv.techStack.map((t, i) => (
                      <span key={i} style={{ fontSize: '10.5px', fontWeight: 700, background: '#f1f5f9', color: '#334155', padding: '2px 8px', borderRadius: '5px' }}>
                        {t}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '1.25rem' }}>
                    {srv.features.map((f, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '12.5px', color: '#334155' }}>
                        <CheckCircle2 size={14} color="#be185d" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #f1f5f9', gap: '8px' }}>
                  <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>⏱ Delivery: {srv.deliveryTime}</span>
                  <button
                    onClick={() => handleTabChange('calculator')}
                    style={{ background: 'linear-gradient(135deg, #3a034e, #be185d)', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    Select &amp; Quote →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB 3: PORTFOLIO
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'portfolio' && (
        <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', width: '100%', flex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.4rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
              Delivered Software &amp; Cloud Projects
            </h1>
            <p style={{ fontSize: '0.96rem', color: '#64748b', margin: 0 }}>
              Real production systems empowering local businesses across Varanasi &amp; Uttar Pradesh.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
            {portfolioProjects.map((prj) => (
              <div key={prj.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1.6rem', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, background: '#fdf4ff', color: '#3a034e', padding: '3px 10px', borderRadius: '999px' }}>
                  {prj.category}
                </span>
                <h3 style={{ margin: '10px 0 4px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>{prj.title}</h3>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#be185d', marginBottom: '10px' }}>{prj.client}</div>
                <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: '#475569', lineHeight: 1.55 }}>{prj.summary}</p>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '6px 10px', borderRadius: '8px', display: 'inline-block' }}>
                  ✓ {prj.metrics}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB 4: COST ESTIMATOR
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'calculator' && (
        <section style={{ maxWidth: '1200px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', width: '100%', flex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.4rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
              Software Project Price Estimator
            </h1>
            <p style={{ fontSize: '0.96rem', color: '#64748b', margin: 0 }}>
              Choose your software modules and get a clean, instant project estimate.
            </p>
          </div>

          <div
            style={{
              background: '#ffffff',
              border: '1.5px solid #e9d5ff',
              borderRadius: '20px',
              padding: 'clamp(1.25rem, 3vw, 2.25rem)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '2rem',
              boxShadow: '0 10px 30px rgba(58, 3, 78, 0.05)',
            }}
          >
            <form onSubmit={handleDispatchQuote} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div>
                <label style={labelStyle}>Core Software Platform</label>
                <select value={calcSoftware} onChange={(e) => setCalcSoftware(e.target.value)} style={inputStyle}>
                  <option value="omnipos">OmniPOS Cloud Billing &amp; Inventory (₹18,500)</option>
                  <option value="website">Modern Responsive Business Website (₹14,999)</option>
                  <option value="ecommerce">Online E-Commerce Store + UPI (₹28,000)</option>
                  <option value="enterprise_erp">Custom CRM, Staff Payroll &amp; ERP (₹32,000)</option>
                  <option value="saas">Multi-Tenant Cloud SaaS Platform (₹45,000)</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Mobile Companion App</label>
                <select value={calcMobileApp} onChange={(e) => setCalcMobileApp(e.target.value)} style={inputStyle}>
                  <option value="none">Web Dashboard Only (₹0)</option>
                  <option value="android">Android Play Store App (+₹24,000)</option>
                  <option value="both">Android + iOS Dual Native App (+₹38,000)</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Cloud Support &amp; SLA Plan</label>
                <select value={calcSupportTier} onChange={(e) => setCalcSupportTier(e.target.value)} style={inputStyle}>
                  <option value="standard">Standard 1-Year Support (Included)</option>
                  <option value="priority">Priority 24x7 SLA + Managed Hosting (+₹6,000)</option>
                </select>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: '#334155', cursor: 'pointer' }}>
                <input type="checkbox" checked={calcWhatsappApi} onChange={(e) => setCalcWhatsappApi(e.target.checked)} />
                <span>Include Official WhatsApp Auto-Receipts Integration (+₹5,500)</span>
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '0.85rem' }}>
                <div>
                  <label style={labelStyle}>Your Name</label>
                  <input type="text" required placeholder="Your full name" value={calcClientName} onChange={(e) => setCalcClientName(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Phone / WhatsApp</label>
                  <input type="tel" required placeholder="76519 72973" value={calcClientPhone} onChange={(e) => setCalcClientPhone(e.target.value)} style={inputStyle} />
                </div>
              </div>

              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #3a034e, #be185d)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '0.94rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <Send size={16} />
                <span>Send Estimate on WhatsApp</span>
              </button>
            </form>

            {/* Estimate Summary Box */}
            <div style={{ background: 'linear-gradient(135deg, #3a034e 0%, #831843 100%)', color: '#ffffff', borderRadius: '16px', padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ margin: '0 0 1rem', fontSize: '1.25rem', fontWeight: 900 }}>Estimated Project Summary</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', opacity: 0.95 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Selected Platform:</span>
                    <strong style={{ textTransform: 'uppercase' }}>{calcSoftware}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Mobile App:</span>
                    <strong style={{ textTransform: 'uppercase' }}>{calcMobileApp}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>WhatsApp API:</span>
                    <strong>{calcWhatsappApi ? 'Included' : 'Not Selected'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Support Tier:</span>
                    <strong style={{ textTransform: 'uppercase' }}>{calcSupportTier}</strong>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', background: 'rgba(255,255,255,0.12)', borderRadius: '12px', padding: '1.25rem', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#fde047' }}>ESTIMATED TOTAL INVESTMENT</div>
                <div style={{ fontSize: '2.3rem', fontWeight: 900, margin: '4px 0' }}>₹{estimateTotal.toLocaleString('en-IN')}</div>
                <div style={{ fontSize: '11px', opacity: 0.85 }}>Transparent milestone billing • Free initial consultation</div>
              </div>

              {calcSubmitted && (
                <div style={{ marginTop: '1rem', padding: '10px', background: '#ecfdf5', color: '#065f46', borderRadius: '8px', fontSize: '12.5px', fontWeight: 800, textAlign: 'center' }}>
                  ✓ Estimate prepared &amp; WhatsApp window launched!
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB 5: CONTACT
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'contact' && (
        <section style={{ maxWidth: '1100px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', width: '100%', flex: 1 }}>
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: 'clamp(1.5rem, 3.5vw, 2.5rem)', boxShadow: '0 6px 24px rgba(0,0,0,0.03)' }}>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 900, color: '#3a034e', margin: '0 0 0.5rem' }}>
              Contact RB Software &amp; Tech Hub
            </h1>
            <p style={{ color: '#64748b', margin: '0 0 1.75rem', fontSize: '0.96rem' }}>
              Connect with our engineering team in Varanasi for live software demos and custom quotes.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '1.25rem' }}>
              <div style={{ background: '#fdf4ff', border: '1px solid #e9d5ff', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#3a034e' }}>📍 TECH HUB OFFICE</div>
                <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
                  Bhaisodi, Sarnath, Varanasi, UP - 221007
                </div>
              </div>
              <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#be185d' }}>📞 DIRECT HELPLINE</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', marginTop: '6px' }}>
                  +91 76519 72973
                </div>
              </div>
              <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#065f46' }}>🕒 WORKING HOURS</div>
                <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
                  Mon – Sat · 10:00 AM – 07:30 PM
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Solution Quick Detail Modal */}
      {selectedSolution && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={() => setSelectedSolution(null)}
        >
          <div style={{ background: '#ffffff', borderRadius: '18px', padding: '1.75rem', maxWidth: '500px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.18)', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, background: '#fdf2f8', color: '#be185d', padding: '3px 10px', borderRadius: '999px' }}>{selectedSolution.category}</span>
              <button onClick={() => setSelectedSolution(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} />
              </button>
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.25rem', fontWeight: 900, color: '#0f172a' }}>{selectedSolution.name}</h3>
            <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: '#64748b' }}>{selectedSolution.tagline}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.25rem' }}>
              {selectedSolution.features.map((f, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', fontSize: '13px', color: '#334155' }}>
                  <CheckCircle2 size={15} color="#be185d" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{f}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setSelectedSolution(null);
                handleTabChange('calculator');
              }}
              style={{ width: '100%', background: 'linear-gradient(135deg, #3a034e, #be185d)', color: '#ffffff', border: 'none', padding: '11px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}
            >
              Get Quote for {selectedSolution.name} →
            </button>
          </div>
        </div>
      )}

      {/* Clean Footer */}
      <footer style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '2rem clamp(1rem, 3vw, 2.5rem)', marginTop: 'auto' }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ fontWeight: 900, color: '#3a034e', fontSize: '1rem' }}>RB Software &amp; Tech Hub</div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Bhaisodi, Sarnath, Varanasi • +91 76519 72973</div>
          </div>
          <button
            onClick={() => navigate('/')}
            style={{ background: '#fdf4ff', border: '1px solid #e9d5ff', color: '#3a034e', padding: '8px 16px', borderRadius: '8px', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}
          >
            ← Return to Kashi Service Main Home
          </button>
        </div>
      </footer>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 700,
  color: '#334155',
  marginBottom: '5px',
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  color: '#0f172a',
  fontSize: '0.88rem',
  boxSizing: 'border-box',
};
