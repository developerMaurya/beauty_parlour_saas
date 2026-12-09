'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Building2,
  Zap,
  Code2,
  Cpu,
  Layers,
  Calculator,
  Phone,
  Users,
  Camera,
  ExternalLink,
  Globe,
  PlayCircle,
} from 'lucide-react';
import { ServiceRequestModal, type RequestTarget } from '@/components/ServiceRequestModal';
import { ModernModal } from '@/components/shell/ModernModal';
import { MediaGalleryShowcase, type MediaGalleryItem } from '@/components/MediaGalleryShowcase';
import { formatOptionalPrice, KASHI_HQ, parseSafeNumber } from '@/lib/format';
import { VERTICAL_THEMES } from '@/lib/verticalThemes';
import { verticalsService } from '@/services/apiServices';
import type { ColonyRecord, EventCatalogRecord, RentalFloorRecord, SoftwareProjectRecord } from '@/types';

const EVENT_GALLERY = [
  {
    src: '/images/events/aadiyogi_day_stage.jpg',
    title: 'Aadiyogi Theme Grand Stage',
    tag: 'Signature Setup',
  },
  {
    src: '/images/events/aadiyogi_nandi_trishul_setup.jpg',
    title: 'Nandi & Trishul Sacred Backdrop',
    tag: 'Vedic Mandap',
  },
  {
    src: '/images/events/aadiyogi_stage_dimensions.jpg',
    title: '40×24 Ft Structural Truss & Lighting',
    tag: 'Concert Spec',
  },
  {
    src: '/images/events/bridal_entry_fireworks.jpg',
    title: 'Cold Pyro & Royal Bridal Entry',
    tag: 'Special FX',
  },
  {
    src: '/images/events/flower_arch_tunnel.jpg',
    title: '15-Ft Fresh Floral Welcome Tunnel',
    tag: 'Floral Artistry',
  },
  {
    src: '/images/events/aadiyogi_safe_transport.jpg',
    title: 'Dedicated Production Transport & Crew',
    tag: 'Pan-UP Execution',
  },
];

