import GlobalCustomerHeaderPill from '../../../components/common/GlobalCustomerHeaderPill.jsx';
import { useCustomer } from '../../../context/CustomerContext.jsx';
/**
 * @file RealEstatePlottingWebsite.jsx
 * @description Master Kashi Plotting Services Frontend Portal matching the reference design.
 * Features:
 *   - Top header with logo, navigation (Home, Plots, Services, Gallery, About Us, Testimonials, Contact), phone helpline & "Book Now" CTA
 *   - Hero Section: "Your Dream Plot Our Priority" with CTA buttons & luxury villa backdrop
 *   - Our Plotting Services: Residential, Commercial, Farmhouse, Investment & Property Consultation
 *   - About Us: Transparency, 1000+ Happy Customers & verified legal titles
 *   - Featured Plots Catalog (Residential, Commercial, Farmhouse) with "For Sale" badges & detail modals
 *   - Let's Find Your Perfect Plot Today callout banner with Varanasi skyline
 *   - Booking & Inquiry Modal with site visit scheduler
 * @module frontend/src/modules/public/pages/RealEstatePlottingWebsite
 */

import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Home,
  Building,
  Trees,
  TrendingUp,
  Users,
  MapPin,
  CheckCircle2,
  Phone,
  ArrowRight,
  Play,
  X,
  Send,
  Calendar,
  ShieldCheck,
  Award,
  Layers,
  Search,
  ExternalLink,
  MessageCircle,
  FileText,
  Menu,
} from 'lucide-react';

