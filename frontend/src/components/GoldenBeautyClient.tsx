'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Search,
  Clock,
  Home,
  GraduationCap,
  Gift,
  Calendar,
  MapPin,
  Phone,
  Crown,
} from 'lucide-react';
import type { OfferItem, PackageItem, ServiceItem } from '@/types';

interface Props {
  services: ServiceItem[];
  packages: PackageItem[];
  offers: OfferItem[];
  courses: Array<{ id: string; name: string; duration: number; durationUnit?: string; fee: number; description?: string }>;
}

export function GoldenBeautyClient({ services, packages, offers, courses }: Props) {
  const [activeTab, setActiveTab] = useState<'ALL' | 'HOME'>('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchMode = activeTab === 'ALL' || Boolean(s.homeServiceAllowed);
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || s.name.toLowerCase().includes(q) || (s.description || '').toLowerCase().includes(q);
      return matchMode && matchSearch;
    });
  }, [services, activeTab, search]);

  return (
    <div style={{ background: '#fffdfa' }}>
      {/* Golden Beauty Luxury Hero (Wine + Rose-Plum + Gold Accent) */}
      <section
        style={{
          background: 'linear-gradient(135deg, #1e022d 0%, #3a034e 45%, #831843 85%, #a55908 100%)',
          color: '#ffffff',
          padding: 'clamp(2.25rem, 5vw, 4rem) clamp(1rem, 3vw, 2rem)',
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '999px',
              background: 'rgba(245, 176, 65, 0.16)',
              border: '1px solid rgba(245, 176, 65, 0.4)',
              color: '#fcd34d',
              fontSize: '11.5px',
              fontWeight: 800,
            }}
          >
            <Crown size={14} /> Golden Beauty Parlour, Bridal Studio &amp; Academy
          </span>
          <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 3rem)', fontWeight: 900, margin: '0.85rem 0 0.65rem', lineHeight: 1.15 }}>
            Luxury Bridal Couture, Hair Spa &amp; Doorstep Makeover
          </h1>
          <p style={{ maxWidth: '640px', fontSize: 'clamp(0.9rem, 1.8vw, 1.05rem)', color: 'rgba(255,255,255,0.88)', lineHeight: 1.6 }}>
            In-salon studio appointments with live token queue display or verified doorstep bridal stylists anywhere across Varanasi.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '1.5rem' }}>
            <Link
              href="/book"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 22px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #f5b041 0%, #c9820f 100%)',
                color: '#1e022d',
                fontWeight: 900,
                fontSize: '13.5px',
                textDecoration: 'none',
              }}
            >
              <Calendar size={16} /> Book Appointment Now
            </Link>
            <Link
              href="/live-queue"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 18px',
                borderRadius: '11px',
                border: '1px solid rgba(255,255,255,0.3)',
                background: 'rgba(255,255,255,0.1)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '13.5px',
                textDecoration: 'none',
              }}
            >
              Live Queue Status
            </Link>
          </div>
        </div>
      </section>

      {/* Services Menu + Filter */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: 'clamp(1.5rem, 3vw, 2.5rem) clamp(1rem, 3vw, 2rem)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '1.25rem' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#831843', textTransform: 'uppercase' }}>Signature Rate Card</span>
            <h2 style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)', fontWeight: 900, color: '#1f0728', margin: 0 }}>
              Salon &amp; Home Services
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '11px', color: '#94a3b8' }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bridal, facial, keratin..."
                style={{ padding: '8px 12px 8px 30px', borderRadius: '9px', border: '1px solid #f1e4f3', background: '#ffffff', fontSize: '12.5px' }}
              />
            </div>
            {(['ALL', 'HOME'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTab(t)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '9px',
                  border: activeTab === t ? 'none' : '1px solid #f1e4f3',
                  background: activeTab === t ? '#3a034e' : '#ffffff',
                  color: activeTab === t ? '#ffffff' : '#3a034e',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {t === 'ALL' ? 'All Services' : 'Doorstep Home'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1rem' }}>
          {filtered.map((srv) => (
            <div
              key={srv.id}
              style={{
                background: '#ffffff',
                border: '1px solid #f1e4f3',
                borderRadius: '14px',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 3px 12px rgba(58, 3, 78, 0.04)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', fontWeight: 800, color: '#831843' }}>
                  <span>{srv.category?.name || 'Beauty Studio'}</span>
                  {srv.homeServiceAllowed && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#fdf4ff', padding: '2px 8px', borderRadius: '999px' }}>
                      <Home size={11} /> Home Visit
                    </span>
                  )}
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1f0728', margin: '0.5rem 0 0.25rem' }}>{srv.name}</h3>
                <p style={{ fontSize: '12.5px', color: '#64748b', lineHeight: 1.5 }}>{srv.description || 'Luxury studio ritual by senior cosmetologists.'}</p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #fdf4ff' }}>
                <div>
                  <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#831843' }}>₹{Number(srv.discountPrice || srv.price)}</span>
                  {Number(srv.price) > Number(srv.discountPrice) && Number(srv.discountPrice) > 0 && (
                    <span style={{ marginLeft: '6px', fontSize: '11.5px', color: '#94a3b8', textDecoration: 'line-through' }}>₹{Number(srv.price)}</span>
                  )}
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>
                  <Clock size={13} /> {srv.durationMinutes} min
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Packages & Academy Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.25rem', marginTop: '2.25rem' }}>
          <div style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '16px', padding: '1.35rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', fontWeight: 900, color: '#1f0728', margin: '0 0 0.85rem' }}>
              <Sparkles size={18} color="#c9820f" /> Bridal &amp; Glam Packages
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {packages.map((pkg) => (
                <div key={pkg.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', padding: '10px', borderRadius: '10px', background: '#fffbeb' }}>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1f0728' }}>{pkg.name}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>{pkg.description}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 900, color: '#831843' }}>₹{Number(pkg.price)}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', textDecoration: 'line-through' }}>₹{Number(pkg.originalPrice)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid #f1e4f3', borderRadius: '16px', padding: '1.35rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem', fontWeight: 900, color: '#1f0728', margin: '0 0 0.85rem' }}>
              <GraduationCap size={18} color="#831843" /> Academy &amp; Seasonal Offers
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {offers.map((offer) => (
                <div key={offer.id} style={{ padding: '10px', borderRadius: '10px', background: '#fdf4ff', border: '1px solid #f1e4f3' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 800, color: '#3a034e' }}>
                    <Gift size={14} color="#c9820f" /> {offer.name}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748b' }}>{offer.description}</div>
                </div>
              ))}
              {courses.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderRadius: '10px', border: '1px solid #f1e4f3' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#1f0728' }}>{c.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{c.duration} {c.durationUnit || 'Months'} Certification</div>
                  </div>
                  <span style={{ fontWeight: 900, color: '#3a034e' }}>₹{Number(c.fee)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Info Strip */}
        <div style={{ marginTop: '2rem', padding: '1.15rem 1.35rem', borderRadius: '14px', background: '#ffffff', border: '1px solid #f1e4f3', display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', fontSize: '13px', color: '#334155' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><MapPin size={15} color="#831843" /> Naibazar Sathwa Road, Varanasi</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Phone size={15} color="#831843" /> +91 98765 43210</span>
        </div>
      </section>
    </div>
  );
}

