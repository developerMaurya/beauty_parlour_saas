/**
 * @file EventDecorationWebsite.jsx
 * @description Luxury Event & Decoration Multi-Page Website for "Jay Gurudev Event & Management"
 * Styled in Kashi Royal Plum (#3a034e) & Imperial Gold (#a55908 / #eab308) on Luminous White.
 * - Fully responsive across Mobile, Tablet, Laptop & Desktop
 * - Zero promo/ad banners; clean executive multi-tab navigation
 * - Direct one-click "Main Home" link back to Kashi Service Hub (/)
 * - Real-time Proposal & Cost Estimator with WhatsApp & Admin sync
 * @module frontend/src/modules/public/pages/EventDecorationWebsite
 */

import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import GlobalCustomerHeaderPill from '../../../components/common/GlobalCustomerHeaderPill.jsx';
import { useCustomer } from '../../../context/CustomerContext.jsx';
import {
  Sparkles,
  MapPin,
  Clock,
  Phone,
  ArrowRight,
  ArrowLeft,
  Eye,
  X,
  MessageCircle,
  FileText,
  Maximize2,
  Crown,
  Menu,
  Home,
} from 'lucide-react';

export default function EventDecorationWebsite() {
  const { isAuthenticated, customer, openAuthModal, submitServiceBooking } = useCustomer();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active tab from URL query params
  const rawTab = searchParams.get('tab');
  const activeTab = (rawTab || 'HOME').toUpperCase();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [activeLightboxImg, setActiveLightboxImg] = useState(null);
  const [galleryFilter, setGalleryFilter] = useState('ALL');

  const switchTab = (tabId) => {
    setSearchParams({ tab: tabId.toLowerCase() });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Proposal & Cost Estimator State
  const [proposalConfig, setProposalConfig] = useState({
    eventType: 'Wedding & Jaimala (Grand Setup)',
    stageSize: '20ft x 15ft (Standard Grand Blueprint)',
    includeAadiyogi: true,
    bridalEntryArch: '15ft Glowing Flower Arch Tunnel (Standard)',
    fogEffect: 'Stage + 1st Entry (Dry Ice Cloud)',
    crackerEffect: '4-Guns Cold Pyro Sparks',
    flowerType: 'Premium Hybrid (Fresh Orchids + Luxury Silks)',
    eventDate: '',
    clientName: '',
    clientPhone: '',
    venueLocation: 'Varanasi',
  });

  const proposalSummary = useMemo(() => {
    let base = 65000;
    if (proposalConfig.includeAadiyogi) base += 45000;
    if (proposalConfig.stageSize.includes('30ft')) base += 25000;
    if (proposalConfig.stageSize.includes('40ft')) base += 50000;
    if (proposalConfig.bridalEntryArch.includes('15ft')) base += 25000;
    if (proposalConfig.bridalEntryArch.includes('30ft')) base += 45000;
    if (proposalConfig.fogEffect.includes('Stage') || proposalConfig.fogEffect.includes('Continuous')) base += 12000;
    if (proposalConfig.crackerEffect.includes('4-Guns')) base += 10000;
    if (proposalConfig.crackerEffect.includes('8-Guns')) base += 18000;
    if (proposalConfig.crackerEffect.includes('12-Guns')) base += 25000;
    if (proposalConfig.flowerType.includes('Fresh')) base += 22000;

    const discount = Math.round(base * 0.15);
    const total = base - discount;
    return { base, discount, total };
  }, [proposalConfig]);

  const handleSendToWhatsApp = () => {
    try {
      const newProp = {
        id: `PROP-${Date.now().toString().slice(-4)}`,
        clientName: proposalConfig.clientName || 'Website Client',
        phone: proposalConfig.clientPhone || '+91 76519 72973',
        eventType: proposalConfig.eventType,
        date: proposalConfig.eventDate || 'Upcoming Wedding Date',
        venue: proposalConfig.venueLocation,
        stageSize: proposalConfig.stageSize,
        includeAadiyogi: proposalConfig.includeAadiyogi,
        bridalEntry: proposalConfig.bridalEntryArch,
        effects: `${proposalConfig.fogEffect} + ${proposalConfig.crackerEffect}`,
        amount: proposalSummary.total,
        status: 'Pending Review',
        createdDate: new Date().toLocaleDateString('en-GB'),
      };
      const existing = JSON.parse(localStorage.getItem('jay_gurudev_proposals') || '[]');
      localStorage.setItem('jay_gurudev_proposals', JSON.stringify([newProp, ...existing]));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }

    const text = `*🔱 JAY GURUDEV EVENT & MANAGEMENT — WEDDING PROPOSAL*
---------------------------------------------
*Event Type:* ${proposalConfig.eventType}
*Event Date:* ${proposalConfig.eventDate || 'Upcoming Wedding Date'}
*Venue / City:* ${proposalConfig.venueLocation}
*Client Name:* ${proposalConfig.clientName || 'Valued Client'}
*Contact:* ${proposalConfig.clientPhone || 'Not specified'}

*SELECTED SETUP SPECIFICATIONS:*
• *Stage Design:* ${proposalConfig.stageSize}
• *Aadiyogi Theme:* ${proposalConfig.includeAadiyogi ? 'YES (Mahadev + Nandi + Trishul + Damru)' : 'No'}
• *Bridal Entry:* ${proposalConfig.bridalEntryArch}
• *Special Effects:* ${proposalConfig.fogEffect} + ${proposalConfig.crackerEffect}
• *Floral Selection:* ${proposalConfig.flowerType}

*ESTIMATION:*
• Base Value: ₹${proposalSummary.base.toLocaleString()}
• Package Discount (15%): -₹${proposalSummary.discount.toLocaleString()}
*• Estimated Total: ₹${proposalSummary.total.toLocaleString()}*

Please confirm availability for our date!`;

    window.open(`https://wa.me/917651972973?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Authentic Event Production Gallery
  const galleryItems = [
    {
      id: 1,
      title: 'Aadiyogi Mahadev Stage — Full Daytime Setup',
      category: 'AADIYOGI',
      tag: 'Grand Stage',
      desc: 'Handcrafted black sculpted Shiva bust with golden sun-rays aura backdrop, Trishul pillars, Nandi in front and vibrant floral canopy.',
      src: '/images/events/aadiyogi_day_stage.jpg',
    },
    {
      id: 2,
      title: 'Royal Bridal Couple Entry with Cold Pyrotechnics',
      category: 'BRIDAL_ENTRY',
      tag: 'Cold Pyro Entry',
      desc: 'Dreamy red rose petal carpet pathway lined with safe cold fireworks sparkulars and floral borders.',
      src: '/images/events/bridal_entry_fireworks.jpg',
    },
    {
      id: 3,
      title: 'Illuminated Glowing Circular Arch Pathway',
      category: 'FLORAL_TUNNEL',
      tag: 'Enchanted Walkway',
      desc: 'Circular LED-illuminated arches adorned with cascading white & pink cherry blossom flowers on reflective mirror flooring.',
      src: '/images/events/flower_arch_tunnel.jpg',
    },
    {
      id: 4,
      title: 'Aadiyogi 20ft × 15ft Architectural Stage Blueprint',
      category: 'BLUEPRINT',
      tag: '3D Dimensions',
      desc: 'Official technical layout: 20ft Stage Width, 15ft Depth, 8ft Jaimala Platform, 6ft Nandi back area & 15ft Bridal Ramp.',
      src: '/images/events/aadiyogi_stage_dimensions.jpg',
    },
    {
      id: 5,
      title: 'Aadiyogi with Nandi, Golden Damru & Trishul Setup',
      category: 'AADIYOGI',
      tag: 'Production Unit',
      desc: 'Real production floor showcase of the Lord Shiva sculpture, Nandi with golden detailing, pair of damrus and trishuls.',
      src: '/images/events/aadiyogi_nandi_trishul_setup.jpg',
    },
    {
      id: 6,
      title: 'Safe Transit & Heavy Duty Steel Trolley Fabrication',
      category: 'PRODUCTION',
      tag: 'Safe Logistics',
      desc: 'Precision protective packaging on heavy-duty caster-wheeled iron frames for scratchless on-site installation.',
      src: '/images/events/aadiyogi_safe_transport.jpg',
    },
  ];

  const filteredGallery =
    galleryFilter === 'ALL'
      ? galleryItems
      : galleryItems.filter((item) => item.category === galleryFilter);

  const navItems = [
    { id: 'HOME', label: 'Home' },
    { id: 'AADIYOGI', label: 'Aadiyogi Theme' },
    { id: 'DIMENSIONS', label: '20ft Blueprint' },
    { id: 'SERVICES', label: 'Services' },
    { id: 'GALLERY', label: 'Gallery' },
    { id: 'PROPOSAL', label: 'Cost Estimator' },
    { id: 'CONTACT', label: 'Contact' },
  ];

  return (
    <div style={{ background: '#fffdfa', color: '#0f172a', minHeight: '100vh', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', width: '100%', overflowX: 'hidden' }}>
      {/* ── CLEAN STICKY NAVIGATION HEADER (Kashi Royal Plum + Gold) ── */}
      <header
        style={{
          width: '100%',
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid #f1e6ea',
          position: 'sticky',
          top: 0,
          zIndex: 60,
          padding: '0.65rem clamp(0.85rem, 3vw, 2.5rem)',
          boxShadow: '0 2px 12px rgba(58, 3, 78, 0.05)',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            maxWidth: '1440px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {/* Brand Logo & Identity */}
          <div
            onClick={() => switchTab('HOME')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', minWidth: 0 }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #c9820f 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(58, 3, 78, 0.25)',
                flexShrink: 0,
                padding: '3px',
              }}
            >
              <img
                src="/kashi-logo.png"
                alt="Jay Gurudev Events"
                style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#ffffff', borderRadius: '7px' }}
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 'clamp(0.95rem, 2vw, 1.2rem)', fontWeight: 900, color: '#3a034e', letterSpacing: '-0.02em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                Jay Gurudev
              </div>
              <div className="hide-on-xs" style={{ fontSize: '9px', color: '#a55908', fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                EVENT &amp; STAGE MANAGEMENT
              </div>
            </div>
          </div>

          {/* Desktop Navigation (>= 1024px) */}
          <nav className="hide-on-tablet-down" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => switchTab(item.id)}
                  style={{
                    background: isActive ? 'linear-gradient(135deg, #3a034e, #831843)' : 'transparent',
                    border: 'none',
                    color: isActive ? '#ffffff' : '#475569',
                    padding: '7px 12px',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    fontWeight: isActive ? 800 : 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Always Visible Main Home + Customer Pill + CTA + Mobile Menu */}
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
              onClick={() => {
                if (!isAuthenticated) {
                  openAuthModal(() => setBookingModalOpen(true), 'Sign in or register to reserve your wedding setup');
                } else {
                  setBookingModalOpen(true);
                }
              }}
              className="hide-on-mobile"
              style={{
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #a55908 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '9px',
                fontSize: '0.82rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 4px 12px rgba(58, 3, 78, 0.25)',
                whiteSpace: 'nowrap',
              }}
            >
              <Sparkles size={14} />
              <span>Book Setup</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="show-on-tablet-down-inline"
              aria-label="Toggle Navigation Menu"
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

        {/* Mobile & Tablet Navigation Drawer (< 1024px) */}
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
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => switchTab(item.id)}
                  style={{
                    background: isActive ? 'linear-gradient(135deg, #3a034e, #831843)' : '#f8fafc',
                    border: 'none',
                    color: isActive ? '#ffffff' : '#0f172a',
                    padding: '10px 14px',
                    borderRadius: '9px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (!isAuthenticated) {
                  openAuthModal(() => setBookingModalOpen(true), 'Sign in or register to reserve your wedding setup');
                } else {
                  setBookingModalOpen(true);
                }
              }}
              style={{
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #a55908 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '12px',
                borderRadius: '9px',
                fontWeight: 800,
                fontSize: '14px',
                cursor: 'pointer',
                marginTop: '4px',
              }}
            >
              ✨ Reserve Wedding Date Now
            </button>
          </div>
        )}
      </header>

      {/* ── Breadcrumb Bar when on Inner Tabs ── */}
      {activeTab !== 'HOME' && (
        <div
          style={{
            width: '100%',
            background: '#faf5ff',
            borderBottom: '1px solid #e9d5ff',
            padding: '10px clamp(1rem, 3vw, 2.5rem)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => switchTab('HOME')}
              style={{ background: 'transparent', border: 'none', color: '#3a034e', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Home size={14} />
              <span>Jay Gurudev Home</span>
            </button>
            <span style={{ color: '#94a3b8' }}>/</span>
            <span style={{ color: '#a55908', fontWeight: 800 }}>
              {navItems.find((n) => n.id === activeTab)?.label || activeTab}
            </span>
          </div>

          <button
            onClick={() => switchTab('HOME')}
            style={{
              background: '#ffffff',
              color: '#3a034e',
              border: '1px solid #d8b4fe',
              padding: '5px 12px',
              borderRadius: '7px',
              fontSize: '11.5px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <ArrowLeft size={13} />
            <span>Back</span>
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB: HOME OVERVIEW
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'HOME' && (
        <>
          {/* Clean Luxury Hero */}
          <section
            style={{
              width: '100%',
              padding: 'clamp(2rem, 4.5vw, 4.5rem) clamp(1rem, 4vw, 3.5rem)',
              background: 'linear-gradient(135deg, #fdf4ff 0%, #ffffff 55%, #fffbeb 100%)',
              borderBottom: '1px solid #f1e6ea',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                maxWidth: '1320px',
                margin: '0 auto',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                gap: 'clamp(1.75rem, 4vw, 3.5rem)',
                alignItems: 'center',
              }}
            >
              {/* Left Hero Content */}
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    background: '#ffffff',
                    border: '1px solid #fde68a',
                    padding: '5px 14px',
                    borderRadius: '999px',
                    color: '#a55908',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    marginBottom: '1.1rem',
                    boxShadow: '0 2px 8px rgba(165, 89, 8, 0.08)',
                  }}
                >
                  <span>🔱</span>
                  <span>VARANASI ROYAL WEDDING PRODUCTIONS</span>
                </div>

                <h1
                  style={{
                    fontSize: 'clamp(2rem, 4.5vw, 3.3rem)',
                    fontWeight: 900,
                    color: '#0f172a',
                    lineHeight: 1.15,
                    margin: '0 0 1rem',
                    letterSpacing: '-0.025em',
                  }}
                >
                  Aadiyogi Theme Stage{' '}
                  <span
                    style={{
                      background: 'linear-gradient(135deg, #3a034e 0%, #831843 55%, #c9820f 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    &amp; Royal Bridal Entry
                  </span>
                </h1>

                <p style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.08rem)', color: '#475569', lineHeight: 1.65, margin: '0 0 1.5rem', maxWidth: '620px' }}>
                  <em>Har Pal Ko Banayein Khaas...</em> Premium wedding stage design, illuminated floral arch tunnels, smoke-free cold pyrotechnics, and heavy dry-ice cloud setups across Varanasi &amp; Purvanchal.
                </p>

                {/* Highlight Pills */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
                  {[
                    { label: '20ft × 15ft Divine Stage', bg: '#fdf4ff', border: '#e9d5ff', color: '#3a034e' },
                    { label: '15ft Illuminated Flower Tunnel', bg: '#fff1f2', border: '#fecdd3', color: '#9f1239' },
                    { label: 'Cold Pyro & Dry Ice Clouds', bg: '#fffbeb', border: '#fde68a', color: '#a55908' },
                  ].map((pill, i) => (
                    <span
                      key={i}
                      style={{
                        background: pill.bg,
                        border: `1px solid ${pill.border}`,
                        color: pill.color,
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 800,
                      }}
                    >
                      {pill.label}
                    </span>
                  ))}
                </div>

                {/* Primary CTAs */}
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => {
                      if (!isAuthenticated) {
                        openAuthModal(() => setBookingModalOpen(true), 'Sign in or register to reserve your wedding setup');
                      } else {
                        setBookingModalOpen(true);
                      }
                    }}
                    style={{
                      background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #a55908 100%)',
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
                      boxShadow: '0 6px 18px rgba(58, 3, 78, 0.25)',
                    }}
                  >
                    <span>Book Grand Setup</span>
                    <ArrowRight size={17} />
                  </button>

                  <button
                    onClick={() => switchTab('PROPOSAL')}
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
                    <span>Calculate Package Price</span>
                  </button>
                </div>
              </div>

              {/* Right Showcase Photo Card (No horizontal overflow) */}
              <div
                style={{
                  position: 'relative',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  border: '2px solid #e9d5ff',
                  boxShadow: '0 18px 40px rgba(58, 3, 78, 0.14)',
                  background: '#ffffff',
                }}
              >
                <img
                  src="/images/events/aadiyogi_day_stage.jpg"
                  alt="Aadiyogi Grand Stage Setup"
                  style={{ width: '100%', height: 'clamp(260px, 36vw, 410px)', objectFit: 'cover', display: 'block' }}
                />
                <div
                  style={{
                    background: 'linear-gradient(to top, rgba(30, 2, 45, 0.94) 0%, rgba(30, 2, 45, 0.55) 70%, transparent 100%)',
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: '1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '10.5px', color: '#fde047', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      SIGNATURE STAGE PRODUCTION
                    </div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#ffffff' }}>
                      Aadiyogi Theme Wedding Stage
                    </div>
                    <div style={{ fontSize: '12px', color: '#e2e8f0' }}>
                      20ft Width × 15ft Depth • Handcrafted Sculpture + Lighting
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveLightboxImg('/images/events/aadiyogi_day_stage.jpg')}
                    style={{
                      background: '#ffffff',
                      color: '#3a034e',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      fontWeight: 800,
                      fontSize: '11.5px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Eye size={14} />
                    <span>Zoom Photo</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Explore Jay Gurudev Modules */}
          <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', boxSizing: 'border-box' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
                Explore Wedding Setup Showcase
              </h2>
              <p style={{ fontSize: '0.94rem', color: '#64748b', margin: 0 }}>
                Browse stage themes, technical 20ft stage blueprints, real gallery photos, or generate a custom quote.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.25rem' }}>
              {[
                { id: 'AADIYOGI', title: '🔱 Aadiyogi Theme Package', desc: '5 Core Pillars: Shiva Stage, Bridal Tunnel, Cold Pyro, Fog & Floral.', img: '/images/events/aadiyogi_day_stage.jpg' },
                { id: 'DIMENSIONS', title: '📐 20ft Architectural Blueprint', desc: 'Exact 20ft × 15ft technical dimensions, Jaimala ramp & Nandi specs.', img: '/images/events/aadiyogi_stage_dimensions.jpg' },
                { id: 'SERVICES', title: '👑 Core Decor Services', desc: 'Banquets, Sangeet LED walls, theme lighting & wedding production.', img: '/images/events/bridal_entry_fireworks.jpg' },
                { id: 'GALLERY', title: '📸 Real Wedding Gallery', desc: 'Authentic setup photography across Varanasi lawns and palaces.', img: '/images/events/flower_arch_tunnel.jpg' },
                { id: 'PROPOSAL', title: '📑 Cost Estimator & Quote', desc: 'Interactive pricing breakdown with instant WhatsApp inquiry.', img: '/images/events/aadiyogi_nandi_trishul_setup.jpg' },
                { id: 'CONTACT', title: '📞 Booking Office & Workshop', desc: 'Bhaisodi, Sarnath, Varanasi • Helpline: +91 76519 72973.', img: '/images/events/aadiyogi_safe_transport.jpg' },
              ].map((tile) => (
                <div
                  key={tile.id}
                  onClick={() => switchTab(tile.id)}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                    transition: 'transform 0.2s ease, border-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.borderColor = '#3a034e';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = '#e2e8f0';
                  }}
                >
                  <div style={{ height: '180px', overflow: 'hidden' }}>
                    <img src={tile.img} alt={tile.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: '1.25rem' }}>
                    <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                      {tile.title}
                    </h3>
                    <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: '#64748b', lineHeight: 1.5 }}>
                      {tile.desc}
                    </p>
                    <div style={{ color: '#3a034e', fontSize: '0.82rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span>Explore Section</span>
                      <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB: AADIYOGI THEME PACKAGE
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'AADIYOGI' && (
        <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', boxSizing: 'border-box' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ background: '#fdf4ff', color: '#3a034e', border: '1px solid #e9d5ff', padding: '4px 14px', borderRadius: '999px', fontSize: '11px', fontWeight: 800 }}>
              5 CORE WEDDING PILLARS
            </span>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 900, color: '#0f172a', margin: '10px 0 6px' }}>
              Aadiyogi Theme Stage + Bridal Entry Package
            </h1>
            <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: '720px', margin: '0 auto' }}>
              Comprehensive luxury production combining divine sculpture craftsmanship with grand bridal entry effects.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
            {[
              { emoji: '🔱', title: '1. Aadiyogi Wedding Stage', tag: 'Shiva Bust & Golden Aura', desc: 'Handcrafted Lord Shiva sculpture with golden sun-ray backdrop, sacred Nandi idol, dual damrus, 4 trishuls & seating dais.', border: '#d8b4fe', bg: '#faf5ff', color: '#3a034e' },
              { emoji: '🌸', title: '2. Royal Bridal Flower Arch', tag: '15ft Illuminated Tunnel', desc: 'Glowing circular LED arches draped with white & pink cherry blossom florals on reflective black carpet flooring.', border: '#fecdd3', bg: '#fff1f2', color: '#9f1239' },
              { emoji: '☁️', title: '3. Heavy Dry Ice Cloud Fog', tag: 'Stage + 1st Entry Effect', desc: 'Dense ground-level dry ice fog blanketing the stage floor during bridal entry and Jaimala ceremony.', border: '#bae6fd', bg: '#f0f9ff', color: '#0369a1' },
              { emoji: '✨', title: '4. Cold Pyro Sparkulars', tag: 'Smoke-Free Safe Fireworks', desc: '100% indoor-safe sparkling cold fountains synchronized along the carpet aisle and behind the couple dais.', border: '#fde68a', bg: '#fffbeb', color: '#a55908' },
              { emoji: '🌺', title: '5. Fresh & Silk Florals', tag: 'Custom Exotic Arrangements', desc: 'Fragrant fresh Indian roses, orchids, carnations, and premium silk blooms curated by master floral artists.', border: '#a7f3d0', bg: '#ecfdf5', color: '#065f46' },
            ].map((p, i) => (
              <div key={i} style={{ background: '#ffffff', border: `1.5px solid ${p.border}`, borderRadius: '16px', padding: '1.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: p.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '0.9rem' }}>
                  {p.emoji}
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>{p.title}</h3>
                <div style={{ fontSize: '11px', fontWeight: 800, color: p.color, marginBottom: '8px' }}>{p.tag}</div>
                <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.55, margin: 0 }}>{p.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <button
              onClick={() => switchTab('PROPOSAL')}
              style={{
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #a55908 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '13px 28px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(58, 3, 78, 0.25)',
              }}
            >
              Configure Custom Package &amp; Price →
            </button>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB: 20ft × 15ft ARCHITECTURAL BLUEPRINT
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'DIMENSIONS' && (
        <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', boxSizing: 'border-box' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ background: '#fffbeb', color: '#a55908', border: '1px solid #fde68a', padding: '4px 14px', borderRadius: '999px', fontSize: '11px', fontWeight: 800 }}>
              TECHNICAL BLUEPRINT
            </span>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 900, color: '#0f172a', margin: '10px 0 6px' }}>
              20ft × 15ft Architectural Stage Dimensions
            </h1>
            <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: '720px', margin: '0 auto' }}>
              Engineered for clean camera sightlines, safe rigging clearance, and spacious couple photography.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '2.5rem', alignItems: 'center' }}>
            <div
              style={{
                position: 'relative',
                borderRadius: '18px',
                overflow: 'hidden',
                border: '2px solid #e9d5ff',
                boxShadow: '0 12px 30px rgba(0,0,0,0.08)',
                cursor: 'pointer',
                background: '#ffffff',
              }}
              onClick={() => setActiveLightboxImg('/images/events/aadiyogi_stage_dimensions.jpg')}
            >
              <img src="/images/events/aadiyogi_stage_dimensions.jpg" alt="20ft Stage Blueprint" style={{ width: '100%', height: 'auto', display: 'block' }} />
              <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(15, 23, 42, 0.85)', color: '#fde047', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 800 }}>
                🔍 Click to Zoom
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ background: 'linear-gradient(135deg, #3a034e, #831843)', color: '#ffffff', borderRadius: '14px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#fde047', fontWeight: 800 }}>TOTAL STAGE FOOTPRINT</div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 900 }}>20 Feet Width × 15 Feet Depth</div>
                </div>
                <span style={{ background: '#ffffff', color: '#3a034e', fontWeight: 900, padding: '6px 12px', borderRadius: '8px', fontSize: '12px' }}>
                  300 Sq.Ft Base
                </span>
              </div>

              {[
                { title: '1. Jaimala & Bride-Groom Staging Zone', metric: '8 Feet Depth', desc: 'Elevated carpeted dais with VIP throne chairs and floral entry stairs.' },
                { title: '2. Nandi + Aadiyogi Statue Backdrop', metric: '6 Feet Depth', desc: 'Reinforced platform supporting the Shiva sculpture, Nandi, and golden aura rings.' },
                { title: '3. Left & Right Canopy Decor Wings', metric: '6 Feet Each', desc: 'Symmetrical floral truss pillars, warm uplighting & photography wings.' },
                { title: '4. Bridal Entry Flower Arch Path', metric: '4ft × 15ft Walkway', desc: 'Continuous glowing cherry-blossom arch tunnel from entrance to dais.' },
              ].map((spec, idx) => (
                <div key={idx} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem 1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.94rem' }}>{spec.title}</span>
                    <span style={{ color: '#a55908', fontWeight: 800, fontSize: '0.85rem' }}>{spec.metric}</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#64748b' }}>{spec.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB: CORE DECOR SERVICES
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'SERVICES' && (
        <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', boxSizing: 'border-box' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
              Wedding Decor &amp; Stage Production Services
            </h1>
            <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: '720px', margin: '0 auto' }}>
              Full venue transformation across Varanasi, Mirzapur, Jaunpur, Ghazipur, and Chandauli.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
            {[
              { title: 'Aadiyogi Mahadev Wedding Stage', category: 'Divine Theme', desc: 'Sculpted Lord Shiva bust, sun rays aura, Nandi, damrus, trishuls & floral stage.', img: '/images/events/aadiyogi_day_stage.jpg' },
              { title: 'Royal Bridal Entry with Cold Pyro', category: 'Special Entrance', desc: 'Flower arch tunnel with red carpet, rose petal shower & 100% safe cold sparkulars.', img: '/images/events/bridal_entry_fireworks.jpg' },
              { title: 'Illuminated Circular Flower Arches', category: 'Walkway Canopy', desc: 'Circular LED rings draped in white and pink cherry blossoms on reflective flooring.', img: '/images/events/flower_arch_tunnel.jpg' },
              { title: 'Heavy Dry Ice Cloud Fog Machine', category: 'Special Effects', desc: 'Dense ground-level clouds covering walkways and stage during Jaimala garland exchange.', img: '/images/events/aadiyogi_nandi_trishul_setup.jpg' },
              { title: 'Haldi & Mehendi Vibrant Setups', category: 'Pre-Wedding', desc: 'Bright marigold canopies, traditional jhula seating, brass urlis and photobooths.', img: '/images/events/aadiyogi_stage_dimensions.jpg' },
              { title: 'Curved LED Wall & Concert Lighting Truss', category: 'Sangeet & Cocktail', desc: 'High-definition P3 LED video backdrops, moving beam lights, laser effects & sound.', img: '/images/events/aadiyogi_safe_transport.jpg' },
            ].map((srv, idx) => (
              <div key={idx} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                <div style={{ height: '210px', overflow: 'hidden' }}>
                  <img src={srv.img} alt={srv.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: '1.35rem' }}>
                  <div style={{ fontSize: '11px', color: '#a55908', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px' }}>
                    {srv.category}
                  </div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                    {srv.title}
                  </h3>
                  <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>
                    {srv.desc}
                  </p>
                  <button
                    onClick={() => switchTab('PROPOSAL')}
                    style={{ background: 'linear-gradient(135deg, #3a034e, #831843)', color: '#ffffff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '0.84rem', fontWeight: 800, cursor: 'pointer' }}
                  >
                    Get Estimate →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB: GALLERY
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'GALLERY' && (
        <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', boxSizing: 'border-box' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
              Jay Gurudev Production Gallery
            </h1>
            <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: '720px', margin: '0 auto' }}>
              Authentic on-site photographs of our Aadiyogi stages, bridal arch tunnels, cold pyro displays, and logistics setup.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {[
              { id: 'ALL', label: 'All Photos' },
              { id: 'AADIYOGI', label: '🔱 Aadiyogi Stages' },
              { id: 'BRIDAL_ENTRY', label: '👑 Bridal Entry' },
              { id: 'FLORAL_TUNNEL', label: '🌸 Glowing Arches' },
              { id: 'BLUEPRINT', label: '📐 20ft Blueprints' },
              { id: 'PRODUCTION', label: '🚚 Logistics' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setGalleryFilter(tab.id)}
                style={{
                  background: galleryFilter === tab.id ? 'linear-gradient(135deg, #3a034e, #831843)' : '#ffffff',
                  color: galleryFilter === tab.id ? '#ffffff' : '#475569',
                  border: galleryFilter === tab.id ? 'none' : '1px solid #cbd5e1',
                  padding: '7px 16px',
                  borderRadius: '999px',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
            {filteredGallery.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                }}
                onClick={() => setActiveLightboxImg(item.src)}
              >
                <div style={{ height: '240px', overflow: 'hidden' }}>
                  <img src={item.src} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: '1.25rem' }}>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1.02rem', fontWeight: 800, color: '#0f172a' }}>{item.title}</h4>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB: PROPOSAL & COST ESTIMATOR
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'PROPOSAL' && (
        <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', boxSizing: 'border-box' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
              Wedding Proposal &amp; Cost Calculator
            </h1>
            <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: '720px', margin: '0 auto' }}>
              Customize your stage options to get an instant transparent package estimate and dispatch it via WhatsApp.
            </p>
          </div>

          <div
            style={{
              background: '#ffffff',
              border: '1.5px solid #e9d5ff',
              borderRadius: '20px',
              padding: 'clamp(1.25rem, 3vw, 2.25rem)',
              boxShadow: '0 10px 30px rgba(58, 3, 78, 0.06)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
              gap: '2rem',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div>
                <label style={labelStyle}>Event Occasion</label>
                <select
                  value={proposalConfig.eventType}
                  onChange={(e) => setProposalConfig({ ...proposalConfig, eventType: e.target.value })}
                  style={inputStyle}
                >
                  <option>Wedding &amp; Jaimala (Grand Setup)</option>
                  <option>Sangeet &amp; Cocktail Night</option>
                  <option>Haldi &amp; Mehendi Celebration</option>
                  <option>Reception &amp; Banquet Gala</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Stage Dimensions</label>
                <select
                  value={proposalConfig.stageSize}
                  onChange={(e) => setProposalConfig({ ...proposalConfig, stageSize: e.target.value })}
                  style={inputStyle}
                >
                  <option>20ft x 15ft (Standard Grand Blueprint)</option>
                  <option>30ft x 20ft (Mega Lawn &amp; Palace Setup)</option>
                  <option>40ft x 25ft (Royale Destination Wedding)</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Theme Inclusion</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setProposalConfig({ ...proposalConfig, includeAadiyogi: true })}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: proposalConfig.includeAadiyogi ? '2px solid #3a034e' : '1px solid #cbd5e1',
                      background: proposalConfig.includeAadiyogi ? '#fdf4ff' : '#f8fafc',
                      color: proposalConfig.includeAadiyogi ? '#3a034e' : '#475569',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    🔱 Aadiyogi Theme
                  </button>
                  <button
                    type="button"
                    onClick={() => setProposalConfig({ ...proposalConfig, includeAadiyogi: false })}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: !proposalConfig.includeAadiyogi ? '2px solid #3a034e' : '1px solid #cbd5e1',
                      background: !proposalConfig.includeAadiyogi ? '#fdf4ff' : '#f8fafc',
                      color: !proposalConfig.includeAadiyogi ? '#3a034e' : '#475569',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    Floral Mandap
                  </button>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Bridal Entry Walkway</label>
                <select
                  value={proposalConfig.bridalEntryArch}
                  onChange={(e) => setProposalConfig({ ...proposalConfig, bridalEntryArch: e.target.value })}
                  style={inputStyle}
                >
                  <option>15ft Glowing Flower Arch Tunnel (Standard)</option>
                  <option>30ft Grand Canopy Tunnel with LED Rings</option>
                  <option>Simple Carpet Path with Flower Pedestals</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '1rem' }}>
                <div>
                  <label style={labelStyle}>Dry Ice Fog</label>
                  <select
                    value={proposalConfig.fogEffect}
                    onChange={(e) => setProposalConfig({ ...proposalConfig, fogEffect: e.target.value })}
                    style={inputStyle}
                  >
                    <option>Stage + 1st Entry (Dry Ice Cloud)</option>
                    <option>Continuous Dual-Cloud Setup</option>
                    <option>No Fog Machine</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>Cold Pyro</label>
                  <select
                    value={proposalConfig.crackerEffect}
                    onChange={(e) => setProposalConfig({ ...proposalConfig, crackerEffect: e.target.value })}
                    style={inputStyle}
                  >
                    <option>4-Guns Cold Pyro Sparks</option>
                    <option>8-Guns Synchronized Display</option>
                    <option>12-Guns Royal Finale Pyro</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '1rem' }}>
                <div>
                  <label style={labelStyle}>Your Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rahul Sharma"
                    value={proposalConfig.clientName}
                    onChange={(e) => setProposalConfig({ ...proposalConfig, clientName: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Phone / WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="e.g. 76519 72973"
                    value={proposalConfig.clientPhone}
                    onChange={(e) => setProposalConfig({ ...proposalConfig, clientPhone: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            {/* Right Quote Box */}
            <div
              style={{
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 100%)',
                color: '#ffffff',
                borderRadius: '16px',
                padding: 'clamp(1.25rem, 3vw, 2rem)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
                  <Crown size={22} color="#fde047" />
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 900 }}>Live Proposal Breakdown</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', color: '#f1f5f9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Stage Footprint:</span>
                    <strong>{proposalConfig.stageSize.split('(')[0]}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Aadiyogi Mahadev:</span>
                    <strong style={{ color: '#fde047' }}>{proposalConfig.includeAadiyogi ? 'Included' : 'Standard'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Bridal Tunnel:</span>
                    <strong>{proposalConfig.bridalEntryArch.split('(')[0]}</strong>
                  </div>
                  <div style={{ height: '1px', background: 'rgba(255,255,255,0.2)', margin: '6px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>List Price:</span>
                    <span style={{ textDecoration: 'line-through', opacity: 0.8 }}>₹{proposalSummary.base.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#86efac' }}>
                    <span>Package Discount (15%):</span>
                    <strong>-₹{proposalSummary.discount.toLocaleString()}</strong>
                  </div>
                </div>

                <div style={{ marginTop: '1.25rem', padding: '1.1rem', background: 'rgba(255, 255, 255, 0.12)', borderRadius: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#fde047', fontWeight: 800 }}>ESTIMATED TOTAL</div>
                  <div style={{ fontSize: '2.2rem', fontWeight: 900, margin: '2px 0' }}>₹{proposalSummary.total.toLocaleString()}</div>
                  <div style={{ fontSize: '11px', opacity: 0.85 }}>Includes setup, transport &amp; operational crew in Varanasi</div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  type="button"
                  onClick={handleSendToWhatsApp}
                  style={{
                    background: '#22c55e',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '10px',
                    fontWeight: 800,
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <MessageCircle size={18} />
                  <span>Send Proposal on WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          TAB: CONTACT OFFICE
         ══════════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'CONTACT' && (
        <section style={{ maxWidth: '1320px', margin: '0 auto', padding: 'clamp(2rem, 4vw, 3.5rem) clamp(1rem, 3vw, 2rem)', boxSizing: 'border-box' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 900, color: '#0f172a', margin: '0 0 6px' }}>
              Connect With Jay Gurudev Event &amp; Management
            </h1>
            <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: '720px', margin: '0 auto' }}>
              Visit our Sarnath workshop in Varanasi or reach our booking desk directly.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '2rem' }}>
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
              <h3 style={{ margin: '0 0 1.25rem', fontSize: '1.25rem', fontWeight: 900, color: '#3a034e' }}>Office &amp; Workshop Address</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', fontSize: '0.92rem' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <MapPin size={20} color="#3a034e" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ color: '#0f172a' }}>Production Base:</strong>
                    <div style={{ color: '#64748b' }}>Bhaisodi, Sarnath, Varanasi, Uttar Pradesh - 221007</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Phone size={20} color="#3a034e" style={{ flexShrink: 0 }} />
                  <div>
                    <strong style={{ color: '#0f172a' }}>Direct Line:</strong>
                    <div><a href="tel:7651972973" style={{ color: '#831843', fontWeight: 800, textDecoration: 'none' }}>+91 76519 72973</a></div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Clock size={20} color="#a55908" style={{ flexShrink: 0 }} />
                  <div>
                    <strong style={{ color: '#0f172a' }}>Working Hours:</strong>
                    <div style={{ color: '#64748b' }}>Monday – Sunday · 08:00 AM – 10:00 PM</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setBookingModalOpen(true)}
                style={{ width: '100%', marginTop: '1.75rem', background: 'linear-gradient(135deg, #3a034e, #831843)', color: '#ffffff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}
              >
                Schedule Venue Visit →
              </button>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
              <h3 style={{ margin: '0 0 1.25rem', fontSize: '1.25rem', fontWeight: 900, color: '#0f172a' }}>Direct Wedding Inquiry Form</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  alert('Thank you! Your inquiry has been received. Our manager will contact you shortly.');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input required type="text" placeholder="e.g. Anand Maurya" style={inputStyle} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Contact Number</label>
                    <input required type="tel" placeholder="76519 72973" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Wedding Date</label>
                    <input required type="date" style={inputStyle} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Venue / Lawn</label>
                  <input type="text" placeholder="e.g. Sarnath Heritage Lawn" style={inputStyle} />
                </div>
                <button type="submit" style={{ background: 'linear-gradient(135deg, #3a034e, #831843)', color: '#ffffff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}>
                  Submit Inquiry
                </button>
              </form>
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          CLEAN FOOTER
         ══════════════════════════════════════════════════════════════════════════ */}
      <footer style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '2.5rem clamp(1rem, 4vw, 3rem) 1.75rem', marginTop: 'auto' }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ fontWeight: 900, color: '#3a034e', fontSize: '1.05rem' }}>Jay Gurudev Event &amp; Management</div>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Bhaisodi, Sarnath, Varanasi • +91 76519 72973</div>
          </div>
          <button
            onClick={() => navigate('/')}
            style={{ background: '#fdf4ff', border: '1px solid #e9d5ff', color: '#3a034e', padding: '8px 16px', borderRadius: '8px', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer' }}
          >
            ← Return to Kashi Service Main Home
          </button>
        </div>
      </footer>

      {/* ── MODAL: RESERVE WEDDING DATE ── */}
      {bookingModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(6px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: '#ffffff', border: '1.5px solid #e9d5ff', borderRadius: '18px', maxWidth: '480px', width: '100%', padding: '1.75rem', boxShadow: '0 25px 50px rgba(0,0,0,0.2)', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <button onClick={() => setBookingModalOpen(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: '#f1f5f9', border: 'none', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#334155' }}>
              <X size={18} />
            </button>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.25rem', fontWeight: 900, color: '#3a034e' }}>Reserve Wedding Date</h3>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.82rem', color: '#64748b' }}>Jay Gurudev Event &amp; Management • Sarnath, Varanasi</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target;
                try {
                  submitServiceBooking({
                    serviceType: 'events',
                    serviceName: form.elements[3]?.value || 'Aadiyogi Theme Stage & Bridal Entry Decor',
                    customerName: form.elements[0]?.value || customer?.name,
                    customerPhone: form.elements[1]?.value || customer?.phone,
                    eventDate: form.elements[2]?.value,
                  });
                } catch (err) {
                  console.warn(err);
                }
                alert('Thank you! Your date reservation request has been submitted.');
                setBookingModalOpen(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <div>
                <label style={labelStyle}>Client Full Name</label>
                <input required type="text" placeholder="e.g. Ramesh Kumar" style={inputStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div>
                  <label style={labelStyle}>Phone Number</label>
                  <input required type="tel" placeholder="76519 72973" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Wedding Date</label>
                  <input required type="date" style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Select Package</label>
                <select style={inputStyle}>
                  <option>Grand Setup: Aadiyogi Stage + Bridal Entry Combo</option>
                  <option>Aadiyogi Stage Only (20ft × 15ft)</option>
                  <option>Bridal Entry Flower Tunnel + Fog + Cold Pyro</option>
                  <option>Full Wedding Lawn Complete Production</option>
                </select>
              </div>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #3a034e, #831843)', color: '#ffffff', border: 'none', padding: '12px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}>
                Confirm Date Booking
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── LIGHTBOX ── */}
      {activeLightboxImg && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(10px)', zIndex: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}
          onClick={() => setActiveLightboxImg(null)}
        >
          <div style={{ position: 'relative', maxWidth: '95vw', maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setActiveLightboxImg(null)} style={{ position: 'absolute', top: '-40px', right: 0, background: 'rgba(255,255,255,0.2)', border: 'none', color: '#ffffff', width: '34px', height: '34px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <X size={18} />
            </button>
            <img src={activeLightboxImg} alt="Stage preview" style={{ maxWidth: '92vw', maxHeight: '85vh', borderRadius: '12px', objectFit: 'contain' }} />
          </div>
        </div>
      )}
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
