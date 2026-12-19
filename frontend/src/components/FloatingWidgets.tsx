'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Bot, X, Send, RotateCcw, Sparkles, Phone, ExternalLink } from 'lucide-react';
import { publicService } from '@/services/apiServices';

const ASSISTANT_TOPICS = [
  {
    num: '1',
    title: 'Golden Beauty Parlour & Salon',
    badge: 'Open Now',
    route: '/golden-beauty',
    summary:
      'Bridal HD & Airbrush Makeup, Keratin Hair Spa, 24K Gold Facials & Certified Academy at Nai Bazzar, Sarnath, Varanasi.',
  },
  {
    num: '2',
    title: 'Jay Gurudev Event & Management',
    badge: 'Wedding Special',
    route: '/events',
    summary:
      'Aadiyogi Theme Stage, 15-Ft Flower Arch Tunnel, Dry Ice Fog & Cold Pyro Entry. Call/WhatsApp: +91 76519 72973.',
  },
  {
    num: '3',
    title: 'Real Estate Plotting (KashiPlot)',
    badge: 'RERA Verified',
    route: '/plotting',
    summary:
      'Residential townships, 40-ft blacktop roads, immediate registry & flexible EMI plans across Varanasi.',
  },
  {
    num: '4',
    title: 'Office & Commercial Rent',
    badge: 'Sub-Meter Ready',
    route: '/rent',
    summary:
      'Showrooms, commercial office suites, house rentals & digital sub-meter electricity billing.',
  },
  {
    num: '5',
    title: 'RB Software & Computer Institute',
    badge: 'Next.js • NestJS',
    route: '/software',
    summary:
      'Custom multi-tenant SaaS apps, cloud backends & 6-month industrial training / computer courses.',
  },
  {
    num: '6',
    title: 'Electronics, Electrical & Solar',
    badge: 'PM Subsidy Solar',
    route: '/electronics',
    summary:
      'Split ACs, Inverters, Batteries, Appliance Repair Job Cards & 3kW–10kW Rooftop Solar Kits.',
  },
  {
    num: '7',
    title: 'Building Construction Consultancy',
    badge: 'BOQ & Site Visit',
    route: '/construction',
    summary:
      '2D/3D Vastu floor plans, cement/steel rate comparison, BOQ calculator & site supervision.',
  },
  {
    num: '8',
    title: 'Photography, Drone & 4K Video',
    badge: 'Wedding Cinema',
    route: '/videography',
    summary:
      'Candid wedding photography, drone films, multi-function schedules & Canvera albums.',
  },
  {
    num: '9',
    title: 'Car Booking & Baraat Fleet',
    badge: 'Royal Fleet',
    route: '/car-booking',
    summary:
      'Dulha luxury cars, coordinated Baraat SUVs & commercial pickup carriers with conflict checking.',
  },
];