export default function RealEstatePlottingWebsite() {
  const { isAuthenticated, customer, openAuthModal, submitServiceBooking } = useCustomer();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Tab
  const [activeTab, setActiveTab] = useState('HOME'); // 'HOME' | 'PLOTS' | 'SERVICES' | 'GALLERY' | 'ABOUT' | 'TESTIMONIALS' | 'CONTACT'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Form State
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    phone: '',
    plotType: 'Residential Plot (Varanasi)',
    preferredDate: '',
    budget: '₹15,00,000 - ₹25,00,000',
    message: '',
  });

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!inquiryForm.name || !inquiryForm.phone) {
      alert('Please enter your name and phone number.');
      return;
    }
    try {
      submitServiceBooking({
        serviceType: 'plotting',
        serviceName: inquiryForm.plotType || selectedPlot || 'Residential Land Plot',
        customerName: inquiryForm.name || customer?.name,
        customerPhone: inquiryForm.phone || customer?.phone,
        eventDate: inquiryForm.preferredDate,
        budget: inquiryForm.budget,
        notes: inquiryForm.message,
      });
    } catch(err) {
      console.warn(err);
    }
    setBookingSuccess(true);
    setTimeout(() => {
      setBookModalOpen(false);
      setBookingSuccess(false);
    }, 2200);
  };

  // Navigation helper to smoothly focus sections
  const handleNavClick = (tabId, sectionId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    if (tabId === 'HOME' || !sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  // Real Estate Leadership & Legal Advisory Team
  const advisoryTeam = [
    {
      name: 'Rajendra Prasad Tiwari',
      role: 'Founder & Chief Township Director',
      exp: '18+ Years • Varanasi & Sarnath Corridors',
      specialty: 'Master Colony Planning, 143 Land Conversion & Direct Registry',
      initials: 'RT',
      badge: 'Director',
    },
    {
      name: 'Adv. Priya Deshmukh',
      role: 'Head of Legal & RERA Verification',
      exp: '12+ Years • High Court Property Counsel',
      specialty: 'Khatauni Audit, Dakhil-Kharij & 100% Clear Title Verification',
      initials: 'PD',
      badge: 'Legal Head',
    },
    {
      name: 'Er. Ankit Vishwakarma',
      role: 'Senior Civil & Infrastructure Lead',
      exp: '10+ Years • Smart Gated Townships',
      specialty: '40-Ft Blacktop Roads, Drainage, Solar Streetlights & Plot Demarcation',
      initials: 'AV',
      badge: 'Civil Lead',
    },
    {
      name: 'Neha Chaturvedi',
      role: 'Senior Client & EMI Desk Advisor',
      exp: '8+ Years • Home Loan & Site Tours',
      specialty: 'Zero-Hidden-Fee Quotes, Bank Loan Sanction & Priority Site Visits',
      initials: 'NC',
      badge: 'Client Care',
    },
  ];

  // 5 Plotting Services
  const servicesList = [
    {
      id: 'res',
      name: 'Residential Plots',
      icon: Home,
      desc: 'Prime residential land inside approved gated townships with 30-40 ft blacktop roads, water pipeline, electricity & boundary demarcation.',
      badge: 'Popular Choice',
    },
    {
      id: 'com',
      name: 'Commercial Plots',
      icon: Building,
      desc: 'High-visibility highway frontage plots ideal for shopping arcades, showrooms, hospitals, hotels & office towers on 60-80 ft corridors.',
      badge: 'High ROI',
    },
    {
      id: 'farm',
      name: 'Farmhouse Plots',
      icon: Trees,
      desc: 'Serene green eco-living plots along river breeze zones with organic soil, fruit orchards, perimeter fencing and private club access.',
      badge: 'Eco Living',
    },
    {
      id: 'inv',
      name: 'Investment Plots',
      icon: TrendingUp,
      desc: 'Strategic high-growth land corridors near upcoming ring roads, logistics parks & expressways offering 25-35% annual capital appreciation.',
      badge: 'Max Growth',
    },
    {
      id: 'cons',
      name: 'Property Consultation',
      icon: Users,
      desc: 'Comprehensive 1-on-1 legal due diligence, title clearance, Khatauni mutation (Dakhil Kharij), RERA compliance & bank home-loan assistance.',
      badge: 'Free Guidance',
    },
  ];

  // Featured Plots
  const featuredPlots = [
    {
      id: 'p1',
      title: 'Residential Plot',
      location: 'Varanasi, UP',
      corridor: 'Near Naibazar & Sarnath Corridor',
      price: '₹15,00,000',
      size: '1,000 - 1,500 Sq Ft',
      facing: 'East Facing, 30 Ft Wide Road',
      status: 'For Sale',
      img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'p2',
      title: 'Commercial Plot',
      location: 'Sarnath, Varanasi',
      corridor: 'Main Ring Road Highway Frontage',
      price: '₹35,00,000',
      size: '2,200 - 3,500 Sq Ft',
      facing: '60 Ft Highway Facing',
      status: 'For Sale',
      img: 'https://images.unsplash.com/photo-1524813686514-a57563d77d66?auto=format&fit=crop&w=700&q=80',
    },
    {
      id: 'p3',
      title: 'Farmhouse Plot',
      location: 'Bhaisodi, Varanasi',
      corridor: 'Greenbelt Riverfront Zone',
      price: '₹22,00,000',
      size: '4,500 - 6,000 Sq Ft',
      facing: 'Corner Plot with Plantation',
      status: 'For Sale',
      img: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=700&q=80',
    },
  ];

  return (
    <div style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif', color: '#2e1039', background: '#fffdfa', minHeight: '100vh', width: '100%', overflowX: 'hidden' }}>
      {/* ── Scoped CSS ── */}
      <style>{`
        * { box-sizing: border-box; }
        .kashiplot-container {
          width: 100%;
          max-width: 1540px;
          margin-left: auto;
          margin-right: auto;
          padding-left: clamp(0.85rem, 3vw, 2.5rem);
          padding-right: clamp(0.85rem, 3vw, 2.5rem);
        }
        .plot-nav-links {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .plot-mobile-btn {
          display: none;
        }
        @media (max-width: 1024px) {
          .plot-nav-links {
            display: none !important;
          }
          .plot-mobile-btn {
            display: inline-flex !important;
          }
        }
      `}</style>

      {/* ── Top Navigation Bar (Luminous White & Kashi Royal Wine/Gold Theme) ── */}
      <nav
        style={{
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: '1px solid #f1e4f3',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: '0 4px 20px rgba(58, 3, 78, 0.06)',
          padding: '0.7rem 0',
        }}
      >
        <div className="kashiplot-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          {/* Brand Logo: Official Kashi Logo + "Real Estate & Plotting" */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', minWidth: 0 }}
            onClick={() => handleNavClick('HOME')}
          >
            <img
              src="/kashi-logo.png"
              alt="Kashi Service Logo"
              style={{ height: 'clamp(32px, 4vw, 42px)', width: 'auto', objectFit: 'contain', flexShrink: 0 }}
            />
            <div style={{ borderLeft: '2px solid #f1e4f3', paddingLeft: '8px', minWidth: 0 }}>
              <div style={{ fontSize: 'clamp(0.92rem, 2vw, 1.15rem)', fontWeight: 900, color: '#3a034e', letterSpacing: '-0.02em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                Plotting Services
              </div>
              <div className="hide-on-xs" style={{ fontSize: '9px', color: '#a55908', fontWeight: 800, letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
                KASHIPLOT • VARANASI
              </div>
            </div>
          </div>

          {/* Navigation Links (Desktop >= 1024px) */}
          <div className="plot-nav-links">
            {[
              { id: 'HOME', label: 'Home', target: null },
              { id: 'PLOTS', label: 'Plots', target: 'featured-plots' },
              { id: 'SERVICES', label: 'Services', target: 'plotting-services' },
              { id: 'TEAM', label: 'Our Team', target: 'team-advisors' },
              { id: 'ABOUT', label: 'About Us', target: 'about-plotting' },
              { id: 'CONTACT', label: 'Contact', target: 'contact-plotting' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleNavClick(tab.id, tab.target)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '10px',
                    border: 'none',
                    background: isActive ? 'linear-gradient(135deg, #3a034e 0%, #831843 100%)' : 'transparent',
                    color: isActive ? '#ffffff' : '#52415c',
                    fontWeight: isActive ? 800 : 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Right Helpline, Main Home, Sign In Pill & Book Now CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button
              onClick={() => navigate('/')}
              style={{
                padding: '7px clamp(8px, 1.8vw, 12px)',
                borderRadius: '10px',
                background: '#fdf4ff',
                border: '1px solid #e9d5ff',
                color: '#3a034e',
                fontWeight: 800,
                fontSize: '12px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                whiteSpace: 'nowrap',
              }}
              title="Back to Kashi Service Main Home Page"
            >
              <Home size={14} color="#be185d" />
              <span className="hide-on-xs">Main Home</span>
            </button>

            {/* Global Universal Customer Pill */}
            <GlobalCustomerHeaderPill theme="light" />

            <a
              href="tel:+919876543210"
              className="hide-on-tablet-down"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: '#3a034e',
                fontWeight: 800,
                fontSize: '12.5px',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                padding: '0 4px',
              }}
            >
              <Phone size={14} color="#be185d" />
              <span>+91 98765 43210</span>
            </a>

            <button
              onClick={() => {
                setSelectedPlot('Residential Plot (Varanasi)');
                setBookModalOpen(true);
              }}
              className="hide-on-mobile"
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 55%, #a55908 100%)',
                color: '#ffffff',
                border: 'none',
                fontWeight: 800,
                fontSize: '12.5px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(131, 24, 67, 0.25)',
                whiteSpace: 'nowrap',
              }}
            >
              Book Visit
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Navigation Menu"
              className="plot-mobile-btn"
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

        {/* Mobile & Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="kashiplot-container"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              paddingTop: '12px',
              marginTop: '10px',
              borderTop: '1px solid #f1e4f3',
              background: '#ffffff',
            }}
          >
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/');
              }}
              style={{
                textAlign: 'left',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid #e9d5ff',
                background: '#fdf4ff',
                color: '#3a034e',
                fontWeight: 800,
                fontSize: '13.5px',
                cursor: 'pointer',
              }}
            >
              🏠 Back to Kashi Service Main Hub
            </button>
            {[
              { id: 'HOME', label: '🏡 Home', target: null },
              { id: 'PLOTS', label: '🗺️ Available Plots', target: 'featured-plots' },
              { id: 'SERVICES', label: '🛠️ Plotting Services', target: 'plotting-services' },
              { id: 'TEAM', label: '👥 Property & Legal Team', target: 'team-advisors' },
              { id: 'ABOUT', label: '🏛️ About Us', target: 'about-plotting' },
              { id: 'CONTACT', label: '📞 Contact & Visit', target: 'contact-plotting' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleNavClick(tab.id, tab.target)}
                style={{
                  textAlign: 'left',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: activeTab === tab.id ? 'linear-gradient(135deg, #3a034e 0%, #831843 100%)' : '#fdf8ff',
                  color: activeTab === tab.id ? '#ffffff' : '#3a034e',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setSelectedPlot('Residential Plot (Varanasi)');
                setBookModalOpen(true);
              }}
              style={{
                padding: '11px 16px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #3a034e 0%, #831843 55%, #a55908 100%)',
                color: '#ffffff',
                border: 'none',
                fontWeight: 800,
                fontSize: '14px',
                cursor: 'pointer',
                marginTop: '4px',
              }}
            >
              📅 Book Plot Site Visit Now
            </button>
          </div>
        )}
      </nav>

      {/* ── Hero Section (Luminous White & Kashi Royal Wine/Gold Palette) ── */}
      <section
        style={{
          padding: 'clamp(2.5rem, 5vw, 4.5rem) 0',
          background: 'linear-gradient(180deg, #fffdfa 0%, #fdf4ff 55%, #ffffff 100%)',
          borderBottom: '1px solid #f1e4f3',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div className="kashiplot-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))',
              gap: 'clamp(2rem, 4vw, 3.5rem)',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 14px',
                  borderRadius: '999px',
                  background: '#fef3c7',
                  border: '1px solid #fde68a',
                  color: '#92400e',
                  fontSize: '11px',
                  fontWeight: 800,
                  marginBottom: '1rem',
                }}
              >
                <ShieldCheck size={14} color="#a55908" />
                <span>RERA VERIFIED • IMMEDIATE REGISTRY & DAKHIL-KHARIJ</span>
              </div>
              <h1 style={{ fontSize: 'clamp(2.3rem, 4.5vw, 3.6rem)', fontWeight: 900, color: '#3a034e', lineHeight: 1.15, margin: '0 0 1rem', letterSpacing: '-0.025em' }}>
                Your Dream Plot <br />
                <span style={{ color: '#a55908' }}>Our Highest Priority</span>
              </h1>
              <p style={{ fontSize: 'clamp(1rem, 1.6vw, 1.15rem)', color: '#52415c', lineHeight: 1.6, margin: '0 0 2rem' }}>
                Buy, invest & build on clear-title gated colonies across <strong style={{ color: '#3a034e' }}>Varanasi, Sarnath & Ring Road Corridors</strong> with transparent pricing and dedicated legal support.
              </p>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => {
                    const el = document.getElementById('featured-plots');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{
                    padding: '13px 26px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #3a034e 0%, #831843 55%, #a55908 100%)',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '14px',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 8px 22px rgba(131, 24, 67, 0.25)',
                  }}
                >
                  <span>Explore Plots</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  onClick={() => setVideoModalOpen(true)}
                  style={{
                    padding: '13px 24px',
                    borderRadius: '10px',
                    background: '#ffffff',
                    color: '#3a034e',
                    fontWeight: 800,
                    fontSize: '14px',
                    border: '1.5px solid #e9d5ff',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 4px 12px rgba(58, 3, 78, 0.06)',
                  }}
                >
                  <Play size={15} fill="#be185d" color="#be185d" />
                  <span>Watch Walkthrough</span>
                </button>
              </div>
            </div>

            {/* Right Image: Luxury Villa & Plotted Greenery with Location Marker */}
            <div style={{ position: 'relative' }}>
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
                alt="Dream Plot Villa"
                style={{
                  width: '100%',
                  height: 'clamp(280px, 40vw, 440px)',
                  objectFit: 'cover',
                  borderRadius: '24px',
                  boxShadow: '0 20px 44px rgba(58, 3, 78, 0.14)',
                  border: '2px solid #f3e8ff',
                }}
              />
              {/* Kashi Location Pin Badge */}
              <div
                style={{
                  position: 'absolute',
                  top: '28%',
                  left: '42%',
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #3a034e 0%, #be185d 100%)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 20px rgba(190, 24, 93, 0.4)',
                  border: '3px solid #ffffff',
                }}
              >
                <MapPin size={22} />
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 16,
                  left: 16,
                  background: 'rgba(255, 255, 255, 0.96)',
                  padding: '10px 16px',
                  borderRadius: '14px',
                  border: '1px solid #f1e4f3',
                  boxShadow: '0 8px 20px rgba(58, 3, 78, 0.12)',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 900, color: '#3a034e' }}>VARANASI GREEN TOWNSHIPS</div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#15803d' }}>✓ 40-Ft Blacktop Roads • 100% Registry Ready</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Our Plotting Services ── */}
      <section id="plotting-services" style={{ padding: 'clamp(3rem, 5vw, 4.5rem) 0', background: '#ffffff' }}>
        <div className="kashiplot-container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span style={{ fontSize: '12px', fontWeight: 800, color: '#a55908', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              OUR PLOTTING SERVICES
            </span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.3rem)', fontWeight: 900, color: '#3a034e', margin: '6px 0 8px' }}>
              Complete Solution for Your Land & Property Needs
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1.5rem' }}>
            {servicesList.map((srv) => {
              const SrvIcon = srv.icon;
              return (
                <div
                  key={srv.id}
                  style={{
                    background: '#fffdfa',
                    borderRadius: '18px',
                    padding: '2rem 1.5rem',
                    border: '1px solid #f1e4f3',
                    boxShadow: '0 4px 16px rgba(58, 3, 78, 0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: '12px',
                    transition: 'transform 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '16px',
                      background: '#fdf4ff',
                      border: '1px solid #f0abfc',
                      color: '#be185d',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <SrvIcon size={28} />
                  </div>
                  <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 10px', borderRadius: '999px', background: '#fef3c7', color: '#92400e' }}>
                    {srv.badge}
                  </span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#3a034e', margin: 0 }}>
                    {srv.name}
                  </h3>
                  <p style={{ fontSize: '13px', color: '#52415c', lineHeight: 1.55, margin: 0 }}>
                    {srv.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Featured Plots Section ── */}
      <section id="featured-plots" style={{ padding: 'clamp(3rem, 5vw, 4.5rem) 0', background: '#fffdfa', borderTop: '1px solid #f1e4f3' }}>
        <div className="kashiplot-container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span style={{ fontSize: '12px', fontWeight: 800, color: '#be185d', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              FEATURED PLOTS
            </span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.3rem)', fontWeight: 900, color: '#3a034e', margin: '6px 0 8px' }}>
              Explore Our Top Verified Plots
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '1.75rem' }}>
            {featuredPlots.map((plot) => (
              <div
                key={plot.id}
                style={{
                  background: '#ffffff',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  border: '1px solid #f1e4f3',
                  boxShadow: '0 6px 20px rgba(58, 3, 78, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ height: '200px', position: 'relative' }}>
                    <img src={plot.img} alt={plot.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        background: '#3a034e',
                        color: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 800,
                        padding: '4px 12px',
                        borderRadius: '999px',
                      }}
                    >
                      {plot.status}
                    </span>
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 10,
                        left: 12,
                        background: 'rgba(255, 255, 255, 0.94)',
                        color: '#3a034e',
                        fontSize: '11px',
                        fontWeight: 800,
                        padding: '3px 10px',
                        borderRadius: '6px',
                      }}
                    >
                      📐 {plot.size}
                    </span>
                  </div>

                  <div style={{ padding: '1.25rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#3a034e', margin: '0 0 4px' }}>
                      {plot.title}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#6b5b76', fontSize: '12px', marginBottom: 4 }}>
                      <MapPin size={13} color="#be185d" />
                      <span>{plot.location}</span>
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#a55908', fontWeight: 700, marginBottom: 10 }}>
                      {plot.corridor} • {plot.facing}
                    </div>

                    <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#be185d' }}>
                      {plot.price}
                    </div>
                  </div>
                </div>

                <div style={{ padding: '0 1.25rem 1.25rem' }}>
                  <button
                    onClick={() => {
                      setSelectedPlot(`${plot.title} (${plot.location} - ${plot.price})`);
                      setBookModalOpen(true);
                    }}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #3a034e 0%, #831843 100%)',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 800,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <span>View Plot & Book Visit</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Dedicated Professional Property & Legal Advisory Team Section ── */}
      <section id="team-advisors" style={{ padding: 'clamp(3rem, 5vw, 4.5rem) 0', background: '#ffffff', borderTop: '1px solid #f1e4f3' }}>
        <div className="kashiplot-container">
          <div style={{ textAlign: 'center', marginBottom: '2.75rem' }}>
            <span style={{ fontSize: '12px', fontWeight: 800, color: '#a55908', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              OUR PROPERTY & LEGAL TEAM
            </span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.3rem)', fontWeight: 900, color: '#3a034e', margin: '6px 0 8px' }}>
              Meet Our Dedicated Real Estate Specialists
            </h2>
            <p style={{ fontSize: '14px', color: '#52415c', maxWidth: '640px', margin: '0 auto' }}>
              Experienced land planners, verified RERA legal experts, civil engineers, and personal advisors guiding your plot purchase safely from visit to registry.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1.5rem' }}>
            {advisoryTeam.map((member, idx) => (
              <div
                key={idx}
                style={{
                  background: '#fffdfa',
                  borderRadius: '20px',
                  padding: '1.75rem 1.4rem',
                  border: '1px solid #f1e4f3',
                  boxShadow: '0 6px 20px rgba(58, 3, 78, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '16px',
                        background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: '18px',
                        boxShadow: '0 6px 14px rgba(131, 24, 67, 0.22)',
                      }}
                    >
                      {member.initials}
                    </div>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 800,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: '#fdf4ff',
                        color: '#3a034e',
                        border: '1px solid #e9d5ff',
                      }}
                    >
                      {member.badge}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#3a034e', margin: '0 0 4px' }}>
                    {member.name}
                  </h3>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#be185d', marginBottom: '6px' }}>
                    {member.role}
                  </div>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#a55908', marginBottom: '8px' }}>
                    {member.exp}
                  </div>
                  <p style={{ fontSize: '12.5px', color: '#52415c', lineHeight: 1.5, margin: 0 }}>
                    {member.specialty}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlot(`Consultation with ${member.name} (${member.role})`);
                    setBookModalOpen(true);
                  }}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    background: '#ffffff',
                    border: '1px solid #e9d5ff',
                    color: '#3a034e',
                    fontWeight: 800,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <MessageCircle size={14} color="#be185d" />
                  <span>Consult {member.name.split(' ')[0]}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About Us Section ── */}
      <section id="about-plotting" style={{ padding: 'clamp(3rem, 5vw, 4.5rem) 0', background: '#fdf8ff', borderTop: '1px solid #f1e4f3', borderBottom: '1px solid #f1e4f3' }}>
        <div className="kashiplot-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
              gap: 'clamp(2rem, 4vw, 3.5rem)',
              alignItems: 'center',
            }}
          >
            <div>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#a55908', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                ABOUT US
              </span>
              <h2 style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.5rem)', fontWeight: 900, color: '#3a034e', margin: '6px 0 12px' }}>
                Trusted Name in Plotting Services
              </h2>
              <p style={{ fontSize: '14px', color: '#52415c', lineHeight: 1.65, margin: '0 0 1.5rem' }}>
                We deliver verified residential, commercial, and farmhouse plotting solutions with complete transparency, legal verification, and personal post-registry support. All our colonies carry clear 143 conversion documents and bank loan eligibility.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '2rem' }}>
                {[
                  'Prime Locations',
                  '100% Clear Documents',
                  'Secure Investment',
                  'Personal Site Visits',
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '13.5px', fontWeight: 700, color: '#3a034e' }}>
                    <CheckCircle2 size={18} color="#be185d" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setSelectedPlot('General Property Consultation');
                  setBookModalOpen(true);
                }}
                style={{
                  padding: '12px 24px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #3a034e 0%, #831843 100%)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '13.5px',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>Talk to Property Advisor</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Right Plotted Land Image + 1000+ Happy Customers Badge */}
            <div style={{ position: 'relative' }}>
              <img
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80"
                alt="Plotted Lands"
                style={{
                  width: '100%',
                  height: 'clamp(280px, 38vw, 380px)',
                  objectFit: 'cover',
                  borderRadius: '20px',
                  border: '2px solid #f3e8ff',
                  boxShadow: '0 16px 36px rgba(58, 3, 78, 0.14)',
                }}
              />
              {/* Floating Badge */}
              <div
                style={{
                  position: 'absolute',
                  bottom: -15,
                  right: 20,
                  background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
                  color: '#ffffff',
                  padding: '12px 22px',
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  boxShadow: '0 10px 24px rgba(131, 24, 67, 0.3)',
                }}
              >
                <Users size={24} />
                <div>
                  <div style={{ fontWeight: 900, fontSize: '1.25rem', lineHeight: 1 }}>1000+</div>
                  <div style={{ fontSize: '11px', fontWeight: 700 }}>Happy Plot Owners</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Callout & Contact Section: "Let's Find Your Perfect Plot Today!" ── */}
      <section
        id="contact-plotting"
        style={{
          background: 'linear-gradient(135deg, #fff8fb 0%, #fffbeb 100%)',
          color: '#3a034e',
          padding: '2.75rem 0',
          borderBottom: '1px solid #f1e4f3',
        }}
      >
        <div className="kashiplot-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: '#fdf4ff',
                border: '1px solid #e9d5ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '26px',
                flexShrink: 0,
              }}
            >
              🤝
            </div>
            <div>
              <h3 style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', fontWeight: 900, margin: '0 0 4px', color: '#3a034e' }}>
                Let's Find Your Perfect Plot Today!
              </h3>
              <p style={{ margin: 0, fontSize: '13.5px', color: '#52415c' }}>
                Get in touch for transparent pricing, free site-visit cab pickup, immediate registry & legal guidance.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedPlot('Express Inquiry');
              setBookModalOpen(true);
            }}
            style={{
              padding: '12px 26px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #3a034e 0%, #831843 60%, #be185d 100%)',
              color: '#ffffff',
              border: 'none',
              fontWeight: 800,
              fontSize: '13.5px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 6px 18px rgba(131, 24, 67, 0.25)',
            }}
          >
            <span>Schedule Free Site Visit</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background: '#ffffff', borderTop: '1px solid #f1e4f3', padding: '2rem 0' }}>
        <div className="kashiplot-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trees size={20} color="#be185d" />
            <span style={{ fontWeight: 900, fontSize: '14px', color: '#3a034e' }}>Kashi Plotting Services</span>
          </div>

          <div style={{ display: 'flex', gap: '16px', fontSize: '12.5px', color: '#52415c', fontWeight: 600, flexWrap: 'wrap' }}>
            <span style={{ cursor: 'pointer' }} onClick={() => handleNavClick('HOME')}>Home</span>
            <span style={{ cursor: 'pointer' }} onClick={() => handleNavClick('PLOTS', 'featured-plots')}>Plots</span>
            <span style={{ cursor: 'pointer' }} onClick={() => handleNavClick('SERVICES', 'plotting-services')}>Services</span>
            <span style={{ cursor: 'pointer' }} onClick={() => handleNavClick('TEAM', 'team-advisors')}>Team</span>
            <span style={{ cursor: 'pointer' }} onClick={() => handleNavClick('ABOUT', 'about-plotting')}>About Us</span>
            <span style={{ cursor: 'pointer' }} onClick={() => handleNavClick('CONTACT', 'contact-plotting')}>Contact</span>
          </div>

          <div style={{ fontSize: '12px', color: '#6b5b76' }}>
            © 2026 Kashi Plotting Services (KashiPlot). All Rights Reserved.
          </div>
        </div>
      </footer>

      {/* ── Booking / Inquiry Modal ── */}
      {bookModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(58, 3, 78, 0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: '#ffffff', borderRadius: '20px', width: '100%', maxWidth: '460px', padding: '1.75rem', boxShadow: '0 20px 50px rgba(58, 3, 78, 0.25)', border: '1px solid #f1e4f3' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900, color: '#3a034e' }}>
                  🏡 Book Plot / Site Visit
                </h3>
                <div style={{ fontSize: '11px', color: '#a55908', fontWeight: 700 }}>Kashi Plotting Services • Varanasi</div>
              </div>
              <button onClick={() => setBookModalOpen(false)} style={{ border: 'none', background: '#fdf4ff', color: '#3a034e', borderRadius: '8px', padding: 6, cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            {bookingSuccess ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <CheckCircle2 size={40} color="#16a34a" style={{ margin: '0 auto 10px' }} />
                <h4 style={{ margin: '0 0 6px', fontWeight: 900, fontSize: '1.2rem', color: '#3a034e' }}>Inquiry Received!</h4>
                <p style={{ fontSize: '13px', color: '#52415c', margin: 0 }}>
                  Thank you <strong>{inquiryForm.name}</strong>. Our senior property advisor will call you on {inquiryForm.phone} to arrange a free site visit cab!
                </p>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: 4 }}>
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={inquiryForm.name}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e9d5ff', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: 4 }}>
                    Phone Number (WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={inquiryForm.phone}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e9d5ff', fontSize: '13px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: 4 }}>
                    Selected Plot / Advisor
                  </label>
                  <input
                    type="text"
                    value={selectedPlot || inquiryForm.plotType}
                    onChange={(e) => setSelectedPlot(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e9d5ff', fontSize: '13px', background: '#fffdfa' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: 4 }}>
                      Preferred Visit Date
                    </label>
                    <input
                      type="date"
                      value={inquiryForm.preferredDate}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, preferredDate: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e9d5ff', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#3a034e', display: 'block', marginBottom: 4 }}>
                      Budget Range
                    </label>
                    <select
                      value={inquiryForm.budget}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, budget: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e9d5ff', fontSize: '13px' }}
                    >
                      <option>₹10 Lakh - ₹20 Lakh</option>
                      <option>₹20 Lakh - ₹35 Lakh</option>
                      <option>₹35 Lakh - ₹50 Lakh</option>
                      <option>₹50 Lakh+</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
                  <button type="button" onClick={() => setBookModalOpen(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e9d5ff', background: '#fff', color: '#3a034e', cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #3a034e 0%, #831843 100%)', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Schedule Visit</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Video Tour Modal */}
      {videoModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(58, 3, 78, 0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: '#ffffff', borderRadius: '18px', overflow: 'hidden', width: '100%', maxWidth: '640px', position: 'relative', border: '1.5px solid #e9d5ff', boxShadow: '0 24px 60px rgba(58, 3, 78, 0.25)' }}>
            <button onClick={() => setVideoModalOpen(false)} style={{ position: 'absolute', top: 12, right: 12, background: '#fdf4ff', border: '1px solid #e9d5ff', color: '#3a034e', borderRadius: '50%', padding: 6, cursor: 'pointer', zIndex: 10 }}>
              <X size={20} />
            </button>
            <div style={{ padding: '3rem 2rem', textAlign: 'center', color: '#3a034e' }}>
              <Trees size={48} color="#be185d" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ margin: '0 0 8px', fontSize: '1.35rem', fontWeight: 900, color: '#3a034e' }}>Kashi Plotting Site Walkthrough</h3>
              <p style={{ color: '#52415c', fontSize: '13px', margin: 0 }}>Virtual tour of Kashi Green Valley, Sarnath Ring Road & Bhaisodi Farmhouse Townships.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
