'use client';

import React, { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { ServiceRequestModal, type RequestTarget } from '@/components/ServiceRequestModal';
import { ModernModal } from '@/components/shell/ModernModal';
import { verticalsService } from '@/services/apiServices';
import type { ColonyRecord, EventCatalogRecord, RentalFloorRecord } from '@/types';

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
  const livePhotos = eventMedia.filter((m) => m.mediaType === 'PHOTO');
  const galleryToShow = livePhotos.length > 0 ? livePhotos.map((m) => ({ src: m.url, title: m.title, tag: m.category })) : EVENT_GALLERY;

  return (
    <div className="min-h-screen bg-[#F8F5F0] pb-24 lg:pb-14 text-[#09090B]">
      {/* Jay Gurudev Dedicated Flagship Website Hero */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="kashi-container grid gap-8 py-8 sm:py-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
              <Calendar className="h-3.5 w-3.5" /> Jay Gurudev Event &amp; Management
            </span>
            <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl lg:text-[2.85rem] lg:leading-[1.1]">
              Turnkey Wedding Stages, Mandaps &amp; Concert Audio
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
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
                className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer hover:bg-zinc-800 transition"
              >
                Request Event Quote <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="tel:+917651972973"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-xs sm:text-sm font-bold text-[#09090B] no-underline hover:border-[#09090B]"
              >
                <Phone className="h-4 w-4" /> +91 76519 72973
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-[#09090B] shadow-xl">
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

      {/* Real Event Production Portfolio Gallery */}
      <section className="kashi-container pt-9 pb-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Live Portfolio</span>
            <h2 className="font-display text-2xl font-bold text-[#09090B] sm:text-3xl m-0">
              Recent Jay Gurudev Productions
            </h2>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {galleryToShow.map((photo) => (
            <div
              key={photo.src}
              className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition hover:border-[#09090B]"
            >
              <div className="relative h-48 overflow-hidden bg-zinc-100">
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#09090B]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  {photo.tag}
                </span>
              </div>
              <div className="flex items-center justify-between p-4">
                <p className="text-xs font-bold text-[#09090B] m-0">{photo.title}</p>
                <button
                  type="button"
                  onClick={() =>
                    setTarget({
                      serviceType: 'events',
                      title: photo.title,
                      subtitle: `Portfolio Inquiry • ${photo.tag}`,
                      details: `Request availability, venue sizing, and package pricing for "${photo.title}".`,
                    })
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-[#09090B] hover:text-white transition"
                >
                  Enquire
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Combo Packages & Individual Services */}
      <section className="kashi-container py-8 sm:py-10">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#09090B] sm:text-2xl">
          <Sparkles className="h-5 w-5" /> All-Inclusive Combo Packages
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="kashi-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-0.5 text-[11px] font-bold text-[#09090B]">
                      {pkg.categoryName || 'Combo Package'}
                    </span>
                    <h3 className="mt-2 text-lg font-extrabold text-[#09090B]">{pkg.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600">{pkg.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="mono-num text-xl font-extrabold text-[#09090B]">₹{Number(pkg.finalPrice).toLocaleString('en-IN')}</p>
                    {Number(pkg.rate) > Number(pkg.finalPrice) && (
                      <p className="mono-num text-xs text-zinc-400 line-through">₹{Number(pkg.rate).toLocaleString('en-IN')}</p>
                    )}
                  </div>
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
              <div className="mt-5 flex items-center gap-2 border-t border-zinc-100 pt-3.5">
                <button
                  type="button"
                  onClick={() =>
                    setTarget({
                      serviceType: 'events',
                      title: pkg.name,
                      subtitle: pkg.categoryName || 'All-Inclusive Event Package',
                      priceLabel: `₹${Number(pkg.finalPrice).toLocaleString('en-IN')}`,
                      details: pkg.description,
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
            <div key={srv.id} className="kashi-card flex flex-col justify-between p-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">{srv.categoryName}</span>
                <h3 className="mt-1.5 text-base font-extrabold text-[#09090B]">{srv.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">{srv.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                <span className="mono-num text-base font-extrabold text-[#09090B]">₹{Number(srv.finalPrice).toLocaleString('en-IN')}</span>
                <button
                  type="button"
                  onClick={() =>
                    setTarget({
                      serviceType: 'events',
                      title: srv.name,
                      subtitle: srv.categoryName,
                      priceLabel: `₹${Number(srv.finalPrice).toLocaleString('en-IN')} • Setup ${srv.setupTime || '4-6 hrs'}`,
                      details: srv.description,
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

  return (
    <div className="min-h-screen bg-[#F8F5F0] pb-24 lg:pb-14 text-[#09090B]">
      {/* Real Estate Developer Website Hero */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="kashi-container grid gap-8 py-8 sm:py-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
              <MapPin className="h-3.5 w-3.5" /> KashiPlot Approved Freehold Colonies
            </span>
            <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl lg:text-[2.75rem]">
              Verified Residential &amp; Commercial Plots
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-zinc-600 sm:text-base">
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
                    details: 'Schedule a complimentary site cab visit across Harhua & Ring Road approved colonies.',
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
              >
                Schedule Site Visit <ArrowRight className="h-4 w-4" />
              </button>
              <div className="inline-flex rounded-xl border border-zinc-300 bg-zinc-50 p-1">
                {(['ALL', 'AVAILABLE', 'BOOKED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold border-0 cursor-pointer transition ${
                      statusFilter === st ? 'bg-[#09090B] text-white' : 'bg-transparent text-zinc-600'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Built-In Plot EMI Calculator */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6">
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
                    <div className="rounded-xl bg-[#09090B] px-3.5 py-2 text-white">
                      <p className="text-[11px] font-semibold text-zinc-300">Rate/Sq.Yd</p>
                      <p className="mono-num text-base font-extrabold text-white">₹{Number(colony.pricePerSqYd).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {visiblePlots.map((plot) => (
                    <div key={plot.id} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 transition hover:border-[#09090B]">
                      <div className="flex items-center justify-between">
                        <span className="text-base font-extrabold text-[#09090B]">Plot #{plot.number}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            plot.status === 'AVAILABLE'
                              ? 'bg-[#09090B] text-white'
                              : 'border border-zinc-300 bg-white text-zinc-700'
                          }`}
                        >
                          {plot.status}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-zinc-600">
                        Area: <strong className="text-[#09090B]">{plot.sizeSqFt} Sq.Ft</strong> ({plot.biswa} Biswa) • {plot.dimensions}
                      </p>
                      <p className="mt-1 text-xs text-zinc-600">
                        Facing: {plot.facing} • Road: {plot.roadWidth}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3">
                        <span className="mono-num text-base font-extrabold text-[#09090B]">
                          ₹{Number(plot.price).toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setTarget({
                              serviceType: 'plotting',
                              title: `Plot #${plot.number} — ${colony.name}`,
                              subtitle: `${colony.location} • ${plot.status}`,
                              priceLabel: `₹${Number(plot.price).toLocaleString('en-IN')} (${plot.sizeSqFt} Sq.Ft)`,
                              details: `Facing: ${plot.facing} | Road: ${plot.roadWidth} | Dimensions: ${plot.dimensions || 'Standard'} | Immediate Registry & Flexible EMI Options.`,
                              specs: plot.amenities || ['Freehold Registry', 'Wide Road', 'Electricity Line'],
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                        >
                          Get Details &amp; Visit <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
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

  const unitRate = Number(rentConfig?.defaultRatePerUnit ?? 10);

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

  return (
    <div className="min-h-screen bg-[#F8F5F0] pb-24 lg:pb-14 text-[#09090B]">
      {/* Commercial Property & Office Leasing Hero */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="kashi-container py-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
                <Building2 className="h-3.5 w-3.5" /> Commercial Floors, Showrooms &amp; IT Suites
              </span>
              <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl lg:text-[2.75rem]">
                Prime Business Floors &amp; Sub-Metered Leasing
              </h1>
              <p className="mt-2.5 text-sm text-zinc-600 sm:text-base">
                Glass-facade highway showrooms, fiber-ready IT office suites, transparent monthly rent contracts, and exact digital bijli meter reading records.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setTarget({
                  serviceType: 'rent',
                  title: 'Commercial Floor & Showroom Inspection',
                  subtitle: 'Kashi Commercial Complexes • Varanasi',
                  details: 'Book a guided walkthrough of available ground-floor showrooms & IT suites.',
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
            >
              Book Property Inspection <ArrowRight className="h-4 w-4" />
            </button>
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
        <div className="space-y-7">
          {floors.map((floor) => (
            <div key={floor.id} className="kashi-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">{floor.code}</span>
                  <h2 className="text-xl font-extrabold text-[#09090B] sm:text-2xl">{floor.name}</h2>
                </div>
                <span className="rounded-xl bg-[#09090B] px-4 py-2 text-xs font-bold text-white">
                  Floorplate: {floor.totalAreaSqFt.toLocaleString('en-IN')} Sq.Ft
                </span>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {(floor.halls || []).map((hall) => (
                  <div key={hall.id} className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#09090B]">{hall.totalCarpetSqFt} Sq.Ft Carpet</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            hall.status === 'AVAILABLE_FOR_LEASE'
                              ? 'bg-[#09090B] text-white'
                              : 'border border-zinc-300 bg-white text-zinc-700'
                          }`}
                        >
                          {hall.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-extrabold text-[#09090B]">{hall.title}</h3>
                      <p className="mt-1 text-xs text-zinc-600">{hall.locationSpecs || 'Main Commercial Road'}</p>
                      {(hall as any).landmark && (
                        <p className="mt-0.5 text-[11px] font-semibold text-zinc-600">
                          Landmark: {(hall as any).landmark}
                        </p>
                      )}
                      {(hall as any).contactPerson && (
                        <p className="mt-0.5 text-[11px] font-semibold text-[#09090B]">
                          Owner / Desk: {(hall as any).contactPerson}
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
                        <p className="mono-num text-base font-extrabold text-[#09090B]">₹{Number(hall.monthlyRent).toLocaleString('en-IN')}/mo</p>
                        <p className="flex items-center gap-1 text-[11px] text-zinc-600">
                          <Zap className="h-3 w-3 text-[#09090B]" /> Deposit: ₹{Number(hall.securityDeposit).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setApplySuccess(null);
                            setApplyHall({ floorName: floor.name, hall });
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                        >
                          Rent This Office Online <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ModernModal
        open={Boolean(applyHall)}
        onClose={() => setApplyHall(null)}
        title={`Online Office Rent Application`}
        subtitle={applyHall ? `${applyHall.hall.title} • ${applyHall.floorName} • ₹${Number(applyHall.hall.monthlyRent).toLocaleString('en-IN')}/mo (Bijli ₹${unitRate}/unit)` : ''}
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

export function SoftwareWebsiteClient({
  projects,
  services,
}: {
  projects: Array<{
    id: string;
    name: string;
    categoryName: string;
    description: string;
    services: string[];
    features: string[];
    price: number;
    status: string;
  }>;
  services: Array<{ id: string; name: string; priceRange: string; description: string }>;
}) {
  const [target, setTarget] = useState<RequestTarget | null>(null);

  return (
    <div className="min-h-screen bg-[#F8F5F0] pb-24 lg:pb-14 text-[#09090B]">
      {/* RB Software Engineering Studio Hero */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="kashi-container py-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
                <Code2 className="h-3.5 w-3.5" /> RB Software &amp; Tech Solutions
              </span>
              <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl lg:text-[2.75rem]">
                Enterprise SaaS, Web Platforms &amp; Mobile Apps
              </h1>
              <p className="mt-2.5 text-sm text-zinc-600 sm:text-base">
                Custom Next.js TypeScript web platforms, scalable NestJS + PostgreSQL cloud APIs, Android/iOS mobile engineering, and custom billing/POS automation.
              </p>
            </div>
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
            >
              Request Software Quote <ArrowRight className="h-4 w-4" />
            </button>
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
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#09090B] sm:text-2xl">
          <Cpu className="h-5 w-5" /> Engineering Capabilities
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.id} className="kashi-card flex flex-col justify-between p-5">
              <div>
                <p className="mono-num text-xs font-bold text-zinc-500">{srv.priceRange}</p>
                <h3 className="mt-1.5 text-base font-extrabold text-[#09090B]">{srv.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{srv.description}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setTarget({
                    serviceType: 'software',
                    title: srv.name,
                    priceLabel: srv.priceRange,
                    details: srv.description,
                  })
                }
                className="mt-4 rounded-xl border border-[#09090B] bg-white py-2 px-3 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-[#09090B] hover:text-white transition"
              >
                Get Details &amp; Request Quote
              </button>
            </div>
          ))}
        </div>

        <h2 className="mt-9 flex items-center gap-2 text-lg font-extrabold text-[#09090B] sm:text-2xl">
          <Layers className="h-5 w-5" /> Live Production Showcase
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {projects.map((proj) => (
            <div key={proj.id} className="kashi-card flex flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-0.5 text-[11px] font-bold text-[#09090B]">
                    {proj.categoryName || 'SaaS'}
                  </span>
                  <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold text-white">{proj.status}</span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#09090B]">{proj.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{proj.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(proj.services || []).map((tag) => (
                    <span key={tag} className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-[#09090B]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3">
                <span className="mono-num text-sm font-extrabold text-[#09090B]">
                  {proj.price > 0 ? `Starts ₹${Number(proj.price).toLocaleString('en-IN')}` : 'Custom Plan'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setTarget({
                      serviceType: 'software',
                      title: proj.name,
                      subtitle: proj.categoryName,
                      priceLabel: proj.price > 0 ? `₹${Number(proj.price).toLocaleString('en-IN')}` : 'Custom Estimate',
                      details: proj.description,
                      specs: proj.features?.length ? proj.features : proj.services,
                    })
                  }
                  className="rounded-lg bg-[#09090B] border-0 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                >
                  Request Demo &amp; Details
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