export function FloatingWidgets() {
  const pathname = usePathname();
  const router = useRouter();
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<(typeof ASSISTANT_TOPICS)[0] | null>(null);
  const [quickInquiryMode, setQuickInquiryMode] = useState(false);
  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqSent, setInqSent] = useState(false);
  const [waDigits, setWaDigits] = useState('917651972973');

  useEffect(() => {
    publicService
      .getWebsite()
      .then((res: any) => {
        const extra = res?.data?.website?.extra || res?.data?.config?.extra || {};
        const raw = String(extra.whatsappPhone || extra.contactPhone || '7651972973').replace(/\D/g, '');
        if (raw.length >= 10) setWaDigits(raw.length === 10 ? `91${raw}` : raw);
      })
      .catch(() => undefined);
  }, []);

  const isInternalWorkspace =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/student') ||
    pathname?.startsWith('/superadmin');

  if (isInternalWorkspace) return null;

  async function submitQuickInquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!inqName.trim() || !inqPhone.trim()) return;
    await publicService
      .createInquiry({
        customerName: inqName.trim(),
        customerPhone: inqPhone.trim(),
        serviceType: 'general',
        serviceName: selectedTopic?.title || 'Kashi Service Assistant Callback',
        notes: 'Submitted via Floating Kashi Assistant',
      })
      .catch(() => undefined);
    setInqSent(true);
    setInqName('');
    setInqPhone('');
    setTimeout(() => {
      setInqSent(false);
      setQuickInquiryMode(false);
    }, 2600);
  }

  return (
    <>
      {/* Bottom-Right Floating Kashi Assistant */}
      <div className="floating-chat-btn" style={{ position: 'fixed', right: 'clamp(14px, 2vw, 22px)', zIndex: 900 }}>
        {!chatOpen ? (
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label="Open Kashi Service Assistant"
            title="Kashi Service Assistant"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '46px',
              height: '46px',
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: '#09090B',
              color: '#ffffff',
              cursor: 'pointer',
              boxShadow: '0 8px 22px rgba(38, 0, 68, 0.32)',
            }}
          >
            <Bot size={20} color="#18181B" />
          </button>
        ) : (
          <div
            style={{
              width: 'min(92vw, 360px)',
              background: '#ffffff',
              border: '1px solid #E5E7EB',
              borderRadius: '18px',
              boxShadow: '0 22px 50px rgba(30, 2, 45, 0.25)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                background: '#09090B',
                padding: '12px 14px',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bot size={18} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800 }}>Kashi Service Assistant</div>
                  <div style={{ fontSize: '10px', opacity: 0.9 }}>How can I help you today?</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopic(null);
                    setQuickInquiryMode(false);
                  }}
                  title="Reset Menu"
                  style={{ background: 'rgba(255,255,255,0.16)', border: 'none', borderRadius: '8px', padding: '5px', color: '#fff', cursor: 'pointer' }}
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  title="Close"
                  style={{ background: 'rgba(255,255,255,0.16)', border: 'none', borderRadius: '8px', padding: '5px', color: '#fff', cursor: 'pointer' }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div style={{ padding: '14px', maxHeight: '360px', overflowY: 'auto', background: '#F8FAFC' }}>
              {quickInquiryMode ? (
                <form onSubmit={submitQuickInquiry} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <p style={{ margin: 0, fontSize: '12.5px', fontWeight: 800, color: '#09090B' }}>
                    Request Instant Callback
                  </p>
                  {inqSent ? (
                    <div style={{ padding: '10px', borderRadius: '10px', background: '#F4F4F5', color: '#09090B', fontSize: '12px', fontWeight: 700 }}>
                      Callback saved! Our Kashi team will reach out shortly.
                    </div>
                  ) : (
                    <>
                      <input
                        required
                        placeholder="Your Name"
                        value={inqName}
                        onChange={(e) => setInqName(e.target.value)}
                        style={{ padding: '9px 11px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}
                      />
                      <input
                        required
                        placeholder="Mobile / WhatsApp Number"
                        value={inqPhone}
                        onChange={(e) => setInqPhone(e.target.value)}
                        style={{ padding: '9px 11px', borderRadius: '9px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}
                      />
                      <button
                        type="submit"
                        style={{
                          padding: '9px',
                          borderRadius: '9px',
                          border: 'none',
                          background: 'linear-gradient(135deg, #09090B, #831843)',
                          color: '#fff',
                          fontWeight: 800,
                          fontSize: '12.5px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                        }}
                      >
                        <Send size={13} /> Submit Request
                      </button>
                    </>
                  )}
                </form>
              ) : selectedTopic ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#831843', textTransform: 'uppercase' }}>
                    {selectedTopic.badge}
                  </span>
                  <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 800, color: '#1F2937' }}>
                    {selectedTopic.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.5, color: '#475569' }}>
                    {selectedTopic.summary}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '4px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setChatOpen(false);
                        router.push(selectedTopic.route);
                      }}
                      style={{
                        padding: '8px',
                        borderRadius: '9px',
                        border: 'none',
                        background: '#09090B',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                      }}
                    >
                      Visit Page <ExternalLink size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickInquiryMode(true)}
                      style={{
                        padding: '8px',
                        borderRadius: '9px',
                        border: '1px solid #E5E7EB',
                        background: '#fdf4ff',
                        color: '#09090B',
                        fontWeight: 700,
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                      }}
                    >
                      <Phone size={12} /> Callback
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Sparkles size={13} color="#18181B" /> Choose a business vertical:
                  </div>
                  {ASSISTANT_TOPICS.map((item) => (
                    <button
                      key={item.num}
                      type="button"
                      onClick={() => setSelectedTopic(item)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: '9px 11px',
                        borderRadius: '10px',
                        border: '1px solid #E5E7EB',
                        background: '#ffffff',
                        color: '#1F2937',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span>
                        <strong style={{ color: '#831843', marginRight: '6px' }}>{item.num}.</strong>
                        {item.title}
                      </span>
                      <span style={{ fontSize: '10px', color: '#18181B', fontWeight: 800 }}>→</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom-Right: Authentic Floating WhatsApp Button (Dynamic from Admin DB Settings) */}
      <a
        href={`https://wa.me/${waDigits}?text=${encodeURIComponent('Hello Kashi Service, I would like to inquire about your services.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat with Kashi Service on WhatsApp"
        className="floating-wa-btn"
        style={{
          position: 'fixed',
          right: 'clamp(12px, 1.8vw, 20px)',
          zIndex: 900,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '46px',
          height: '46px',
          borderRadius: '999px',
          background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
          color: '#ffffff',
          textDecoration: 'none',
          boxShadow: '0 8px 22px rgba(18, 140, 126, 0.36)',
        }}
      >
        <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M16 3C8.82 3 3 8.82 3 16c0 2.31.61 4.56 1.77 6.55L3 29l6.63-1.74A12.93 12.93 0 0016 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.06 0-4.08-.56-5.84-1.61l-.42-.25-3.93 1.03 1.05-3.83-.27-.44A10.58 10.58 0 015.38 16C5.38 10.14 10.14 5.38 16 5.38c5.86 0 10.62 4.76 10.62 10.62 0 5.86-4.76 10.62-10.62 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.15 3.09 1.31 3.3.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z"
            fill="#FFFFFF"
          />
        </svg>
      </a>
    </>
  );
}

