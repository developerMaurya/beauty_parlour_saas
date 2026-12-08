'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Calendar,
  Camera,
  Car,
  CheckCircle2,
  Compass,
  HardHat,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Wrench,
  Zap,
} from 'lucide-react';
import { verticalsOpsService } from '@/services/apiServices';
import { ModernModal } from '@/components/shell/ModernModal';

type VerticalSlug = 'electronics' | 'construction' | 'videography' | 'car-booking';

interface VerticalConfig {
  badge: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  heroImage: string;
  heroCaption: string;
  primaryCta: string;
  secondaryCta?: string;
  icon: React.ElementType;
  pillars: { title: string; desc: string }[];
  processSteps: { step: string; title: string; desc: string }[];
}

const VERTICAL_CONFIGS: Record<VerticalSlug, VerticalConfig> = {
  electronics: {
    badge: 'Kashi Electronics, Electrical & Solar',
    eyebrow: 'Flagship Showroom & Solar Desk',
    headline: 'Precision Climate Control, Power Backup & PM Subsidy Solar',
    subtitle:
      'Transparent online & counter pricing with official GST billing, genuine brand warranties, doorstep technician dispatch, and 3kW–10kW rooftop solar engineering.',
    heroImage: '/images/hero-kashi-white.jpg',
    heroCaption: 'Inverters • Split ACs • PM Surya Ghar Solar Kits',
    primaryCta: 'Order / Request Quote',
    secondaryCta: 'Book Appliance Repair',
    icon: Zap,
    pillars: [
      { title: 'Live GST Counter Billing', desc: 'Instant HSN-compliant invoices with serial-number warranty tracking.' },
      { title: 'PM Surya Ghar Solar Desk', desc: 'Complete net-metering & subsidy documentation for homes & clinics.' },
      { title: 'Same-Day Technician Dispatch', desc: 'Dedicated repair job cards for ACs, inverters, TVs & stabilizers.' },
    ],
    processSteps: [
      { step: '01', title: 'Compare Verified Models', desc: 'Filter live stock, kW ratings, warranty tenure & online discounts.' },
      { step: '02', title: 'Book or Order in Seconds', desc: 'Confirm online delivery, technician job card, or free roof survey.' },
      { step: '03', title: 'Certified Setup & Support', desc: 'Installed and tracked seamlessly inside your Customer Lounge.' },
    ],
  },
  construction: {
    badge: 'Kashi Building & Architectural Consultancy',
    eyebrow: 'Structural Engineering & Vastu Planning',
    headline: 'From 2D Vastu Blueprints to Turnkey Supervision',
    subtitle:
      'Compare verified cement, TMT steel & aggregate market rates, compute exact material BOQ quantities before breaking ground, and schedule senior engineer site inspections.',
    heroImage: '/images/hero-kashi-ghats.jpg',
    heroCaption: '2D/3D Elevations • BOQ Estimation • Site Supervision',
    primaryCta: 'Book Site Inspection',
    secondaryCta: 'Open BOQ Estimator',
    icon: HardHat,
    pillars: [
      { title: 'Transparent Material Matrix', desc: 'Direct supplier benchmark rates across cement, steel, sand & bricks.' },
      { title: '12-Stage Site Tracking', desc: 'Foundation, column, slab, plumbing & finishing audits logged per floor.' },
      { title: 'Vastu & VDA Map Sanction', desc: 'Architecture-led planning compliant with local authority norms.' },
    ],
    processSteps: [
      { step: '01', title: 'Plot & Requirement Audit', desc: 'Enter built-up SqFt & floors to calculate exact steel, cement & budget.' },
      { step: '02', title: 'Architect Site Visit', desc: 'Schedule a free consultation or structural engineering inspection.' },
      { step: '03', title: 'Milestone Execution', desc: 'Track drawings, NOCs & contractor payouts with total clarity.' },
    ],
  },
  videography: {
    badge: 'Kashi Cinema Studio • Photo & Drone',
    eyebrow: 'Editorial Wedding & Event Storytelling',
    headline: '4K Wedding Cinema, Candid Portraiture & Heritage Drone Films',
    subtitle:
      'Multi-function coverage across Haldi, Mehndi, Sangeet & Shaadi with Sony Alpha cinema rigs, licensed drone pilots, conflict-free date reservations, and archival Canvera albums.',
    heroImage: '/images/events/bridal_entry_fireworks.jpg',
    heroCaption: 'Sony A7S III • Mavic 3 Cine Drone • Canvera Albums',
    primaryCta: 'Reserve Shoot Date',
    secondaryCta: 'Check Date Availability',
    icon: Camera,
    pillars: [
      { title: 'Zero Double-Booking Guarantee', desc: 'Real-time crew calendar locking for peak Varanasi wedding dates.' },
      { title: 'Multi-Function Crew Sync', desc: 'Dedicated candid, traditional & drone teams per ceremony slot.' },
      { title: 'Cloud Gallery + Box Albums', desc: 'Track raw media, 4K edit status & archival album print progress.' },
    ],
    processSteps: [
      { step: '01', title: 'Select Coverage Tier', desc: 'Choose from Signature Wedding, Pre-Wedding Ghat or Ceremony Reels.' },
      { step: '02', title: 'Lock Date & Venues', desc: 'Verify live team availability and confirm advance seamlessly.' },
      { step: '03', title: 'Cinema Edit & Cloud Delivery', desc: 'Receive teaser trailers, reels, and heirloom Italian albums.' },
    ],
  },
  'car-booking': {
    badge: 'Kashi Royal Fleet & Vehicle Dispatch',
    eyebrow: 'Baraat Convoys, Bridal Cars & Logistics',
    headline: 'Chauffeur-Driven Dulha Luxury Cars & Coordinated Baraat Fleets',
    subtitle:
      'Reserve decorated luxury sedans for Dulha-Dulhan entries, multiple air-conditioned SUVs for family convoys, or commercial carriers — with real-time conflict-free date locking.',
    heroImage: '/images/events/aadiyogi_safe_transport.jpg',
    heroCaption: 'Fortuner Legender • Scorpio-N • Decorated Wedding Fleet',
    primaryCta: 'Book Fleet Convoy',
    secondaryCta: 'Check Fleet Date',
    icon: Car,
    pillars: [
      { title: 'Multi-Vehicle Single Convoy', desc: 'Bundle Dulha luxury SUV, Baraat SUVs & pickup vans in one booking.' },
      { title: 'Verified Drivers & Documents', desc: 'Updated insurance, PUC & experienced local route chauffeurs.' },
      { title: 'Conflict-Free Dispatch', desc: 'Automated database double-booking guard protects every event date.' },
    ],
    processSteps: [
      { step: '01', title: 'Build Your Fleet Selection', desc: 'Tap vehicles to add multiple cars or loading pickups to your convoy.' },
      { step: '02', title: 'Confirm Pickup & Wedding Date', desc: 'Instant date-conflict verification ensures guaranteed arrival.' },
      { step: '03', title: 'Punctual Chauffeur Reporting', desc: 'Fresh floral trim and coordinated venue drop-off.' },
    ],
  },
};

