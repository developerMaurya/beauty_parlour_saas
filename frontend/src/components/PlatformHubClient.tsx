'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Scissors,
  Calendar,
  Compass,
  Home,
  Wrench,
  ArrowRight,
  Star,
  PlayCircle,
  ShieldCheck,
  Headphones,
  Zap,
  Tv,
  Phone,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { publicService } from '@/services/apiServices';
import { ModernModal } from '@/components/shell/ModernModal';

interface PlatformHubProps {
  servicesCount: number;
  packagesCount: number;
}

export function PlatformHubClient({ servicesCount, packagesCount }: PlatformHubProps) {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [trackInput, setTrackInput] = useState('');
  const [trackData, setTrackData] = useState<{ matches: any[]; currentServing: string | null } | null>(null);
  const [tracking, setTracking] = useState(false);

  async function handleQuickTrack(e: React.FormEvent) {
    e.preventDefault();
    if (!trackInput.trim()) return;
    setTracking(true);
    try {
      const res = await publicService.trackBooking(trackInput.trim());
      setTrackData({
        matches: res.data?.matches || [],
        currentServing: res.data?.currentServing || null,
      });
    } finally {
      setTracking(false);
    }
  }

  // Strictly the 5 core Kashi Service verticals (no Wellness & Spa)
  const serviceCards = [
    {
      id: 'BEAUTY',
      tag: 'Salon & Bridal',
      title: 'Beauty Parlour',
      subtitle: 'Bridal artistry, hair treatments, skin care & instant studio bookings.',
      href: '/golden-beauty',
      icon: Scissors,
    },
    {
      id: 'EVENTS',
      tag: 'Turnkey Events',
      title: 'Event Decoration',
      subtitle: 'Royal floral stages, bridal entries & complete wedding productions.',
      href: '/events',
      icon: Calendar,
    },
    {
      id: 'PLOTTING',
      tag: 'VDA Approved',
      title: 'Plotting & Lands',
      subtitle: 'Gated freehold residential colonies with immediate registry & EMIs.',
      href: '/plotting',
      icon: Compass,
    },
    {
      id: 'RENT',
      tag: 'Commercial Spaces',
      title: 'Rent Service',
      subtitle: 'Prime showrooms, IT offices, halls & digital sub-meter billing.',
      href: '/rent',
      icon: Home,
    },
    {
      id: 'SOFTWARE',
      tag: 'Enterprise Tech',
      title: 'Software Service',
      subtitle: 'Custom SaaS, cloud APIs, mobile apps & IT internship programs.',
      href: '/software',
      icon: Wrench,
    },
  ];

  const trustPillars = [
    {
      title: 'Trusted & Verified',
      sub: 'Transparent records',
      icon: ShieldCheck,
    },
    {
      title: '24/7 Concierge',
      sub: 'Dedicated support',
      icon: Headphones,
    },
    {
      title: 'Instant Booking',
      sub: 'Live chair tokens',
      icon: Zap,
    },
    {
      title: 'Signature Quality',
      sub: '15+ years legacy',
      icon: Star,
    },
  ];

  return (
    <div className="bg-white">
      {/* High-Key Bright White Editorial Hero with Morning Kashi Ghats Architecture */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-white">
        <img
          src="/images/hero-kashi-white.jpg"
          alt="Sunlit Kashi Ghats Heritage Architecture"
          className="hidden md:block absolute inset-0 h-full w-full object-cover object-right"
        />
        {/* Clean White Left-to-Right Seamless Editorial Mask */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 bg-gradient-to-r from-white via-white/95 md:via-white/60 to-transparent"
        />

        <div className="kashi-container relative z-10 py-10 sm:py-16 lg:py-20">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#065F46]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span>Varanasi&apos;s Premier Multi-Service House</span>
            </div>

            <h1 className="font-display mt-3.5 text-3xl font-bold leading-[1.12] tracking-[-0.02em] text-slate-900 sm:text-5xl lg:text-[52px]">
              Explore Our <span className="text-[#065F46]">Services</span>
              <br className="hidden sm:block" /> &amp; Dedicated Portals
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-[15.5px]">
              From luxury bridal salons and turnkey wedding productions to VDA-approved colonies, commercial floors &amp; enterprise software — engineered under one unified roof.
            </p>

            {/* Clean Executive Two-CTA Hierarchy */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-xl bg-[#065F46] px-6 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(6,95,70,0.45)] transition hover:bg-[#064E3B] no-underline"
              >
                <Calendar size={16} />
                <span>Book Appointment</span>
                <ArrowRight size={15} />
              </Link>

              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-5 py-3.5 text-xs sm:text-sm font-semibold text-slate-800 shadow-xs backdrop-blur-xs transition hover:border-[#065F46] hover:text-[#065F46] cursor-pointer"
              >
                <PlayCircle size={16} className="text-[#065F46]" />
                <span>Track Queue &amp; Tour</span>
              </button>
            </div>
          </div>

          {/* Mobile App Quick Action Strip (< 1024px) */}
          <div className="mobile-app-only mt-7 grid grid-cols-4 gap-2">
            {[
              { href: '/book', label: 'Book Now', icon: Calendar },
              { href: '/explore', label: 'Services', icon: Scissors },
              { href: '/live-queue', label: 'Live Track', icon: Tv },
              { href: '/contact', label: 'Contact', icon: Phone },
            ].map((tile) => {
              const TileIcon = tile.icon;
              return (
                <Link
                  key={tile.href}
                  href={tile.href}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white py-3 px-1 text-center shadow-xs no-underline active:scale-95"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[#065F46]">
                    <TileIcon size={15} />
                  </div>
                  <span className="text-[10.5px] font-semibold text-slate-800">{tile.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Subtle Editorial Badge on Lower Right Image Space */}
          <div className="pointer-events-none hidden lg:block absolute bottom-6 right-8">
            <div className="rounded-full border border-emerald-100/80 bg-white/90 px-4 py-1.5 shadow-sm backdrop-blur-sm">
              <span className="font-script text-xl text-[#064E3B]">
                Service Beyond Expectations
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural 5-Card Services Showcase */}
      <section className="bg-[#F8FAFC] py-10 sm:py-14">
        <div className="kashi-container">
          <div className="text-center max-w-xl mx-auto">
            <div className="inline-flex items-center gap-3">
              <span className="hidden sm:block h-px w-16 bg-gradient-to-r from-transparent to-emerald-500/60" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#065F46]">
                Our Ecosystem
              </span>
              <span className="hidden sm:block h-px w-16 bg-gradient-to-l from-transparent to-emerald-500/60" />
            </div>
            <h2 className="font-display mt-1.5 text-2xl font-bold text-slate-900 sm:text-4xl m-0">
              Our Services
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 m-0">
              Five specialized businesses built on reliability, craftsmanship, and transparent service.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {serviceCards.map((card) => {
              const CardIcon = card.icon;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-1 hover:border-emerald-500/60 hover:shadow-[0_18px_36px_-12px_rgba(6,78,59,0.14)] no-underline"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#065F46] transition-colors group-hover:bg-[#065F46] group-hover:text-white">
                        <CardIcon size={20} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        {card.tag}
                      </span>
                    </div>

                    <h3 className="font-sans mt-4 text-[16px] font-bold text-slate-900 m-0">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500 m-0">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold text-[#065F46]">
                    <span>Open Portal</span>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Executive Trust Bar & Emerald Partner Promo Card */}
      <section className="bg-white border-t border-slate-100 py-9 sm:py-11">
        <div className="kashi-container grid gap-5 lg:grid-cols-12 items-stretch">
          {/* Left: Clean White-Surface 4-Pillar Trust Bar */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-6 py-5 grid grid-cols-2 sm:grid-cols-4 gap-5 items-center">
            {trustPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#065F46] shadow-2xs">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 m-0">{pillar.title}</p>
                    <p className="truncate text-[10.5px] text-slate-500 m-0">{pillar.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Editorial Emerald Partner Banner */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-[#064E3B] text-white shadow-lg min-h-[132px] flex items-center">
            <img
              src="/images/promo-emerald.jpg"
              alt="Kashi Service Partner Representative"
              className="absolute inset-0 h-full w-full object-cover object-right"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#064E3B] via-[#064E3B]/92 to-transparent w-4/5"
            />
            <div className="relative z-10 max-w-[65%] p-5 sm:p-6">
              <h3 className="font-display text-lg font-bold leading-snug text-white m-0">
                Grow Your Business with Kashi Service
              </h3>
              <p className="mt-1 text-[11.5px] leading-snug text-emerald-100/90 m-0">
                Launch your dedicated SaaS portal, appointments &amp; client workflows cleanly.
              </p>
              <Link
                href="/software"
                className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-[11.5px] font-bold text-[#064E3B] shadow-xs transition hover:bg-emerald-50 no-underline"
              >
                <span>Get Started</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Queue & Platform Tour Modal */}
      <ModernModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        title="Kashi Service Live Token Tracker & Quick Tour"
        subtitle={`${servicesCount} Salon Services • ${packagesCount} Bridal Packages • 5 Signature Portals`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#064E3B] p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
                <Tv size={14} /> Instant Booking &amp; Live Queue Check
              </span>
              <Link
                href="/live-queue"
                onClick={() => setDemoModalOpen(false)}
                className="text-[11px] font-semibold text-white underline"
              >
                Open Full Queue TV →
              </Link>
            </div>
            <form onSubmit={handleQuickTrack} className="mt-3 flex gap-2">
              <input
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Enter Phone or Token (e.g. B-101)"
                className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-emerald-100/70 outline-none focus:border-white"
              />
              <button
                type="submit"
                disabled={tracking}
                className="shrink-0 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#064E3B] border-0 cursor-pointer"
              >
                {tracking ? '...' : 'Track'}
              </button>
            </form>
            {trackData && (
              <div className="mt-3 rounded-xl bg-white/10 p-2.5 text-xs">
                <p className="font-bold text-emerald-200 m-0">
                  Now Serving: {trackData.currentServing || 'Next Ready'} • {trackData.matches.length} Match(es)
                </p>
                {trackData.matches.slice(0, 3).map((m) => (
                  <div key={m.id} className="mt-1.5 flex items-center justify-between border-t border-white/15 pt-1.5 text-[11px]">
                    <span>{m.tokenDisplay || m.appointmentNumber} • {m.customer?.name}</span>
                    <span className="rounded bg-white/20 px-1.5 py-0.5 font-bold uppercase">{m.queueStatus || m.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              { title: 'Instant Salon Booking', desc: 'Chair token assignment + doorstep home visit scheduling', href: '/book' },
              { title: 'Jay Gurudev Event Suites', desc: 'Mandap decor, floral arch & turnkey combo packages', href: '/events' },
              { title: 'KashiPlot Townships', desc: 'VDA-approved residential plots with EMI calculator', href: '/plotting' },
              { title: 'RB Software & Rent', desc: 'Commercial office leasing + enterprise SaaS & web', href: '/software' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDemoModalOpen(false)}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-emerald-600 no-underline transition"
              >
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#065F46]" />
                <div>
                  <p className="text-xs font-bold text-slate-900 m-0">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 m-0">{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Sparkles size={13} className="text-[#065F46]" /> Need custom assistance?
            </span>
            <Link
              href="/contact"
              onClick={() => setDemoModalOpen(false)}
              className="rounded-lg bg-[#065F46] px-4 py-2 text-xs font-semibold text-white no-underline hover:bg-[#064E3B]"
            >
              Request Callback Desk
            </Link>
          </div>
        </div>
      </ModernModal>
    </div>
  );
}
