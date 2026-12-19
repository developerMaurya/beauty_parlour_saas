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
  Building,
  MapPin,
  Camera,
  Car,
  HardHat,
  Mail,
  UserCheck,
} from 'lucide-react';
import { publicService } from '@/services/apiServices';
import { KASHI_HQ } from '@/lib/format';
import { CLOUDFLARE_VERTICAL_IMAGES, getVerticalTheme } from '@/lib/verticalThemes';
import { ModernModal } from '@/components/shell/ModernModal';
import type { OtherCompanyRecord } from '@/types';

interface PlatformHubProps {
  servicesCount: number;
  packagesCount: number;
  otherCompanies?: OtherCompanyRecord[];
}

export function PlatformHubClient({
  servicesCount,
  packagesCount,
  otherCompanies = [],
}: PlatformHubProps) {
  const [serviceTab, setServiceTab] = useState<'default' | 'other'>('default');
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

  // All 9 core Kashi Service dedicated websites with unique Cloudflare CDN cover photos
  const serviceCards = [
    {
      id: 'BEAUTY',
      tag: 'Salon & Bridal',
      title: 'Beauty Parlour',
      subtitle: 'Bridal artistry, hair couture, skin studio & instant slot booking.',
      href: '/golden-beauty',
      icon: Scissors,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.BEAUTY,
    },
    {
      id: 'EVENTS',
      tag: 'Jay Gurudev',
      title: 'Event Decoration',
      subtitle: 'Aadiyogi stages, royal mandaps, cold pyro & wedding productions.',
      href: '/events',
      icon: Calendar,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.EVENTS,
    },
    {
      id: 'PLOTTING',
      tag: 'VDA Approved',
      title: 'Plotting & Lands',
      subtitle: 'Freehold gated colonies, EMI calculator & instant plot holds.',
      href: '/plotting',
      icon: Compass,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.PLOTTING,
    },
    {
      id: 'RENT',
      tag: 'Commercial Leasing',
      title: 'Rent Service',
      subtitle: 'Highway showrooms, IT offices, halls & sub-meter transparency.',
      href: '/rent',
      icon: Home,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.RENT,
    },
    {
      id: 'SOFTWARE',
      tag: 'RB Software',
      title: 'Software Service',
      subtitle: 'Enterprise SaaS, web portals, mobile apps & engineering.',
      href: '/software',
      icon: Wrench,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.SOFTWARE,
    },
    {
      id: 'ELECTRONICS',
      tag: 'AC • Solar • POS',
      title: 'Electronics & Solar',
      subtitle: 'Appliances, inverters, repairs & PM Surya Ghar solar.',
      href: '/electronics',
      icon: Zap,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.ELECTRONICS,
    },
    {
      id: 'CONSTRUCTION',
      tag: 'Vastu & BOQ',
      title: 'Building Construction',
      subtitle: '2D/3D house plans, material rates & site inspections.',
      href: '/construction',
      icon: HardHat,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.CONSTRUCTION,
    },
    {
      id: 'VIDEOGRAPHY',
      tag: '4K Cinema',
      title: 'Photo & Videography',
      subtitle: 'Candid shaadi shoots, drone cinema & Canvera albums.',
      href: '/videography',
      icon: Camera,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.VIDEOGRAPHY,
    },
    {
      id: 'CAR_BOOKING',
      tag: 'Royal Fleet',
      title: 'Car & Fleet Booking',
      subtitle: 'Dulha luxury cars, Baraat SUV convoys & pickup carriers.',
      href: '/car-booking',
      icon: Car,
      imageUrl: CLOUDFLARE_VERTICAL_IMAGES.CAR_BOOKING,
    },
  ];

  const trustPillars = [
    {
      title: 'Verified Service',
      sub: 'Transparent billing',
      icon: ShieldCheck,
    },
    {
      title: '24/7 Support',
      sub: 'Dedicated desk',
      icon: Headphones,
    },
    {
      title: 'Live Tokens',
      sub: 'Instant chair queue',
      icon: Zap,
    },
    {
      title: '15+ Yrs Trust',
      sub: 'Signature quality',
      icon: Star,
    },
  ];

  return (
    <div className="bg-[#F8F5F0] text-[#09090B]">
      {/* Futuristic Obsidian & Champagne Gold Luxury Hero */}
      <section
        className="relative overflow-hidden border-b border-zinc-800 text-white"
        style={{ background: 'linear-gradient(135deg, #09090B 0%, #151310 54%, #241C11 100%)' }}
      >
        <div className="kashi-mesh-grid pointer-events-none absolute inset-0 opacity-60" />
        <img
          src="/images/hero-kashi-ghats.jpg"
          alt="Kashi Ghats Heritage Architecture"
          className="hidden md:block absolute inset-0 h-full w-full object-cover object-right opacity-35 mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/92 md:via-[#09090B]/70 to-transparent"
        />

        <div className="kashi-container relative z-10 py-10 sm:py-16 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="kashi-glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span>Kashi Service Group • Nai Bazzar, Sarnath, Varanasi</span>
              </div>

              <h1 className="font-display mt-4 text-3xl font-bold leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl lg:text-[54px] m-0">
                Nine Luxury Divisions.{' '}
                <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-200 bg-clip-text text-transparent">
                  One Trusted Ecosystem.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-[15.5px] m-0">
                Click any business division below to launch its independent brand theme, scoped navigation menu, live pricing, and instant online booking or consultation desk.
              </p>

              {/* High-Contrast Luxury CTA Bar */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-xs sm:text-sm font-extrabold text-[#09090B] shadow-[0_12px_28px_-8px_rgba(245,158,11,0.45)] transition hover:bg-amber-300 no-underline"
                >
                  <Calendar size={16} />
                  <span>Book Any Service</span>
                  <ArrowRight size={15} />
                </Link>

                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="kashi-glass-dark inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/20 cursor-pointer"
                >
                  <PlayCircle size={16} />
                  <span>Live Token &amp; Quick Track</span>
                </button>
              </div>
            </div>

            {/* Futuristic Glassmorphic Live Platform Metrics Panel */}
            <div className="hidden lg:grid lg:col-span-5 grid-cols-2 gap-3">
              {[
                { label: 'Independent Websites', val: '9 Divisions', sub: 'Custom Brand Themes & Menus' },
                { label: 'Salon Treatments', val: `${servicesCount}+ Active`, sub: `${packagesCount}+ Bridal Combos` },
                { label: 'Head Office Desk', val: 'Nai Bazzar', sub: 'Sarnath, Varanasi • 221007' },
                { label: 'Direct Booking Desk', val: '7651972973', sub: 'Customer, Student & Admin' },
              ].map((stat) => (
                <div key={stat.label} className="kashi-glass-dark rounded-2xl p-4 text-white">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">{stat.label}</div>
                  <div className="font-display mt-1 text-xl font-bold text-white">{stat.val}</div>
                  <div className="mt-0.5 text-[11px] text-zinc-300">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Business Websites Grid with "Default Services" + "Other Company" Tabs */}
      <section className="bg-[#F3EFE7] py-10 sm:py-14">
        <div className="kashi-container">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-3">
              <span className="hidden sm:block h-px w-16 bg-zinc-400" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-600">
                Our Ecosystem
              </span>
              <span className="hidden sm:block h-px w-16 bg-zinc-400" />
            </div>
            <h2 className="font-display mt-1.5 text-2xl font-bold text-[#09090B] sm:text-4xl m-0">
              Our Services
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 m-0">
              Click any card below to launch its dedicated business website, pricing, and live inquiry desk.
            </p>

            {/* Interactive Tab Switcher: Default Services vs Other Company */}
            <div className="mt-5 inline-flex rounded-xl border border-[#E6E0D5] bg-white p-1 shadow-2xs">
              <button
                type="button"
                onClick={() => setServiceTab('default')}
                className={`rounded-lg px-4 py-2 text-xs font-bold border-0 cursor-pointer transition ${
                  serviceTab === 'default'
                    ? 'bg-[#09090B] text-white'
                    : 'bg-transparent text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                Default Services ({serviceCards.length + otherCompanies.filter((c) => c.showInDefaultServices !== false).length})
              </button>
              <button
                type="button"
                onClick={() => setServiceTab('other')}
                className={`rounded-lg px-4 py-2 text-xs font-bold border-0 cursor-pointer transition ${
                  serviceTab === 'other'
                    ? 'bg-[#09090B] text-white'
                    : 'bg-transparent text-zinc-600 hover:text-[#09090B]'
                }`}
              >
                Other Company ({otherCompanies.length})
              </button>
            </div>
          </div>

          {serviceTab === 'default' ? (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {serviceCards.map((card) => {
                const CardIcon = card.icon;
                const vTheme = getVerticalTheme(card.href);
                return (
                  <Link
                    key={card.id}
                    href={card.href}
                    className="group relative overflow-hidden flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-white shadow-[0_8px_24px_-10px_rgba(15,12,8,0.1)] transition duration-200 hover:-translate-y-1 hover:border-[#09090B] hover:shadow-[0_20px_40px_-14px_rgba(0,0,0,0.2)] no-underline"
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-900">
                        <img
                          src={card.imageUrl}
                          alt={card.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                        <span
                          className="absolute inset-x-0 top-0 h-1 transition-opacity opacity-90 group-hover:opacity-100"
                          style={{ background: `linear-gradient(90deg, ${vTheme.accentHex}, ${vTheme.accentSecondaryHex})` }}
                        />
                        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                          <div
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md backdrop-blur-sm"
                            style={{ background: vTheme.accentHex }}
                          >
                            <CardIcon size={17} />
                          </div>
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm"
                            style={{ background: vTheme.canvasBgHex, color: vTheme.badgeTextHex }}
                          >
                            {card.tag}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 pb-2">
                        <h3 className="font-sans text-[16px] font-bold text-[#09090B] m-0">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 m-0">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="mx-5 mt-3 mb-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-bold" style={{ color: vTheme.accentHex }}>
                      <span>Launch Brand Website</span>
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}

              {/* Future Admin-Added Companies Marked for Default Services Appear Dynamically Here */}
              {otherCompanies
                .filter((c) => c.showInDefaultServices !== false)
                .map((comp) => (
                  <Link
                    key={comp.id}
                    href={`/company/${comp.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-white p-5 shadow-[0_6px_20px_-8px_rgba(15,12,8,0.08)] transition duration-200 hover:-translate-y-1 hover:border-[#09090B] hover:shadow-[0_18px_36px_-12px_rgba(0,0,0,0.16)] no-underline"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        {comp.photos?.[0] ? (
                          <img src={comp.photos[0]} alt={comp.companyName} className="h-11 w-11 rounded-xl object-cover border border-zinc-200" />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-[#09090B] group-hover:bg-[#09090B] group-hover:text-white transition-colors">
                            <Building size={20} />
                          </div>
                        )}
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 truncate max-w-[110px]">
                          {comp.category}
                        </span>
                      </div>

                      <h3 className="font-sans mt-4 text-[16px] font-bold text-[#09090B] m-0">
                        {comp.companyName}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 m-0 line-clamp-3">
                        {comp.description || `${comp.category} in ${comp.permanentLocation || comp.state || 'Varanasi'}`}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-3.5 text-xs font-bold text-[#09090B]">
                      <span>Visit Website</span>
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                ))}
            </div>
          ) : (
            <div className="mt-8">
              {otherCompanies.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
                  <Building size={28} className="mx-auto text-zinc-400 mb-2" />
                  <p className="text-sm font-bold text-[#09090B] m-0">No Partner Companies Published Yet</p>
                  <p className="mt-1 text-xs text-zinc-600 m-0">
                    Admin can add new partner companies with photos, WhatsApp, and services under Admin → Other Companies.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {otherCompanies.map((comp) => (
                    <Link
                      key={comp.id}
                      href={`/company/${comp.slug}`}
                      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6E0D5] bg-white shadow-xs transition hover:-translate-y-1 hover:border-[#09090B] no-underline"
                    >
                      {comp.photos?.[0] && (
                        <img src={comp.photos[0]} alt={comp.companyName} className="h-40 w-full object-cover" />
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="rounded-full bg-[#F3EFE7] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#09090B]">
                            {comp.category}
                          </span>
                          <h3 className="mt-2.5 text-base font-extrabold text-[#09090B] m-0">{comp.companyName}</h3>
                          <p className="mt-1 text-xs text-zinc-600 line-clamp-2 m-0">{comp.description}</p>
                          <p className="mt-2 text-[11px] text-zinc-500 flex items-center gap-1 m-0">
                            <MapPin size={11} /> {comp.roadAndVillage || comp.address}, {comp.state}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-bold text-[#09090B]">
                          <span>Open Details &amp; Photos</span>
                          <ArrowRight size={14} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Crisp Monochrome Trust Strip + Black & White Partner Banner */}
      <section className="bg-[#F8F5F0] border-t border-[#E6E0D5] py-9 sm:py-11">
        <div className="kashi-container grid gap-5 lg:grid-cols-12 items-stretch">
          {/* Left: Non-Truncating 4-Pillar Trust Bar */}
          <div className="lg:col-span-7 rounded-2xl border border-[#E6E0D5] bg-white px-5 py-5 shadow-2xs grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
            {trustPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-[#09090B]">
                    <Icon size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight text-[#09090B] m-0">{pillar.title}</p>
                    <p className="mt-0.5 text-[10.5px] leading-tight text-zinc-600 m-0">{pillar.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Crisp Black & White Studio Promo Card */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-2xl bg-[#09090B] text-white shadow-lg min-h-[132px] flex items-center">
            <img
              src="/images/promo-emerald.jpg"
              alt="Kashi Service Business Representative"
              className="absolute inset-0 h-full w-full object-cover object-right grayscale contrast-110"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/92 to-transparent w-4/5"
            />
            <div className="relative z-10 max-w-[65%] p-5 sm:p-6">
              <h3 className="font-display text-lg font-bold leading-snug text-white m-0">
                Grow Your Business with Kashi Service
              </h3>
              <p className="mt-1 text-[11.5px] leading-snug text-zinc-300 m-0">
                Launch your dedicated SaaS website, bookings &amp; client workflows.
              </p>
              <Link
                href="/software"
                className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-[11.5px] font-bold text-[#09090B] shadow-xs transition hover:bg-zinc-200 no-underline"
              >
                <span>Open RB Software</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Kashi Service, Founding Legacy & Founder Desk */}
      <section className="bg-white border-t border-[#E6E0D5] py-10 sm:py-12">
        <div className="kashi-container grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E0D5] bg-[#FAF8F5] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#09090B]">
              <Sparkles size={12} /> About Kashi Service • {KASHI_HQ.legacyLabel}
            </span>
            <h2 className="font-display text-2xl font-bold text-[#09090B] sm:text-3xl m-0">
              Trusted in Varanasi Since {KASHI_HQ.foundedYear} Under Founder {KASHI_HQ.founderName}
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-zinc-600 m-0">
              Founded in <strong>{KASHI_HQ.foundedYear}</strong> by <strong>{KASHI_HQ.founderName}</strong> ({KASHI_HQ.founderRole}), Kashi Service operates from its single official Head Office at {KASHI_HQ.fullAddress}. Across 9 specialized divisions — from bridal beauty artistry &amp; stage events to VDA plotting, electronics &amp; software engineering — every plan carries clear deliverables, verified materials, and transparent billing.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-5 py-2.5 text-xs font-bold text-white no-underline hover:bg-zinc-800 transition"
              >
                <span>Read Our Story</span>
                <ArrowRight size={13} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-5 py-2.5 text-xs font-bold text-[#09090B] no-underline hover:border-[#09090B] transition"
              >
                <span>Contact &amp; Callback Desk</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#09090B]">
                <UserCheck size={15} /> Founder &amp; Managing Director
              </div>
              <p className="text-sm font-black text-[#09090B] m-0">{KASHI_HQ.founderName}</p>
              <p className="text-[11.5px] text-zinc-600 m-0">
                Serving since <strong>{KASHI_HQ.foundedYear}</strong> (15+ Years Legacy in Sarnath, Varanasi)
              </p>
              <a
                href={`mailto:${KASHI_HQ.email}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#09090B] no-underline hover:underline pt-0.5"
              >
                <Mail size={13} /> {KASHI_HQ.email}
              </a>
            </div>
            <div className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#09090B]">
                <MapPin size={15} /> Single Head Office (Only Branch)
              </div>
              <p className="text-xs text-zinc-600 m-0">{KASHI_HQ.fullAddress}</p>
              <a
                href={KASHI_HQ.telHref}
                className="inline-flex items-center gap-1.5 text-xs font-black text-[#09090B] no-underline pt-0.5"
              >
                <Phone size={13} /> {KASHI_HQ.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Queue & Platform Tour Modal */}
      <ModernModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        title="Kashi Service Live Token Tracker & Quick Tour"
        subtitle={`${servicesCount} Salon Services • ${packagesCount} Bridal Packages • 5 Dedicated Websites`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#09090B] p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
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
                className="w-full rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-400 outline-none focus:border-white"
              />
              <button
                type="submit"
                disabled={tracking}
                className="shrink-0 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090B] border-0 cursor-pointer"
              >
                {tracking ? '...' : 'Track'}
              </button>
            </form>
            {trackData && (
              <div className="mt-3 rounded-xl bg-white/10 p-2.5 text-xs">
                <p className="font-bold text-white m-0">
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
              { title: 'Golden Beauty Website', desc: 'Bridal suites, chair token queue & doorstep home visits', href: '/golden-beauty' },
              { title: 'Jay Gurudev Event Website', desc: 'Aadiyogi stages, royal mandaps & concert audio rigs', href: '/events' },
              { title: 'KashiPlot Realty Website', desc: 'VDA-approved freehold colonies with EMI calculator', href: '/plotting' },
              { title: 'Commercial Rent & Software', desc: 'Showrooms, IT floors & custom RB SaaS engineering', href: '/rent' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDemoModalOpen(false)}
                className="flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3 hover:border-[#09090B] no-underline transition"
              >
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#09090B]" />
                <div>
                  <p className="text-xs font-bold text-[#09090B] m-0">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-600 m-0">{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-zinc-200 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600">
              <Sparkles size={13} className="text-[#09090B]" /> Need custom assistance?
            </span>
            <Link
              href="/contact"
              onClick={() => setDemoModalOpen(false)}
              className="rounded-lg bg-[#09090B] px-4 py-2 text-xs font-semibold text-white no-underline hover:bg-zinc-800"
            >
              Request Callback Desk
            </Link>
          </div>
        </div>
      </ModernModal>
    </div>
  );
}