export function NewVerticalPublicClient({ vertical }: { vertical: VerticalSlug }) {
  const cfg = VERTICAL_CONFIGS[vertical];
  const Icon = cfg.icon;

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterChip, setFilterChip] = useState('ALL');
  const [data, setData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // Modal Drawers
  const [actionModal, setActionModal] = useState<
    null | 'order' | 'repair' | 'solar' | 'estimator' | 'visit' | 'shoot' | 'car' | 'availability'
  >(null);

  const [orderForm, setOrderForm] = useState({ customerName: '', customerPhone: '', shippingAddress: '', productId: '', productName: '', unitPrice: 0, qty: '1' });
  const [repairForm, setRepairForm] = useState({ customerName: '', customerPhone: '', deviceType: '', problemReported: '' });
  const [solarForm, setSolarForm] = useState({ customerName: '', customerPhone: '', address: '', capacityKw: '3' });
  const [estArea, setEstArea] = useState('1500');
  const [estFloors, setEstFloors] = useState('2');
  const [estimate, setEstimate] = useState<any>(null);
  const [visitForm, setVisitForm] = useState({ customerName: '', customerPhone: '', siteLocation: '', preferredDate: '', visitType: 'FREE_CONSULTATION' });
  const [photoForm, setPhotoForm] = useState({ customerName: '', customerPhone: '', packageName: '', primaryEventDate: '', venue: '', totalAmount: '85000' });
  const [carForm, setCarForm] = useState({ customerName: '', customerPhone: '', eventDate: '', pickupLocation: '', dropLocation: '', vehicleIds: [] as string[], totalAmount: 0 });
  const [checkDate, setCheckDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [availResult, setAvailResult] = useState<any>(null);

  async function load() {
    setLoading(true);
    try {
      if (vertical === 'electronics') {
        const res = await verticalsOpsService.getPublicElectronics({
          search,
          sortBy,
          sortOrder,
          ...(filterChip === 'SOLAR' ? { isSolar: true } : {}),
        });
        setData(res.data || {});
      } else if (vertical === 'construction') {
        const [cRes, eRes] = await Promise.all([
          verticalsOpsService.getPublicConstruction({ search, sortBy, sortOrder }),
          verticalsOpsService.estimateConstruction(Number(estArea || 1500), Number(estFloors || 2)),
        ]);
        setData(cRes.data || {});
        setEstimate(eRes.data || null);
      } else if (vertical === 'videography') {
        const res = await verticalsOpsService.getPublicVideography({
          search,
          sortBy,
          sortOrder,
          ...(filterChip !== 'ALL' ? { category: filterChip } : {}),
        });
        setData(res.data || {});
      } else if (vertical === 'car-booking') {
        const res = await verticalsOpsService.getPublicCarBooking({ search, sortBy, sortOrder });
        setData(res.data || {});
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [vertical, search, sortBy, sortOrder, filterChip]);

  async function runDateAvailability() {
    if (vertical === 'videography') {
      const res = await verticalsOpsService.checkVideographyAvailability(checkDate);
      setAvailResult(res.data);
    } else if (vertical === 'car-booking') {
      const res = await verticalsOpsService.checkVehicleAvailability(checkDate, carForm.vehicleIds);
      setAvailResult(res.data);
    }
  }

  const primaryActionClick = () => {
    if (vertical === 'electronics') setActionModal('order');
    else if (vertical === 'construction') setActionModal('visit');
    else if (vertical === 'videography') setActionModal('shoot');
    else setActionModal('car');
  };

  const secondaryActionClick = () => {
    if (vertical === 'electronics') setActionModal('repair');
    else if (vertical === 'construction') setActionModal('estimator');
    else {
      setAvailResult(null);
      setActionModal('availability');
    }
  };

  const fieldCls =
    'w-full rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-[#09090B] focus:bg-white focus:outline-none';

  return (
    <div className="min-h-screen bg-[#F8F5F0] pb-24 lg:pb-16 text-[#09090B]">
      {/* Architectural Editorial Split Hero */}
      <section className="border-b border-[#E6E0D5] bg-white">
        <div className="kashi-container py-6 sm:py-10">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-600 hover:text-[#09090B] no-underline"
            >
              <ArrowLeft size={14} /> Kashi Service Ecosystem
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E0D5] bg-[#F8F5F0] px-3 py-1 text-[11px] font-bold text-[#09090B]">
              <Icon size={13} /> {cfg.badge}
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500 m-0">
                {cfg.eyebrow}
              </p>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl lg:text-[2.85rem] lg:leading-[1.08] m-0">
                {cfg.headline}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-[15.5px] m-0">
                {cfg.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={primaryActionClick}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-6 py-3.5 text-xs sm:text-sm font-semibold text-white border-0 cursor-pointer shadow-[0_12px_28px_-8px_rgba(0,0,0,0.35)] transition hover:bg-zinc-800"
                >
                  <span>{cfg.primaryCta}</span>
                  <ArrowRight size={15} />
                </button>
                {cfg.secondaryCta && (
                  <button
                    type="button"
                    onClick={secondaryActionClick}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#09090B] bg-white px-5 py-3.5 text-xs sm:text-sm font-semibold text-[#09090B] cursor-pointer transition hover:bg-[#F8F5F0]"
                  >
                    <span>{cfg.secondaryCta}</span>
                  </button>
                )}
              </div>

              {/* Curated Pillar Strip */}
              <div className="mt-8 grid gap-3 sm:grid-cols-3 border-t border-[#E6E0D5] pt-6">
                {cfg.pillars.map((p) => (
                  <div key={p.title}>
                    <p className="text-xs font-extrabold text-[#09090B] m-0">{p.title}</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-500 m-0">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#E6E0D5] bg-[#09090B] shadow-[0_24px_60px_-20px_rgba(9,9,11,0.35)]">
                <img
                  src={cfg.heroImage}
                  alt={cfg.badge}
                  className="h-[280px] sm:h-[380px] lg:h-[430px] w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold tracking-wide text-zinc-200">{cfg.heroCaption}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-sm px-2.5 py-1 text-[10.5px] font-bold">
                      <ShieldCheck size={12} /> Verified Kashi Service
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="kashi-container mt-8 space-y-8">
        {msg && (
          <div className="flex items-center justify-between rounded-2xl bg-[#09090B] px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-md">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400" /> {msg}
            </span>
            <button type="button" onClick={() => setMsg('')} className="border-0 bg-transparent text-white font-black cursor-pointer">
              ✕
            </button>
          </div>
        )}

        {/* Architectural Search, Filter & Sort Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E0D5] bg-white p-3.5 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {vertical === 'electronics' && (
              <>
                {['ALL', 'SOLAR'].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setFilterChip(chip)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold border-0 cursor-pointer transition ${
                      filterChip === chip ? 'bg-[#09090B] text-white' : 'bg-[#F8F5F0] text-zinc-600 hover:text-[#09090B]'
                    }`}
                  >
                    {chip === 'ALL' ? 'All Showroom Catalog' : 'PM Subsidy Solar'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setActionModal('solar')}
                  className="rounded-lg border border-[#E6E0D5] bg-white px-3.5 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-[#F8F5F0]"
                >
                  <Sun size={12} className="inline mr-1" /> Free Roof Solar Survey
                </button>
              </>
            )}
            {vertical === 'videography' &&
              ['ALL', 'WEDDING', 'PRE_WEDDING', 'HALDI_MEHNDI'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setFilterChip(chip)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold border-0 cursor-pointer transition ${
                    filterChip === chip ? 'bg-[#09090B] text-white' : 'bg-[#F8F5F0] text-zinc-600 hover:text-[#09090B]'
                  }`}
                >
                  {chip.replace('_', ' ')}
                </button>
              ))}
            {vertical === 'car-booking' && (
              <span className="px-2 text-xs font-bold text-zinc-600">
                {carForm.vehicleIds.length > 0
                  ? `${carForm.vehicleIds.length} vehicle(s) selected in convoy — click "Book Selected Convoy" to confirm`
                  : 'Select one or multiple vehicles below to build your convoy'}
              </span>
            )}
            {vertical === 'construction' && (
              <span className="px-2 text-xs font-bold text-zinc-600">
                Active Projects &amp; Live Material Benchmark Matrix
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
            <div className="relative min-w-[200px] flex-1 sm:w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search catalog, rates, models..."
                className="w-full rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] py-2 pl-9 pr-3 text-xs text-[#09090B] focus:border-[#09090B] focus:bg-white focus:outline-none"
              />
            </div>
            <select
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split(':');
                setSortBy(sb);
                setSortOrder(so as 'asc' | 'desc');
              }}
              className="rounded-xl border border-[#E6E0D5] bg-[#FAF8F5] px-3 py-2 text-xs font-bold text-[#09090B] focus:outline-none"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              {vertical === 'electronics' && <option value="onlinePrice:asc">Price: Low to High</option>}
              {vertical === 'electronics' && <option value="onlinePrice:desc">Price: High to Low</option>}
              {vertical === 'videography' && <option value="finalPrice:asc">Package: Low to High</option>}
              {vertical === 'car-booking' && <option value="ratePerEvent:asc">Rate: Low to High</option>}
            </select>
          </div>
        </div>

        {/* Floating Convoy Action Strip when vehicles selected */}
        {vertical === 'car-booking' && carForm.vehicleIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#09090B] p-4 text-white">
            <div className="text-xs sm:text-sm">
              <strong>{carForm.vehicleIds.length} Vehicle(s) Selected</strong> • Estimated Package Total:{' '}
              <strong className="mono-num">₹{carForm.totalAmount.toLocaleString('en-IN')}</strong>
            </div>
            <button
              type="button"
              onClick={() => setActionModal('car')}
              className="rounded-xl bg-white px-5 py-2 text-xs font-black text-[#09090B] border-0 cursor-pointer"
            >
              Complete Convoy Booking →
            </button>
          </div>
        )}

        {/* ELECTRONICS SHOWROOM */}
        {vertical === 'electronics' && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(data.products || []).map((p: any) => (
              <div
                key={p.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#09090B] hover:shadow-[0_18px_36px_-14px_rgba(0,0,0,0.14)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    <span>{p.brand} • {p.categoryName}</span>
                    {p.isSolar ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                        <Sun size={11} /> PM Subsidy
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#F8F5F0] px-2.5 py-0.5 text-[10px] font-bold text-[#09090B]">
                        {p.warrantyMonths}m Warranty
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-3 text-lg font-bold text-[#09090B] m-0">{p.name}</h3>
                  <p className="mt-1.5 text-xs text-zinc-500 m-0">
                    SKU {p.sku} • GST {Number(p.gstRate || 18)}% • {p.stockQty > 0 ? `${p.stockQty} In Stock` : 'On Order'}
                  </p>
                </div>

                <div className="mt-5 flex items-end justify-between border-t border-zinc-100 pt-4">
                  <div>
                    <div className="mono-num text-xl font-black text-[#09090B]">
                      ₹{Number(p.onlinePrice).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-zinc-400 line-through">
                      MRP ₹{Number(p.mrpPrice).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderForm({
                        ...orderForm,
                        productId: p.id,
                        productName: p.name,
                        unitPrice: Number(p.onlinePrice || p.shopPrice || 0),
                      });
                      setActionModal('order');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-4 py-2.5 text-xs font-bold text-white border-0 cursor-pointer transition hover:bg-zinc-800"
                  >
                    <ShoppingBag size={13} /> Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CONSTRUCTION CONSULTANCY */}
        {vertical === 'construction' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Material Rate Benchmark Table */}
            <div className="lg:col-span-7 rounded-3xl border border-[#E6E0D5] bg-white p-6">
              <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#09090B] m-0">
                    Live Material Benchmark Rates
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5 m-0">
                    Direct dealer sourcing rates compared against standard retail market pricing
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActionModal('estimator')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer"
                >
                  <Calculator size={13} /> BOQ Calculator
                </button>
              </div>
              <div className="mt-4 divide-y divide-zinc-100">
                {(data.materialRates || []).map((r: any) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs sm:text-sm">
                    <div>
                      <strong className="text-[#09090B]">{r.materialName}</strong>
                      <div className="text-[11px] text-zinc-500">{r.brand} • {r.qualityGrade} • Unit: {r.unit}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-zinc-400 line-through mr-2">Market ₹{r.marketRate}</span>
                      <span className="mono-num rounded-lg bg-[#09090B] px-2.5 py-1 text-xs font-extrabold text-white">
                        Our ₹{r.ourRate}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Executed & Ongoing Projects Showcase */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-3xl border border-[#E6E0D5] bg-white p-6">
                <h2 className="font-display text-xl font-bold text-[#09090B] m-0">
                  Live Supervised Sites
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5 mb-4">
                  Ongoing architectural &amp; structural supervision in Varanasi
                </p>
                <div className="space-y-3">
                  {(data.projects || []).map((p: any) => (
                    <div key={p.id} className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-4">
                      <div className="flex justify-between items-center text-[11px] font-bold uppercase text-zinc-500">
                        <span>{p.projectCode} • {p.projectType}</span>
                        <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-white">{p.currentStage}</span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-extrabold text-[#09090B] m-0">{p.projectName}</h3>
                      <p className="mt-1 text-xs text-zinc-600 m-0">
                        {p.siteLocation} • {p.builtUpAreaSqFt} SqFt • {p.floorsCount} Floors
                      </p>
                      <div className="mt-2.5 h-1.5 w-full rounded-full bg-zinc-200 overflow-hidden">
                        <div className="h-full bg-[#09090B]" style={{ width: `${p.progressPct || 15}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PHOTOGRAPHY & VIDEOGRAPHY SHOWCASE */}
        {vertical === 'videography' && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(data.packages || []).map((pkg: any) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E6E0D5] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#09090B] hover:shadow-[0_18px_36px_-14px_rgba(0,0,0,0.14)]"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    <span>{pkg.category.replace('_', ' ')}</span>
                    <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                      {pkg.tier}
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-[#09090B] m-0">{pkg.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 m-0">{pkg.teamSize}</p>
                  <p className="mt-1.5 text-[11.5px] font-semibold text-[#09090B] m-0">{pkg.albumDetails}</p>
                  {Array.isArray(pkg.deliverables) && pkg.deliverables.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {pkg.deliverables.map((d: string) => (
                        <span key={d} className="rounded-lg border border-[#E6E0D5] bg-[#FAF8F5] px-2 py-0.5 text-[10.5px] font-semibold text-zinc-700">
                          ✓ {d}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-end justify-between border-t border-zinc-100 pt-4">
                  <div>
                    <div className="mono-num text-2xl font-black text-[#09090B]">
                      ₹{Number(pkg.finalPrice).toLocaleString('en-IN')}
                    </div>
                    {Number(pkg.discount) > 0 && (
                      <div className="text-[11px] text-zinc-400 line-through">
                        ₹{Number(pkg.basePrice).toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoForm({
                        ...photoForm,
                        packageName: pkg.name,
                        totalAmount: String(pkg.finalPrice),
                      });
                      setActionModal('shoot');
                    }}
                    className="rounded-xl bg-[#09090B] px-4 py-2.5 text-xs font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
                  >
                    Reserve Date
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CAR BOOKING & FLEET */}
        {vertical === 'car-booking' && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(data.vehicles || []).map((v: any) => {
              const selected = carForm.vehicleIds.includes(v.id);
              return (
                <div
                  key={v.id}
                  className={`flex flex-col justify-between rounded-3xl bg-white p-6 transition hover:-translate-y-0.5 ${
                    selected
                      ? 'border-2 border-[#09090B] shadow-[0_18px_36px_-14px_rgba(0,0,0,0.2)]'
                      : 'border border-[#E6E0D5] hover:border-[#09090B]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                      <span>{v.vehicleNumber}</span>
                      <span className="rounded-full bg-[#F8F5F0] px-2.5 py-0.5 text-[10px] font-extrabold text-[#09090B]">
                        {v.seatingCapacity} Seater • {v.isAc ? 'AC' : 'Non-AC'}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-xl font-bold text-[#09090B] m-0">{v.vehicleName}</h3>
                    <p className="mt-1.5 text-xs text-zinc-600 m-0">
                      Chauffeur: {v.driverName || 'Assigned Captain'} • {v.decorationIncluded ? 'Floral Wedding Trim Included' : 'Executive Trim'}
                    </p>
                  </div>

                  <div className="mt-6 flex items-end justify-between border-t border-zinc-100 pt-4">
                    <div>
                      <div className="mono-num text-2xl font-black text-[#09090B]">
                        ₹{Number(v.ratePerEvent).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-zinc-500">Per Event • ₹{Number(v.ratePerKm)}/km extra</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const exists = carForm.vehicleIds.includes(v.id);
                        const nextIds = exists
                          ? carForm.vehicleIds.filter((id) => id !== v.id)
                          : [...carForm.vehicleIds, v.id];
                        const nextTotal = (data.vehicles || [])
                          .filter((veh: any) => nextIds.includes(veh.id))
                          .reduce((sum: number, veh: any) => sum + Number(veh.ratePerEvent || 0), 0);
                        setCarForm({ ...carForm, vehicleIds: nextIds, totalAmount: nextTotal });
                      }}
                      className={`rounded-xl px-4 py-2.5 text-xs font-bold border-0 cursor-pointer transition ${
                        selected ? 'bg-emerald-700 text-white' : 'bg-[#09090B] text-white hover:bg-zinc-800'
                      }`}
                    >
                      {selected ? '✓ In Convoy' : '+ Add to Convoy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {loading && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-8 text-center text-xs font-semibold text-zinc-500">
            Loading live PostgreSQL catalog...
          </div>
        )}

        {/* Handcrafted 3-Step Client Assurance Band */}
        <section className="rounded-3xl border border-[#E6E0D5] bg-[#09090B] p-6 sm:p-10 text-white">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-400">
                <Sparkles size={12} /> The Kashi Standard
              </span>
              <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold text-white m-0">
                Built for Clarity, Speed &amp; Zero Surprises
              </h2>
            </div>
            <button
              type="button"
              onClick={primaryActionClick}
              className="rounded-xl bg-white px-5 py-3 text-xs font-black text-[#09090B] border-0 cursor-pointer hover:bg-zinc-100"
            >
              {cfg.primaryCta} →
            </button>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {cfg.processSteps.map((s) => (
              <div key={s.step} className="rounded-2xl border border-white/12 bg-white/5 p-5">
                <span className="mono-num text-xs font-extrabold text-zinc-400">{s.step}</span>
                <h3 className="mt-2 text-base font-bold text-white m-0">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 m-0">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* CLEAN SLIDE-OVER BOOKING & INTERACTION MODALS */}
      <ModernModal
        open={actionModal === 'order'}
        onClose={() => setActionModal(null)}
        title={orderForm.productName ? `Order: ${orderForm.productName}` : 'Place Electronics / Solar Order'}
        subtitle="Instant GST invoice & stock reservation"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await verticalsOpsService.placePublicElectronicsOrder({
              customerName: orderForm.customerName,
              customerPhone: orderForm.customerPhone,
              shippingAddress: orderForm.shippingAddress,
              items: [{ productId: orderForm.productId || undefined, name: orderForm.productName || 'Showroom Appliance', qty: Number(orderForm.qty || 1), price: orderForm.unitPrice || 15000 }],
            });
            setMsg(`Order ${res.data?.orderNumber} confirmed!`);
            setActionModal(null);
            load();
          }}
          className="space-y-3"
        >
          <input required placeholder="Full Name" value={orderForm.customerName} onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })} className={fieldCls} />
          <input required placeholder="Mobile Number" value={orderForm.customerPhone} onChange={(e) => setOrderForm({ ...orderForm, customerPhone: e.target.value })} className={fieldCls} />
          <input required placeholder="Delivery Address" value={orderForm.shippingAddress} onChange={(e) => setOrderForm({ ...orderForm, shippingAddress: e.target.value })} className={fieldCls} />
          <input type="number" min={1} placeholder="Quantity" value={orderForm.qty} onChange={(e) => setOrderForm({ ...orderForm, qty: e.target.value })} className={fieldCls} />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] py-3 text-xs font-black text-white border-0 cursor-pointer">Confirm Order</button>
        </form>
      </ModernModal>

      <ModernModal open={actionModal === 'repair'} onClose={() => setActionModal(null)} title="Book Appliance Repair Technician" subtitle="Same-day Varanasi service dispatch">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await verticalsOpsService.submitPublicRepair(repairForm);
            setMsg(`Repair Ticket ${res.data?.jobNumber} registered!`);
            setRepairForm({ customerName: '', customerPhone: '', deviceType: '', problemReported: '' });
            setActionModal(null);
          }}
          className="space-y-3"
        >
          <input required placeholder="Your Name" value={repairForm.customerName} onChange={(e) => setRepairForm({ ...repairForm, customerName: e.target.value })} className={fieldCls} />
          <input required placeholder="Mobile Number" value={repairForm.customerPhone} onChange={(e) => setRepairForm({ ...repairForm, customerPhone: e.target.value })} className={fieldCls} />
          <input required placeholder="Device (Split AC / Inverter / LED TV / Solar)" value={repairForm.deviceType} onChange={(e) => setRepairForm({ ...repairForm, deviceType: e.target.value })} className={fieldCls} />
          <textarea required rows={3} placeholder="Describe the issue..." value={repairForm.problemReported} onChange={(e) => setRepairForm({ ...repairForm, problemReported: e.target.value })} className={fieldCls} />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] py-3 text-xs font-black text-white border-0 cursor-pointer"><Wrench size={13} className="inline mr-1" /> Register Repair Ticket</button>
        </form>
      </ModernModal>

      <ModernModal open={actionModal === 'solar'} onClose={() => setActionModal(null)} title="Schedule Free Solar Site Survey" subtitle="PM Surya Ghar Muft Bijli Subsidy Evaluation">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await verticalsOpsService.submitPublicSolarSurvey({ ...solarForm, capacityKw: Number(solarForm.capacityKw || 3) });
            setMsg(`Solar Lead ${res.data?.leadNumber} scheduled!`);
            setActionModal(null);
          }}
          className="space-y-3"
        >
          <input required placeholder="Owner Name" value={solarForm.customerName} onChange={(e) => setSolarForm({ ...solarForm, customerName: e.target.value })} className={fieldCls} />
          <input required placeholder="Mobile Number" value={solarForm.customerPhone} onChange={(e) => setSolarForm({ ...solarForm, customerPhone: e.target.value })} className={fieldCls} />
          <input required placeholder="Rooftop Address" value={solarForm.address} onChange={(e) => setSolarForm({ ...solarForm, address: e.target.value })} className={fieldCls} />
          <select value={solarForm.capacityKw} onChange={(e) => setSolarForm({ ...solarForm, capacityKw: e.target.value })} className={fieldCls}>
            <option value="2">2 kW Residential System</option>
            <option value="3">3 kW (₹78,000 Govt Subsidy)</option>
            <option value="5">5 kW Duplex / Clinic System</option>
            <option value="10">10 kW Commercial Plant</option>
          </select>
          <button type="submit" className="w-full rounded-xl bg-[#09090B] py-3 text-xs font-black text-white border-0 cursor-pointer">Request Free Solar Survey</button>
        </form>
      </ModernModal>

      <ModernModal open={actionModal === 'estimator'} onClose={() => setActionModal(null)} title="Live Building BOQ & Cost Estimator" subtitle="Instant quantities computed for your built-up area">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-zinc-600 block mb-1">Plot / Floor Area (SqFt)</label>
              <input type="number" value={estArea} onChange={(e) => setEstArea(e.target.value)} className={fieldCls} />
            </div>
            <div>
              <label className="text-[11px] font-bold text-zinc-600 block mb-1">Floors Count</label>
              <input type="number" min={1} value={estFloors} onChange={(e) => setEstFloors(e.target.value)} className={fieldCls} />
            </div>
          </div>
          <button type="button" onClick={load} className="w-full rounded-xl bg-[#09090B] py-2.5 text-xs font-black text-white border-0 cursor-pointer">Recalculate Quantities</button>
          {estimate && (
            <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-4 text-xs">
              <div>Total Built-Up: <strong>{estimate.totalBuiltUpSqFt} SqFt</strong></div>
              <div>Est. Turnkey: <strong className="mono-num">₹{Number(estimate.estimatedBudgetInr).toLocaleString('en-IN')}</strong></div>
              <div>Cement Required: <strong>{estimate.cementBags} Bags</strong></div>
              <div>TMT Steel: <strong>{estimate.steelKg} Kg</strong></div>
              <div>Coarse Sand: <strong>{estimate.sandCuFt} CuFt</strong></div>
              <div>Bricks Estimate: <strong>{estimate.bricksCount} Pcs</strong></div>
            </div>
          )}
        </div>
      </ModernModal>

      <ModernModal open={actionModal === 'visit'} onClose={() => setActionModal(null)} title="Book Architect / Engineer Site Visit" subtitle="2D Floor Planning, Vastu & Structural Audit">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await verticalsOpsService.submitPublicSiteVisit(visitForm);
            setMsg(`Site Visit ${res.data?.visitNumber} scheduled!`);
            setActionModal(null);
          }}
          className="space-y-3"
        >
          <input required placeholder="Client Name" value={visitForm.customerName} onChange={(e) => setVisitForm({ ...visitForm, customerName: e.target.value })} className={fieldCls} />
          <input required placeholder="Mobile Number" value={visitForm.customerPhone} onChange={(e) => setVisitForm({ ...visitForm, customerPhone: e.target.value })} className={fieldCls} />
          <input required placeholder="Site Location" value={visitForm.siteLocation} onChange={(e) => setVisitForm({ ...visitForm, siteLocation: e.target.value })} className={fieldCls} />
          <input required type="date" value={visitForm.preferredDate} onChange={(e) => setVisitForm({ ...visitForm, preferredDate: e.target.value })} className={fieldCls} />
          <select value={visitForm.visitType} onChange={(e) => setVisitForm({ ...visitForm, visitType: e.target.value })} className={fieldCls}>
            <option value="FREE_CONSULTATION">Free Initial Plot Consultation</option>
            <option value="PAID_INSPECTION">Structural Engineer Inspection (₹500)</option>
            <option value="VASTU_SURVEY">Vastu &amp; 2D Blueprint Survey</option>
          </select>
          <button type="submit" className="w-full rounded-xl bg-[#09090B] py-3 text-xs font-black text-white border-0 cursor-pointer">Confirm Site Visit</button>
        </form>
      </ModernModal>

      <ModernModal open={actionModal === 'shoot'} onClose={() => setActionModal(null)} title="Reserve Photography & Drone Date" subtitle={photoForm.packageName || 'Lock your wedding or event date'}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await verticalsOpsService.bookPublicVideography({ ...photoForm, totalAmount: Number(photoForm.totalAmount || 0) });
            setMsg(`Shoot Booking ${res.data?.bookingNumber} confirmed!`);
            setActionModal(null);
          }}
          className="space-y-3"
        >
          <input required placeholder="Client / Couple Name" value={photoForm.customerName} onChange={(e) => setPhotoForm({ ...photoForm, customerName: e.target.value })} className={fieldCls} />
          <input required placeholder="Mobile Number" value={photoForm.customerPhone} onChange={(e) => setPhotoForm({ ...photoForm, customerPhone: e.target.value })} className={fieldCls} />
          <input required type="date" value={photoForm.primaryEventDate} onChange={(e) => setPhotoForm({ ...photoForm, primaryEventDate: e.target.value })} className={fieldCls} />
          <input required placeholder="Hotel / Lawn / Venue" value={photoForm.venue} onChange={(e) => setPhotoForm({ ...photoForm, venue: e.target.value })} className={fieldCls} />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] py-3 text-xs font-black text-white border-0 cursor-pointer">Confirm Reservation</button>
        </form>
      </ModernModal>

      <ModernModal open={actionModal === 'car'} onClose={() => setActionModal(null)} title={`Book Wedding / Baraat Fleet (${carForm.vehicleIds.length} selected)`} subtitle="Conflict-checked against live fleet dispatch calendar">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const res = await verticalsOpsService.bookPublicVehicle(carForm);
              setMsg(`Fleet Booking ${res.data?.bookingNumber} confirmed!`);
              setCarForm({ customerName: '', customerPhone: '', eventDate: '', pickupLocation: '', dropLocation: '', vehicleIds: [], totalAmount: 0 });
              setActionModal(null);
            } catch (err: any) {
              setMsg(err?.message || 'Selected vehicle is already booked for that date');
              setActionModal(null);
            }
          }}
          className="space-y-3"
        >
          <input required placeholder="Client Name" value={carForm.customerName} onChange={(e) => setCarForm({ ...carForm, customerName: e.target.value })} className={fieldCls} />
          <input required placeholder="Mobile Number" value={carForm.customerPhone} onChange={(e) => setCarForm({ ...carForm, customerPhone: e.target.value })} className={fieldCls} />
          <input required type="date" value={carForm.eventDate} onChange={(e) => setCarForm({ ...carForm, eventDate: e.target.value })} className={fieldCls} />
          <input required placeholder="Pickup Address" value={carForm.pickupLocation} onChange={(e) => setCarForm({ ...carForm, pickupLocation: e.target.value })} className={fieldCls} />
          <input required placeholder="Drop / Wedding Venue" value={carForm.dropLocation} onChange={(e) => setCarForm({ ...carForm, dropLocation: e.target.value })} className={fieldCls} />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] py-3 text-xs font-black text-white border-0 cursor-pointer">Lock Fleet Booking</button>
        </form>
      </ModernModal>

      <ModernModal open={actionModal === 'availability'} onClose={() => setActionModal(null)} title="Live Date Availability Check" subtitle="Instant check against live PostgreSQL bookings">
        <div className="space-y-3">
          <div className="flex gap-2">
            <input type="date" value={checkDate} onChange={(e) => setCheckDate(e.target.value)} className={fieldCls} />
            <button type="button" onClick={runDateAvailability} className="rounded-xl bg-[#09090B] px-4 py-2 text-xs font-black text-white border-0 cursor-pointer shrink-0">Check</button>
          </div>
          {availResult && (
            <div className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-4 text-xs">
              {vertical === 'videography' ? (
                <p className="m-0 font-bold text-[#09090B]">
                  {availResult.available
                    ? `✓ Teams Available on ${availResult.eventDate} (${availResult.bookedCount}/3 teams reserved)`
                    : `All teams booked on ${availResult.eventDate}`}
                </p>
              ) : (
                <p className="m-0 font-bold text-[#09090B]">
                  {availResult.conflict
                    ? `⚠️ Selected vehicle already booked on ${availResult.eventDate}`
                    : `✓ Available on ${availResult.eventDate} (${(availResult.busyVehicleIds || []).length} total fleet units busy that day)`}
                </p>
              )}
            </div>
          )}
        </div>
      </ModernModal>
    </div>
  );
}