export function EventsWebsiteClient({ catalog, eventMedia = [] }: { catalog: EventCatalogRecord[]; eventMedia?: any[] }) {
  const [target, setTarget] = useState<RequestTarget | null>(null);
  const packages = catalog.filter((i) => i.itemType === 'PACKAGE');
  const services = catalog.filter((i) => i.itemType !== 'PACKAGE');
  const mediaGalleryItems: MediaGalleryItem[] =
    eventMedia.length > 0
      ? eventMedia.map((m) => ({
          id: m.id,
          mediaType: m.mediaType || 'PHOTO',
          category: m.category || 'Stage Production',
          title: m.title,
          url: m.url,
          notes: m.notes,
        }))
      : EVENT_GALLERY.map((g, idx) => ({
          id: `evt-fallback-${idx}`,
          mediaType: 'PHOTO',
          category: g.tag,
          title: g.title,
          url: g.src,
        }));

  const eventsTheme = VERTICAL_THEMES['events'];

  return (
    <div className="min-h-screen pb-24 lg:pb-14 text-[#09090B]" style={{ background: eventsTheme.canvasBgHex }}>
      {/* Jay Gurudev Futuristic Imperial Sapphire & Gold Hero */}
      <section className="relative overflow-hidden text-white" style={{ background: eventsTheme.heroGradient }}>
        <div className="kashi-mesh-grid pointer-events-none absolute inset-0 opacity-65" />
        <div className="kashi-container relative z-10 grid gap-8 py-9 sm:py-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="kashi-glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Calendar className="h-3.5 w-3.5" /> Jay Gurudev Event &amp; Management
            </span>
            <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.85rem] lg:leading-[1.1] m-0">
              Turnkey Wedding Stages, Mandaps &amp; Concert Audio
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-200 sm:text-base">
              Inspired by classic Varanasi hospitality — bespoke Aadiyogi stages, floral bridal arch tunnels, cold pyro, trained hospitality servers &amp; JBL concert rigs.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setTarget({
                    serviceType: 'events',
                    title: 'Custom Event & Wedding Decor Quote',
                    subtitle: 'Jay Gurudev Event & Management',
                    details: 'Share your wedding date, venue & guest count to receive a custom stage, mandap & DJ decor proposal.',
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer shadow-lg hover:opacity-90 transition"
                style={{ background: eventsTheme.accentHex }}
              >
                Request Event Quote <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="tel:+917651972973"
                className="kashi-glass-dark inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold text-white no-underline hover:bg-white/20"
              >
                <Phone className="h-4 w-4" /> +91 76519 72973
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {eventsTheme.menuItems.map((m) => (
                <Link key={m.href} href={m.href} className="rounded-lg bg-white/10 px-3 py-1.5 text-[11.5px] font-bold text-white/90 hover:bg-white hover:text-[#09090B] no-underline transition">
                  {m.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#09090B] shadow-xl">
              <img
                src="/images/events/jay_gurudev_banner.jpg"
                alt="Jay Gurudev Event Decor Banner"
                className="h-64 sm:h-80 w-full object-cover opacity-95"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
                <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#09090B]">
                  Kashi Flagship Event Desk
                </span>
                <p className="mt-1.5 text-sm font-bold text-white m-0">
                  Aadiyogi Themes • Vedic Crystal Mandaps • Trained Crew &amp; Servers
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Production Guarantees */}
      <section className="border-b border-zinc-200 bg-zinc-50 py-5">
        <div className="kashi-container grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { icon: Camera, title: 'Custom Stage Design', desc: '3D-planned mandaps & arches' },
            { icon: Users, title: 'In-House Event Crew', desc: 'Trained supervisors & servers' },
            { icon: Zap, title: 'Cold Pyro & SFX', desc: 'Venue-safe bridal entries' },
            { icon: ShieldCheck, title: 'On-Time Setup Guarantee', desc: 'Ready 3 hrs before guests' },
          ].map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.title} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#09090B] text-white">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#09090B] m-0">{g.title}</p>
                  <p className="text-[11px] text-zinc-600 m-0">{g.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Real Event Production Portfolio & Kashi Service Blogs YouTube Gallery */}
      <MediaGalleryShowcase
        title="Jay Gurudev Stage Lookbook &amp; YouTube Highlights"
        subtitle="Explore Cloudflare-hosted decor photography and YouTube reels — play right here or watch on Kashi Service Blogs."
        items={mediaGalleryItems}
      />

      {/* Combo Packages & Individual Services */}
      <section className="kashi-container py-8 sm:py-10">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#09090B] sm:text-2xl">
          <Sparkles className="h-5 w-5" /> All-Inclusive Combo Packages
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="kashi-card flex flex-col justify-between overflow-hidden">
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                  <img
                    src={pkg.imageUrl || '/images/events/aadiyogi_day_stage.jpg'}
                    alt={pkg.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full border border-zinc-200 bg-white/95 px-3 py-0.5 text-[11px] font-bold text-[#09090B]">
                    {pkg.categoryName || 'Combo Package'}
                  </span>
                </div>
                <div className="p-6 pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#09090B] m-0">{pkg.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600">{pkg.description}</p>
                    </div>
                    {formatOptionalPrice(pkg.finalPrice, pkg.rate) && (
                      <div className="shrink-0 text-right">
                        <p className="mono-num text-xl font-extrabold text-[#09090B] m-0">
                          {formatOptionalPrice(pkg.finalPrice, pkg.rate)}
                        </p>
                        {parseSafeNumber(pkg.rate) > parseSafeNumber(pkg.finalPrice) && formatOptionalPrice(pkg.rate) && (
                          <p className="mono-num text-xs text-zinc-400 line-through m-0">
                            {formatOptionalPrice(pkg.rate)}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  {pkg.features && pkg.features.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2 pl-0 list-none">
                      {pkg.features.map((f) => (
                        <li key={f} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-[#09090B]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#09090B]" /> {f}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <div className="mx-6 mb-6 mt-5 flex items-center gap-2 border-t border-zinc-100 pt-3.5">
                <button
                  type="button"
                  onClick={() =>
                    setTarget({
                      serviceType: 'events',
                      title: pkg.name,
                      subtitle: pkg.categoryName || 'All-Inclusive Event Package',
                      priceLabel: formatOptionalPrice(pkg.finalPrice, pkg.rate) || 'On Consultation',
                      approxTime: `Setup Time: ${pkg.setupTime || '4–6 Hours'}`,
                      serviceMode: pkg.crewSize || '6+ Trained Event Crew Members',
                      productsUsed: 'Heavy Steel Truss, Fresh Exotic Floral, Cold Pyro SFX & JBL Concert Audio',
                      details: pkg.description,
                      imageUrl: pkg.imageUrl || '/images/events/aadiyogi_day_stage.jpg',
                      specs: pkg.features,
                    })
                  }
                  className="flex-1 rounded-xl bg-[#09090B] py-2.5 text-xs font-bold text-white border-0 cursor-pointer hover:bg-zinc-800 transition"
                >
                  Get Details &amp; Request Booking
                </button>
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-xl font-extrabold text-[#09090B] sm:text-2xl">Individual Stage &amp; Sound Services</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.id} className="kashi-card flex flex-col justify-between overflow-hidden">
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                  <img
                    src={srv.imageUrl || '/images/events/bridal_entry_fireworks.jpg'}
                    alt={srv.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#09090B]">
                    {srv.categoryName}
                  </span>
                </div>
                <div className="p-5 pb-0">
                  <h3 className="text-base font-extrabold text-[#09090B] m-0">{srv.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600">{srv.description}</p>
                </div>
              </div>
              <div className="mx-5 mb-5 mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                {formatOptionalPrice(srv.finalPrice, srv.rate) ? (
                  <span className="mono-num text-base font-extrabold text-[#09090B]">
                    {formatOptionalPrice(srv.finalPrice, srv.rate)}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-zinc-500">Custom Package Quote</span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setTarget({
                      serviceType: 'events',
                      title: srv.name,
                      subtitle: srv.categoryName,
                      priceLabel: `${formatOptionalPrice(srv.finalPrice, srv.rate) || 'Custom Quote'}`,
                      approxTime: `Setup ${srv.setupTime || '4–6 hrs'}`,
                      serviceMode: srv.crewSize || 'Dedicated Stage & Entry Crew',
                      productsUsed: 'Venue-Safe Cold Pyro, DMX Lights, Fresh Floral & Truss',
                      details: srv.description,
                      imageUrl: srv.imageUrl || '/images/events/bridal_entry_fireworks.jpg',
                      specs: srv.features,
                    })
                  }
                  className="rounded-lg bg-[#09090B] px-3 py-1.5 text-xs font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
                >
                  Get Details &amp; Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ServiceRequestModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}

export function PlottingWebsiteClient({ colonies }: { colonies: ColonyRecord[] }) {
  const [target, setTarget] = useState<RequestTarget | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'AVAILABLE' | 'BOOKED'>('ALL');
  const [emiPlotPrice, setEmiPlotPrice] = useState<number>(1250000);
  const [downPercent, setDownPercent] = useState<number>(25);
  const [emiMonths, setEmiMonths] = useState<number>(24);

  const downAmount = Math.round((emiPlotPrice * downPercent) / 100);
  const balancePrincipal = Math.max(0, emiPlotPrice - downAmount);
  const monthlyEmi = useMemo(
    () => Math.round(balancePrincipal / Math.max(1, emiMonths)),
    [balancePrincipal, emiMonths],
  );

  const plotTheme = VERTICAL_THEMES['plotting'];

  return (
    <div className="min-h-screen pb-24 lg:pb-14 text-[#09090B]" style={{ background: plotTheme.canvasBgHex }}>
      {/* Futuristic Emerald Architectural Real Estate Hero */}
      <section className="relative overflow-hidden text-white" style={{ background: plotTheme.heroGradient }}>
        <img
          src="/images/verticals/plotting-colony.jpg"
          alt="KashiPlot Township Colony"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div className="kashi-mesh-grid pointer-events-none absolute inset-0 opacity-55" />
        <div className="kashi-container relative z-10 grid gap-8 py-9 sm:py-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="kashi-glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <MapPin className="h-3.5 w-3.5" /> KashiPlot Approved Freehold Colonies
            </span>
            <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] m-0">
              Verified Residential &amp; Commercial Plots
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-emerald-50/85 sm:text-base">
              Wide 30–40 Ft pitch blacktop roads, immediate Registry &amp; Dakhil-Kharij mutation clarity, gated perimeter security, and interest-free monthly EMI options.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  setTarget({
                    serviceType: 'plotting',
                    title: 'Free Plot Site Visit & Registry Consultation',
                    subtitle: 'KashiPlot Townships • Varanasi',
                    details: `Schedule a complimentary site cab visit from our Head Office (${KASHI_HQ.shortAddress}) across RERA-verified colonies.`,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer shadow-lg hover:opacity-90"
                style={{ background: plotTheme.accentHex }}
              >
                Schedule Site Visit <ArrowRight className="h-4 w-4" />
              </button>
              <div className="inline-flex rounded-xl kashi-glass-dark p-1">
                {(['ALL', 'AVAILABLE', 'BOOKED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold border-0 cursor-pointer transition ${
                      statusFilter === st ? 'bg-white text-[#09090B]' : 'bg-transparent text-white/80'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {plotTheme.menuItems.map((m) => (
                <Link key={m.href} href={m.href} className="rounded-lg bg-white/10 px-3 py-1.5 text-[11.5px] font-bold text-white/90 hover:bg-white hover:text-[#09090B] no-underline transition">
                  {m.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Interactive Built-In Plot EMI Calculator */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative overflow-hidden rounded-2xl border border-white/20 shadow-xl aspect-[21/9]">
              <img
                src="/images/verticals/plotting-colony.jpg"
                alt="Approved Freehold Residential & Commercial Township"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-white">
                <span className="text-xs font-extrabold">30–40 Ft Blacktop Colony Roads</span>
                <span className="rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold">Registry Ready</span>
              </div>
            </div>
            <div className="rounded-3xl border border-white/15 bg-white/95 p-5 sm:p-6 text-[#09090B] shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#09090B] m-0">
                  <Calculator className="h-4 w-4" /> Instant Plot EMI Estimator
                </h2>
                <span className="text-[11px] font-bold text-zinc-500">0% Easy Terms</span>
              </div>
              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <label className="mb-1 flex justify-between font-bold text-[#09090B]">
                    <span>Plot Valuation (₹)</span>
                    <span className="mono-num">₹{emiPlotPrice.toLocaleString('en-IN')}</span>
                  </label>
                  <input
                    type="range"
                    min={500000}
                    max={5000000}
                    step={50000}
                    value={emiPlotPrice}
                    onChange={(e) => setEmiPlotPrice(Number(e.target.value))}
                    className="w-full accent-[#09090B]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-bold text-[#09090B]">Down Payment</label>
                    <select
                      value={downPercent}
                      onChange={(e) => setDownPercent(Number(e.target.value))}
                      className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-[#09090B]"
                    >
                      <option value={20}>20% Booking</option>
                      <option value={25}>25% Standard</option>
                      <option value={40}>40% Fast Track</option>
                      <option value={50}>50% Half Down</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-[#09090B]">Tenure</label>
                    <select
                      value={emiMonths}
                      onChange={(e) => setEmiMonths(Number(e.target.value))}
                      className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-[#09090B]"
                    >
                      <option value={12}>12 Months</option>
                      <option value={18}>18 Months</option>
                      <option value={24}>24 Months</option>
                      <option value={36}>36 Months</option>
                    </select>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#09090B] p-4 text-white">
                  <div>
                    <span className="block text-[10.5px] text-zinc-300">Estimated Monthly EMI</span>
                    <span className="mono-num text-xl font-extrabold">₹{monthlyEmi.toLocaleString('en-IN')}/mo</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10.5px] text-zinc-300">Down Payment</span>
                    <span className="mono-num text-sm font-bold">₹{downAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        <div className="space-y-7">
          {colonies.map((colony) => {
            const visiblePlots = (colony.plots || []).filter(
              (p) => statusFilter === 'ALL' || p.status === statusFilter,
            );
            return (
              <div key={colony.id} className="kashi-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#09090B] px-3 py-0.5 text-xs font-bold text-white">
                        <ShieldCheck className="h-3.5 w-3.5" /> {colony.approvedBy || 'Approved Township'}
                      </span>
                      {colony.reraRegistration && (
                        <span className="text-xs font-semibold text-zinc-600">{colony.reraRegistration}</span>
                      )}
                    </div>
                    <h2 className="mt-2 text-xl font-extrabold text-[#09090B] sm:text-2xl">{colony.name}</h2>
                    <p className="mt-1 text-sm text-zinc-600">{colony.location}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2">
                      <p className="text-[11px] font-semibold text-zinc-600">Available</p>
                      <p className="mono-num text-base font-extrabold text-[#09090B]">{colony.availablePlots}</p>
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2">
                      <p className="text-[11px] font-semibold text-zinc-600">Booked</p>
                      <p className="mono-num text-base font-extrabold text-[#09090B]">{colony.bookedPlots}</p>
                    </div>
                    {formatOptionalPrice(colony.pricePerSqYd) && (
                      <div className="rounded-xl bg-[#09090B] px-3.5 py-2 text-white">
                        <p className="text-[11px] font-semibold text-zinc-300">Rate/Sq.Yd</p>
                        <p className="mono-num text-base font-extrabold text-white">{formatOptionalPrice(colony.pricePerSqYd)}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {visiblePlots.map((plot) => {
                    const extraPlot = plot as any;
                    let plotMeta: { videoUrl?: string; mapUrl?: string; registryStatus?: string } = {};
                    if (typeof extraPlot.familyZone === 'string' && extraPlot.familyZone.trim().startsWith('{')) {
                      try {
                        plotMeta = JSON.parse(extraPlot.familyZone);
                      } catch {
                        plotMeta = {};
                      }
                    }
                    const dimsText =
                      plot.dimensions ||
                      (extraPlot.frontFt && extraPlot.depthFt ? `${extraPlot.frontFt} × ${extraPlot.depthFt} Ft` : 'Standard Plot');
                    const galleryUrls: string[] =
                      Array.isArray(extraPlot.images) && extraPlot.images.length > 0
                        ? extraPlot.images
                        : ['/images/verticals/plotting-colony.jpg', '/images/verticals/construction-site.jpg'];
                    const sqYdEst = Math.round(Number(plot.sizeSqFt || 0) / 9);

                    return (
                      <div key={plot.id} className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 transition hover:border-[#09090B]">
                        <div>
                          <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-200">
                            <img
                              src={galleryUrls[0]}
                              alt={`Plot #${plot.number} — ${colony.name}`}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                              <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-[#09090B]">
                                {dimsText} • {plot.sizeSqFt} Sq.Ft
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  plot.status === 'AVAILABLE'
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-zinc-900/90 text-white'
                                }`}
                              >
                                {plot.status}
                              </span>
                            </div>
                            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white">
                              <span className="text-sm font-extrabold">Plot #{plot.number}</span>
                              {plotMeta.videoUrl && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/90 px-2 py-0.5 text-[10px] font-bold">
                                  <PlayCircle className="h-3 w-3" /> Video Tour
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="p-4 space-y-1.5">
                            <p className="text-xs font-semibold text-zinc-700 m-0">
                              Area: <strong className="text-[#09090B]">{plot.sizeSqFt} Sq.Ft</strong> ({sqYdEst} Sq.Yd / {plot.biswa} Biswa)
                            </p>
                            <p className="text-xs text-zinc-600 m-0">
                              Facing: <strong>{plot.facing}</strong> • Road: <strong>{plot.roadWidth}</strong>
                            </p>
                            {extraPlot.landmark && (
                              <p className="text-[11px] text-zinc-600 m-0">
                                <MapPin className="inline h-3 w-3 mr-0.5" /> {extraPlot.landmark}
                              </p>
                            )}
                            <p className="text-[11px] font-semibold text-emerald-700 m-0">
                              {plotMeta.registryStatus || 'Registry & Dakhil-Kharij Clear'} • Token: ₹{parseSafeNumber(extraPlot.tokenAmount || 51000).toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 bg-white">
                          {formatOptionalPrice(plot.price) ? (
                            <span className="mono-num text-base font-extrabold text-[#09090B]">
                              {formatOptionalPrice(plot.price)}
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-zinc-500">Registry Desk Quote</span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setTarget({
                                serviceType: 'plotting',
                                title: `Plot #${plot.number} — ${colony.name}`,
                                subtitle: `${colony.location} • ${plot.status}`,
                                priceLabel: `${formatOptionalPrice(plot.price) || 'On Site Inspection'} (${plot.sizeSqFt} Sq.Ft)`,
                                details: `${plotMeta.registryStatus || 'Immediate Freehold Registry & Flexible EMI Options'}.${extraPlot.landmark ? ` Nearby: ${extraPlot.landmark}.` : ''}`,
                                metaChips: [
                                  { label: 'Dimensions', value: dimsText },
                                  { label: 'Plot Area', value: `${plot.sizeSqFt} Sq.Ft (${sqYdEst} Sq.Yd)` },
                                  { label: 'Facing', value: plot.facing || 'East' },
                                  { label: 'Road Width', value: plot.roadWidth || '30 Ft' },
                                  { label: 'Biswa', value: String(plot.biswa || 1) },
                                  { label: 'Token Booking', value: `₹${parseSafeNumber(extraPlot.tokenAmount || 51000).toLocaleString('en-IN')}` },
                                ],
                                gallery: galleryUrls,
                                videoUrl: plotMeta.videoUrl || 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
                                externalLink: plotMeta.mapUrl || 'https://www.google.com/maps/search/?api=1&query=Ring+Road+Sarnath+Varanasi',
                                externalLinkLabel: 'Open Colony Location Map',
                                specs: plot.amenities || ['Freehold Registry', 'Wide Road', 'Electricity Line'],
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                          >
                            Photos, Video &amp; Details <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ServiceRequestModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}

export function RentWebsiteClient({
  floors,
  rentConfig,
}: {
  floors: RentalFloorRecord[];
  rentConfig?: { defaultRatePerUnit?: number; defaultFixedCharge?: number; houseOwners?: any[] };
}) {
  const [target, setTarget] = useState<RequestTarget | null>(null);
  const [applyHall, setApplyHall] = useState<{ floorName: string; hall: any } | null>(null);
  const [applyForm, setApplyForm] = useState({ name: '', phone: '', email: '', moveInDate: '', businessPurpose: '' });
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [applyLoading, setApplyLoading] = useState(false);
  const [floorFilter, setFloorFilter] = useState<string>('ALL');
  const [availFilter, setAvailFilter] = useState<'ALL' | 'AVAILABLE' | 'OCCUPIED'>('ALL');

  const unitRate = Number(rentConfig?.defaultRatePerUnit ?? 10);
  const allHalls = floors.flatMap((f) => f.halls || []);
  const availableUnitCount = allHalls.filter((h) => h.status === 'AVAILABLE_FOR_LEASE').length;
  const occupiedUnitCount = allHalls.length - availableUnitCount;

  async function handleOnlineApplySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!applyHall) return;
    setApplyLoading(true);
    try {
      const res = await verticalsService.applyOnlineRent({
        hallId: applyHall.hall.id,
        floorName: applyHall.floorName,
        officeName: applyHall.hall.title,
        name: applyForm.name.trim(),
        phone: applyForm.phone.trim(),
        email: applyForm.email.trim(),
        moveInDate: applyForm.moveInDate,
        businessPurpose: applyForm.businessPurpose.trim(),
      });
      setApplySuccess(res?.data?.inquiryNumber || 'SUBMITTED');
      setApplyForm({ name: '', phone: '', email: '', moveInDate: '', businessPurpose: '' });
    } finally {
      setApplyLoading(false);
    }
  }

  const rentTheme = VERTICAL_THEMES['rent'];

  return (
    <div className="min-h-screen pb-24 lg:pb-14 text-[#09090B]" style={{ background: rentTheme.canvasBgHex }}>
      {/* Futuristic Cyber Slate & Smart Bijli Hero */}
      <section className="relative overflow-hidden text-white" style={{ background: rentTheme.heroGradient }}>
        <img
          src="/images/verticals/commercial-rent.jpg"
          alt="Kashi Commercial Showrooms & IT Suites"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div className="kashi-mesh-grid pointer-events-none absolute inset-0 opacity-55" />
        <div className="kashi-container relative z-10 grid gap-8 py-9 sm:py-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="kashi-glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Building2 className="h-3.5 w-3.5" /> Commercial Floors, Showrooms &amp; IT Suites
            </span>
            <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] m-0">
              Prime Business Floors &amp; Sub-Metered Leasing
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-cyan-50/85 sm:text-base">
              Glass-facade highway showrooms, fiber-ready IT office suites, transparent monthly rent contracts, and exact digital bijli meter reading records.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  setTarget({
                    serviceType: 'rent',
                    title: 'Commercial Floor & Showroom Inspection',
                    subtitle: `Kashi Commercial Spaces • ${KASHI_HQ.shortAddress}`,
                    details: 'Book a guided walkthrough of available ground-floor showrooms & IT suites.',
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer shadow-lg hover:opacity-90"
                style={{ background: rentTheme.accentHex }}
              >
                Book Property Inspection <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {rentTheme.menuItems.map((m) => (
                <Link key={m.href} href={m.href} className="rounded-lg bg-white/10 px-3 py-1.5 text-[11.5px] font-bold text-white/90 hover:bg-white hover:text-[#09090B] no-underline transition">
                  {m.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-white/20 shadow-2xl aspect-[16/10]">
              <img
                src="/images/verticals/commercial-rent.jpg"
                alt="Highway Commercial Showrooms & Smart Office Floors"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-xs font-extrabold">Showroom &amp; IT Floors</span>
                <span className="rounded-full bg-cyan-500/90 px-2.5 py-0.5 text-[10px] font-bold">Digital Bijli Logs</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-zinc-50 py-5">
        <div className="kashi-container grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Digital Bijli Meter', sub: `₹${unitRate}/Unit live billing rate` },
              { label: '24x7 DG Power Backup', sub: 'Uninterrupted IT uptime' },
              { label: 'Direct Lease Agreement', sub: 'Apply online • Zero brokerage' },
              { label: 'Landmark & Parking', sub: 'Highway access + 2W/4W bays' },
            ].map((feat) => (
            <div key={feat.label} className="rounded-xl border border-zinc-200 bg-white p-3.5">
              <p className="text-xs font-bold text-[#09090B] m-0">{feat.label}</p>
              <p className="mt-0.5 text-[11px] text-zinc-600 m-0">{feat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        {/* Floor & Availability Filter Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-[#09090B] mr-1">Filter by Floor:</span>
            <button
              type="button"
              onClick={() => setFloorFilter('ALL')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold border-0 cursor-pointer ${
                floorFilter === 'ALL' ? 'bg-[#09090B] text-white' : 'bg-zinc-100 text-zinc-700'
              }`}
            >
              All Floors ({floors.length})
            </button>
            {floors.map((fl) => (
              <button
                key={fl.id}
                type="button"
                onClick={() => setFloorFilter(fl.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold border-0 cursor-pointer ${
                  floorFilter === fl.id ? 'bg-[#09090B] text-white' : 'bg-zinc-100 text-zinc-700'
                }`}
              >
                {fl.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL' as const, label: `All Units (${allHalls.length})` },
              { id: 'AVAILABLE' as const, label: `Available Only (${availableUnitCount})` },
              { id: 'OCCUPIED' as const, label: `Occupied (${occupiedUnitCount})` },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setAvailFilter(st.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                  availFilter === st.id
                    ? 'border-[#09090B] bg-[#09090B] text-white'
                    : 'border-zinc-200 bg-white text-zinc-700'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-7">
          {floors
            .filter((f) => floorFilter === 'ALL' || f.id === floorFilter)
            .map((floor) => {
              const filteredHalls = (floor.halls || []).filter((h) => {
                if (availFilter === 'ALL') return true;
                if (availFilter === 'AVAILABLE') return h.status === 'AVAILABLE_FOR_LEASE';
                return h.status !== 'AVAILABLE_FOR_LEASE';
              });
              return (
                <div key={floor.id} className="kashi-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                        Floor Code: {floor.code}
                      </span>
                      <h2 className="text-xl font-extrabold text-[#09090B] sm:text-2xl m-0 mt-0.5">{floor.name}</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-extrabold text-emerald-800">
                        {(floor.halls || []).filter((h) => h.status === 'AVAILABLE_FOR_LEASE').length} Vacant / Available
                      </span>
                      <span className="rounded-xl bg-[#09090B] px-4 py-2 text-xs font-bold text-white">
                        Floorplate: {Number(floor.totalAreaSqFt || 0).toLocaleString('en-IN')} Sq.Ft
                      </span>
                    </div>
                  </div>

                  {filteredHalls.length === 0 ? (
                    <div className="mt-4 rounded-xl bg-zinc-50 p-4 text-xs font-semibold text-zinc-500">
                      No suites match the &ldquo;{availFilter}&rdquo; filter on {floor.name}.
                    </div>
                  ) : (
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      {filteredHalls.map((hall) => {
                        const extraHall = hall as any;
                        const isAvail = hall.status === 'AVAILABLE_FOR_LEASE';
                        const hasDims = Number(extraHall.lengthFt) > 0 && Number(extraHall.widthFt) > 0;
                        return (
                          <div key={hall.id} className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="rounded-lg bg-white border border-zinc-200 px-2.5 py-1 text-[11px] font-extrabold text-[#09090B]">
                                  {extraHall.floorName || floor.name}
                                </span>
                                <span
                                  className={`rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                                    isAvail
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                                  }`}
                                >
                                  {isAvail ? 'AVAILABLE NOW' : hall.status.replace(/_/g, ' ')}
                                </span>
                              </div>

                              <h3 className="mt-2.5 text-base font-extrabold text-[#09090B]">{hall.title}</h3>

                              <div className="mt-2 grid grid-cols-3 gap-2 rounded-xl border border-zinc-200 bg-white p-2.5 text-center">
                                <div>
                                  <span className="block text-[10px] font-bold text-zinc-500 uppercase">Dimensions</span>
                                  <strong className="mono-num text-xs text-[#09090B]">
                                    {hasDims ? `${extraHall.lengthFt} × ${extraHall.widthFt} Ft` : 'Custom Layout'}
                                  </strong>
                                </div>
                                <div>
                                  <span className="block text-[10px] font-bold text-zinc-500 uppercase">Carpet Area</span>
                                  <strong className="mono-num text-xs text-[#09090B]">
                                    {Number(hall.totalCarpetSqFt || 0).toLocaleString('en-IN')} Sq.Ft
                                  </strong>
                                </div>
                                <div>
                                  <span className="block text-[10px] font-bold text-zinc-500 uppercase">Height</span>
                                  <strong className="mono-num text-xs text-[#09090B]">{extraHall.heightFt || 12} Ft Clear</strong>
                                </div>
                              </div>

                              <p className="mt-2.5 text-xs text-zinc-600">{hall.locationSpecs || 'Main Commercial Road'}</p>
                              {extraHall.landmark && (
                                <p className="mt-0.5 text-[11px] font-semibold text-zinc-600">
                                  Landmark: {extraHall.landmark}
                                </p>
                              )}
                              {extraHall.contactPerson && (
                                <p className="mt-0.5 text-[11px] font-semibold text-[#09090B]">
                                  Owner / Desk: {extraHall.contactPerson} {extraHall.contactPhone ? `(${extraHall.contactPhone})` : ''}
                                </p>
                              )}
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {(hall.amenities || []).map((am) => (
                                  <span key={am} className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-[#09090B]">
                                    <CheckCircle2 className="h-3 w-3 text-[#09090B]" /> {am}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-3">
                              <div>
                                {formatOptionalPrice(hall.monthlyRent) ? (
                                  <p className="mono-num text-base font-extrabold text-[#09090B] m-0">{formatOptionalPrice(hall.monthlyRent)}/mo</p>
                                ) : (
                                  <p className="text-xs font-semibold text-zinc-500 m-0">Rent on Inquiry</p>
                                )}
                                {formatOptionalPrice(hall.securityDeposit) && (
                                  <p className="flex items-center gap-1 text-[11px] text-zinc-600 m-0 mt-0.5">
                                    <Zap className="h-3 w-3 text-[#09090B]" /> Deposit: {formatOptionalPrice(hall.securityDeposit)}
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setApplySuccess(null);
                                    setApplyHall({ floorName: extraHall.floorName || floor.name, hall });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                                >
                                  {isAvail ? 'Rent This Office Online' : 'Join Floor Waitlist'} <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </section>

      <ModernModal
        open={Boolean(applyHall)}
        onClose={() => setApplyHall(null)}
        title={`Online Office Rent Application`}
        subtitle={applyHall ? `${applyHall.hall.title} • ${applyHall.floorName}${formatOptionalPrice(applyHall.hall.monthlyRent) ? ` • ${formatOptionalPrice(applyHall.hall.monthlyRent)}/mo` : ''} (Bijli ₹${parseSafeNumber(unitRate)}/unit)` : ''}
        maxWidth="max-w-md"
      >
        {applySuccess ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 space-y-2">
            <div className="font-extrabold flex items-center gap-1.5"><CheckCircle2 size={15} /> Application Submitted ({applySuccess})!</div>
            <p className="m-0">Admin will review your request and activate your Floor Lease &amp; Bijli Meter account shortly.</p>
            <button type="button" onClick={() => setApplyHall(null)} className="rounded-lg bg-[#09090B] border-0 px-4 py-1.5 text-xs font-bold text-white cursor-pointer">Done</button>
          </div>
        ) : (
          <form onSubmit={handleOnlineApplySubmit} className="space-y-3">
            <input required placeholder="Your Full Name / Company Name *" value={applyForm.name} onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Mobile Number *" value={applyForm.phone} onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input type="email" placeholder="Email (Optional)" value={applyForm.email} onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <input type="date" placeholder="Preferred Move-In Date" value={applyForm.moveInDate} onChange={(e) => setApplyForm({ ...applyForm, moveInDate: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
            <textarea rows={2} placeholder="Business type & office requirement..." value={applyForm.businessPurpose} onChange={(e) => setApplyForm({ ...applyForm, businessPurpose: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
            <button type="submit" disabled={applyLoading} className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              {applyLoading ? 'Submitting...' : 'Submit Online Rent Application'}
            </button>
          </form>
        )}
      </ModernModal>

      <ServiceRequestModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}

function normalizeExternalUrl(raw?: string, domainFallback?: string): string | undefined {
  const val = String(raw || domainFallback || '').trim();
  if (!val) return undefined;
  if (/^https?:\/\//i.test(val) || val.startsWith('/')) return val;
  return `https://${val}`;
}

function buildProjectRequestTarget(proj: SoftwareProjectRecord): RequestTarget {
  const liveUrl = normalizeExternalUrl(proj.redirectUrl, proj.domainName);
  const metaChips: Array<{ label: string; value: string }> = [];
  if (proj.domainName) metaChips.push({ label: 'Live Domain', value: proj.domainName });
  if (proj.licenseType) metaChips.push({ label: 'License Model', value: proj.licenseType });
  if (proj.hostingProvider) metaChips.push({ label: 'UI / Cloud Stack', value: proj.hostingProvider });
  if (Number(proj.amcFee || 0) > 0) {
    metaChips.push({ label: 'Annual AMC / Cloud', value: formatOptionalPrice(proj.amcFee) || `₹${proj.amcFee}` });
  }
  return {
    serviceType: 'software',
    title: proj.name,
    subtitle: `${proj.categoryName || 'Enterprise SaaS'}${proj.clientIndustry ? ` • ${proj.clientIndustry}` : ''}`,
    priceLabel: formatOptionalPrice(proj.price) || 'Custom Estimate',
    approxTime: proj.licenseType || 'Live Ready-to-Deploy SaaS',
    serviceMode: (proj.status || 'LIVE_PRODUCTION').replace(/_/g, ' '),
    productsUsed: (proj.services || []).join(', ') || proj.hostingProvider || 'Next.js, NestJS & PostgreSQL',
    details: proj.description,
    metaChips: metaChips.length ? metaChips : undefined,
    imageUrl: proj.imageUrl || '/images/verticals/software-studio.jpg',
    externalLink: liveUrl,
    externalLinkLabel: proj.domainName ? `Open Live Website (${proj.domainName})` : 'Open Live Project Website',
    specs: proj.features?.length ? proj.features : proj.services,
  };
}

export function SoftwareWebsiteClient({
  projects,
  services,
}: {
  projects: SoftwareProjectRecord[];
  services: Array<{ id: string; name: string; priceRange: string; description: string; imageUrl?: string; features?: string[]; approxTime?: string; techStack?: string }>;
}) {
  const [target, setTarget] = useState<RequestTarget | null>(null);

  const swTheme = VERTICAL_THEMES['software'];

  return (
    <div className="min-h-screen pb-24 lg:pb-14 text-[#09090B]" style={{ background: swTheme.canvasBgHex }}>
      {/* Futuristic Neon Cyber Indigo Hero */}
      <section className="relative overflow-hidden text-white" style={{ background: swTheme.heroGradient }}>
        <img
          src="/images/verticals/software-studio.jpg"
          alt="RB Software & Computer Academy Engineering Lab"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div className="kashi-mesh-grid pointer-events-none absolute inset-0 opacity-65" />
        <div className="kashi-container relative z-10 grid gap-8 py-9 sm:py-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="kashi-glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-300">
              <Code2 className="h-3.5 w-3.5" /> RB Software &amp; Computer Academy
            </span>
            <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] m-0">
              Enterprise SaaS, Web Platforms &amp; Mobile Apps
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-indigo-100/85 sm:text-base">
              Custom Next.js TypeScript web platforms, scalable NestJS + PostgreSQL cloud APIs, Android/iOS mobile engineering, and certified B.Tech/BCA coding cohorts.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  setTarget({
                    serviceType: 'software',
                    title: 'Custom Software / Mobile App Consultation',
                    subtitle: 'RB Software Solutions',
                    details: 'Tell us about your business workflow, app idea, or SaaS requirement for a detailed architecture & cost proposal.',
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer shadow-lg hover:opacity-90"
                style={{ background: swTheme.accentHex }}
              >
                Request Software Quote <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {swTheme.menuItems.map((m) => (
                <Link key={m.href} href={m.href} className="rounded-lg bg-white/10 px-3 py-1.5 text-[11.5px] font-bold text-white/90 hover:bg-white hover:text-[#09090B] no-underline transition">
                  {m.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-white/20 shadow-2xl aspect-[16/10]">
              <img
                src="/images/verticals/software-studio.jpg"
                alt="Modern Full-Stack Software Studio & Training Hub"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-xs font-extrabold">Cloud Engineering &amp; Coding Lab</span>
                <span className="rounded-full bg-indigo-500/90 px-2.5 py-0.5 text-[10px] font-bold">SaaS + Academy</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Delivery Pipeline */}
      <section className="border-b border-zinc-200 bg-zinc-50 py-5">
        <div className="kashi-container grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { step: '01', label: 'Architecture & UI Design', sub: 'Figma + Technical blueprint' },
            { step: '02', label: 'Full-Stack Engineering', sub: 'Next.js, NestJS & PostgreSQL' },
            { step: '03', label: 'Mobile & Cloud Scale', sub: 'Android, iOS & API Caching' },
            { step: '04', label: 'Launch & SLA Support', sub: 'Zero-downtime deployment' },
          ].map((s) => (
            <div key={s.step} className="rounded-xl border border-zinc-200 bg-white p-3.5">
              <span className="mono-num text-[10.5px] font-extrabold text-zinc-400">STEP {s.step}</span>
              <p className="mt-0.5 text-xs font-bold text-[#09090B] m-0">{s.label}</p>
              <p className="mt-0.5 text-[11px] text-zinc-600 m-0">{s.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        {/* LIVE SOFTWARE PROJECTS FIRST — Parlour SaaS, Billing Software & Custom Builds */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#09090B] sm:text-2xl m-0">
              <Layers className="h-5 w-5" /> Live Software Projects &amp; SaaS Builds ({projects.length})
            </h2>
            <p className="mt-1 text-xs text-zinc-600 m-0">
              Click any project card to view full architecture details, visit its live domain URL, or book/inquire immediately.
            </p>
          </div>
          <Link
            href="/software/projects"
            className="inline-flex items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-[#09090B] no-underline hover:bg-zinc-100"
          >
            All Projects Catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {projects.map((proj) => {
            const liveUrl = normalizeExternalUrl(proj.redirectUrl, proj.domainName);
            const domainLabel =
              proj.domainName || (liveUrl ? liveUrl.replace(/^https?:\/\//i, '').replace(/\/.*$/, '') : '');
            return (
              <div key={proj.id} className="kashi-card flex flex-col justify-between overflow-hidden hover:border-indigo-400 transition">
                <div>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setTarget(buildProjectRequestTarget(proj))}
                    onKeyDown={(e) => e.key === 'Enter' && setTarget(buildProjectRequestTarget(proj))}
                    className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100 cursor-pointer group"
                  >
                    <img
                      src={proj.imageUrl || '/images/verticals/software-studio.jpg'}
                      alt={proj.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                      <span className="rounded-full border border-zinc-200 bg-white/95 px-3 py-0.5 text-[11px] font-bold text-[#09090B]">
                        {proj.categoryName || 'Enterprise SaaS'}
                      </span>
                      <span className="rounded-full bg-[#09090B]/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {(proj.status || 'LIVE_PRODUCTION').replace(/_/g, ' ')}
                      </span>
                    </div>
                    {domainLabel && (
                      <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-lg bg-[#09090B]/85 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-xs">
                        <Globe className="h-3 w-3 text-sky-400" /> {domainLabel}
                      </div>
                    )}
                  </div>
                  <div className="p-5 sm:p-6 pb-0">
                    <button
                      type="button"
                      onClick={() => setTarget(buildProjectRequestTarget(proj))}
                      className="border-0 bg-transparent p-0 text-left cursor-pointer"
                    >
                      <h3 className="text-lg font-extrabold text-[#09090B] hover:text-indigo-700 m-0">{proj.name}</h3>
                    </button>
                    {proj.hostingProvider && (
                      <p className="mt-1 text-[11px] font-semibold text-indigo-700 m-0">{proj.hostingProvider}</p>
                    )}
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{proj.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(proj.services || []).map((tag) => (
                        <span key={tag} className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-[#09090B]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mx-5 sm:mx-6 mb-5 sm:mb-6 mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3">
                  <div>
                    <span className="mono-num block text-sm font-extrabold text-[#09090B]">
                      {formatOptionalPrice(proj.price) ? `Starts ${formatOptionalPrice(proj.price)}` : 'Custom Plan'}
                    </span>
                    {Number(proj.amcFee || 0) > 0 && (
                      <span className="text-[10.5px] text-zinc-500">AMC: {formatOptionalPrice(proj.amcFee)}/yr</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {liveUrl && (
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-600 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 no-underline hover:bg-indigo-600 hover:text-white transition"
                      >
                        Go to Live Site <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setTarget(buildProjectRequestTarget(proj))}
                      className="rounded-lg bg-[#09090B] border-0 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                    >
                      Details &amp; Book / Inquire
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <h2 className="mt-10 flex items-center gap-2 text-lg font-extrabold text-[#09090B] sm:text-2xl">
          <Cpu className="h-5 w-5" /> Engineering Capabilities &amp; Custom Build Services
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.id} className="kashi-card flex flex-col justify-between overflow-hidden">
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                  <img
                    src={srv.imageUrl || '/images/verticals/software-studio.jpg'}
                    alt={srv.name}
                    className="h-full w-full object-cover"
                  />
                  {srv.approxTime && (
                    <span className="absolute top-2.5 right-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-[#09090B]">
                      {srv.approxTime}
                    </span>
                  )}
                </div>
                <div className="p-5 pb-0">
                  <p className="mono-num text-xs font-bold text-zinc-500 m-0">{srv.priceRange}</p>
                  <h3 className="mt-1.5 text-base font-extrabold text-[#09090B]">{srv.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{srv.description}</p>
                  {srv.features && srv.features.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {srv.features.slice(0, 3).map((ft) => (
                        <span key={ft} className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-semibold text-[#09090B]">
                          ✓ {ft}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="p-5 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setTarget({
                      serviceType: 'software',
                      title: srv.name,
                      priceLabel: srv.priceRange,
                      approxTime: srv.approxTime || '2–6 Weeks End-to-End',
                      serviceMode: 'Dedicated RB Engineering Team + Cloud SLA',
                      productsUsed: srv.techStack || 'Next.js 15, NestJS, Prisma, PostgreSQL & Cloud CDN',
                      details: srv.description,
                      imageUrl: srv.imageUrl || '/images/verticals/software-studio.jpg',
                      specs: srv.features?.length ? srv.features : ['Figma UI/UX Blueprint', 'Full Source & Cloud Deployment', '90-Day SLA Support'],
                    })
                  }
                  className="w-full rounded-xl border border-[#09090B] bg-white py-2 px-3 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-[#09090B] hover:text-white transition"
                >
                  Get Details &amp; Request Quote
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ServiceRequestModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}
