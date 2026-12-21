'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  Globe,
  GraduationCap,
  HardHat,
  Home,
  Layers,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Tv,
  Wrench,
  Zap,
} from 'lucide-react';
import { publicService, verticalsOpsService, verticalsService } from '@/services/apiServices';
import { formatOptionalPrice, KASHI_HQ, parseSafeNumber, resolveServicePricing } from '@/lib/format';
import { PriceCutDisplay } from '@/components/shell/PriceCutDisplay';
import { VERTICAL_THEMES, type VerticalThemeId } from '@/lib/verticalThemes';
import { ServiceRequestModal, type RequestTarget } from '@/components/ServiceRequestModal';
import { ElectronicsStorefrontClient } from '@/components/ElectronicsStorefrontClient';
import { MediaGalleryShowcase, type MediaGalleryItem } from '@/components/MediaGalleryShowcase';
import { ModernModal } from '@/components/shell/ModernModal';

interface Props {
  vertical: Exclude<VerticalThemeId, 'kashi'>;
  section: string;
  data: any;
}

const DEFAULT_PARLOUR_MEDIA_ITEMS: MediaGalleryItem[] = [
  {
    id: 'sub-parlour-1',
    mediaType: 'PHOTO',
    category: 'Bridal Studio',
    title: 'Golden Beauty Signature Bridal Salon',
    url: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l',
  },
  {
    id: 'sub-parlour-2',
    mediaType: 'PHOTO',
    category: 'Hair & Skin Care',
    title: 'Hair Cutting, Massage, Pedicure & Nails Lounge',
    url: '/images/promo-presenter.jpg',
  },
  {
    id: 'sub-parlour-3',
    mediaType: 'YOUTUBE',
    category: 'Kashi Service Blogs',
    title: 'Bridal Makeup & Academy Showcase',
    url: KASHI_HQ.socials.youtube,
  },
];

const DEFAULT_EVENT_MEDIA_ITEMS: MediaGalleryItem[] = [
  {
    id: 'sub-media-1',
    mediaType: 'PHOTO',
    category: 'Flagship Showcase',
    title: 'Aadiyogi Royal Theme Stage Architecture',
    url: '/images/events/aadiyogi_day_stage.jpg',
  },
  {
    id: 'sub-media-2',
    mediaType: 'PHOTO',
    category: 'Floral Production',
    title: '15-Ft Fresh Floral Mandap Entrance',
    url: '/images/events/flower_arch_tunnel.jpg',
  },
  {
    id: 'sub-media-3',
    mediaType: 'PHOTO',
    category: 'Vedic Decor',
    title: 'Nandi & Trishul Sacred Backdrop',
    url: '/images/events/aadiyogi_nandi_trishul_setup.jpg',
  },
  {
    id: 'sub-media-4',
    mediaType: 'YOUTUBE',
    category: 'Kashi Service Blogs',
    title: 'Kashi Service Blogs — Official YouTube Channel',
    url: KASHI_HQ.socials.youtube,
  },
];

export function VerticalSubPagesClient({ vertical, section, data }: Props) {
  const theme = VERTICAL_THEMES[vertical];
  const [target, setTarget] = useState<RequestTarget | null>(null);
  const [search, setSearch] = useState('');
  const [filterKey, setFilterKey] = useState('ALL');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const cat = new URLSearchParams(window.location.search).get('category');
    if (cat) setFilterKey(cat);
  }, [section, vertical]);

  // Shared quick-form state for interactive pages (academy/quote/event/visit/repair/solar/videography/car/rent)
  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    email: '',
    date: new Date().toISOString().split('T')[0],
    location: '',
    selection: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Interactive calculators state
  const [emiPlotSqFt, setEmiPlotSqFt] = useState(1200);
  const [emiRateSqYd, setEmiRateSqYd] = useState(() => parseSafeNumber(data?.colonies?.[0]?.pricePerSqYd) || 2200);
  const [emiDownPct, setEmiDownPct] = useState(25);
  const [emiMonths, setEmiMonths] = useState(36);

  const [prevReading, setPrevReading] = useState(1420);
  const [currReading, setCurrReading] = useState(1615);
  const unitRate = parseSafeNumber(data?.rentConfig?.defaultRatePerUnit) || 10;
  const fixedCharge = parseSafeNumber(data?.rentConfig?.defaultFixedCharge) || 250;

  const [solarKw, setSolarKw] = useState(3);

  const [boqArea, setBoqArea] = useState(1500);
  const [boqFloors, setBoqFloors] = useState(2);
  const [boqResult, setBoqResult] = useState<any>(data?.estimate || null);

  const [availDate, setAvailDate] = useState(new Date().toISOString().split('T')[0]);
  const [availInfo, setAvailInfo] = useState<string>('');
  const [selectedCarIds, setSelectedCarIds] = useState<string[]>([]);
  const [applyHall, setApplyHall] = useState<{ floorName: string; hall: any } | null>(null);
  const [liveQueue, setLiveQueue] = useState<any[]>(Array.isArray(data?.queue) ? data.queue : []);

  const sectionLabel =
    theme.menuItems.find((m) => m.href === `/${vertical}/${section}`)?.label ||
    section.replace(/-/g, ' ').toUpperCase();

  async function handleSubmitInquiry(
    e: React.FormEvent,
    kind:
      | 'inquiry'
      | 'software'
      | 'rent'
      | 'repair'
      | 'solar'
      | 'site-visit'
      | 'videography'
      | 'car'
      | 'electronics-order',
    extra: Record<string, unknown> = {},
  ) {
    e.preventDefault();
    setSubmitting(true);
    setToast('');
    try {
      if (kind === 'software') {
        await verticalsService.submitSoftwareInquiry({
          clientName: formState.name,
          clientPhone: formState.phone,
          clientEmail: formState.email,
          address: formState.location,
          projectType: formState.selection || sectionLabel,
          requirements: formState.notes || `Requested from ${theme.brandName} (${sectionLabel})`,
        });
      } else if (kind === 'rent') {
        await verticalsService.applyOnlineRent({
          floorName: (extra.floorName as string) || 'Preferred Floor',
          hallTitle: (extra.hallTitle as string) || formState.selection || 'Commercial Office Suite',
          applicantName: formState.name,
          phone: formState.phone,
          email: formState.email,
          moveInDate: formState.date,
          businessPurpose: formState.notes,
        });
      } else if (kind === 'repair') {
        await verticalsOpsService.submitPublicRepair({
          customerName: formState.name,
          customerPhone: formState.phone,
          applianceType: formState.selection || 'Split AC / Inverter',
          issueDescription: formState.notes,
        });
      } else if (kind === 'solar') {
        await verticalsOpsService.submitPublicSolarSurvey({
          customerName: formState.name,
          customerPhone: formState.phone,
          capacityKw: solarKw,
          roofAddress: formState.location || KASHI_HQ.shortAddress,
        });
      } else if (kind === 'site-visit') {
        await verticalsOpsService.submitPublicSiteVisit({
          customerName: formState.name,
          customerPhone: formState.phone,
          siteLocation: formState.location,
          visitDate: formState.date,
          notes: formState.notes,
        });
      } else if (kind === 'videography') {
        await verticalsOpsService.bookPublicVideography({
          customerName: formState.name,
          customerPhone: formState.phone,
          packageName: formState.selection || 'Cinema 4K Package',
          eventDate: formState.date,
          venue: formState.location || 'Varanasi',
          totalAmount: parseSafeNumber(extra.totalAmount),
        });
      } else if (kind === 'car') {
        await verticalsOpsService.bookPublicVehicle({
          customerName: formState.name,
          customerPhone: formState.phone,
          eventDate: formState.date,
          pickupLocation: formState.location || KASHI_HQ.shortAddress,
          dropLocation: formState.notes || 'Wedding Venue',
          vehicleIds: selectedCarIds.length > 0 ? selectedCarIds : (extra.vehicleIds as string[]) || [],
          totalAmount: parseSafeNumber(extra.totalAmount),
        });
      } else if (kind === 'electronics-order') {
        await verticalsOpsService.placePublicElectronicsOrder({
          customerName: formState.name,
          customerPhone: formState.phone,
          deliveryAddress: formState.location || 'Pickup at Nai Bazzar Sarnath Showroom',
          items: [
            {
              productId: extra.productId,
              name: formState.selection || 'Electronics Item',
              qty: 1,
              price: parseSafeNumber(extra.unitPrice),
            },
          ],
          totalAmount: parseSafeNumber(extra.unitPrice),
        });
      } else {
        await publicService.createInquiry({
          customerName: formState.name,
          customerPhone: formState.phone,
          customerEmail: formState.email,
          address: formState.location,
          serviceType: vertical,
          serviceName: `${theme.brandName} — ${formState.selection || sectionLabel}`,
          notes: `${formState.date ? `Date: ${formState.date}. ` : ''}${formState.location ? `Location: ${formState.location}. ` : ''}${formState.notes}`,
        });
      }
      setToast(`Confirmed! Your request with ${theme.brandName} has been synced to our Admin Desk.`);
      setFormState({ ...formState, notes: '', selection: '' });
      setApplyHall(null);
    } catch (err: any) {
      setToast(err?.message || 'Could not submit request right now. Please call +91 76519 72973.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls =
    'w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#09090B] outline-none focus:border-[#09090B]';

  const mediaGalleryList: MediaGalleryItem[] = useMemo(() => {
    const raw = Array.isArray(data?.media) ? data.media : [];
    if (raw.length > 0) {
      return raw.map((m: any, i: number) => ({
        id: m.id || `m-${i}`,
        mediaType: m.mediaType || 'PHOTO',
        category: m.category || theme.brandName,
        title: m.title || 'Studio Highlight',
        url: m.url,
        notes: m.notes,
      }));
    }
    if (vertical === 'golden-beauty') {
      return DEFAULT_PARLOUR_MEDIA_ITEMS;
    }
    return DEFAULT_EVENT_MEDIA_ITEMS;
  }, [data?.media, theme.brandName, vertical]);

  // Derived EMI numbers
  const plotSqYd = Math.round((emiPlotSqFt / 9) * 10) / 10;
  const totalPlotValue = Math.round(plotSqYd * emiRateSqYd);
  const downPayment = Math.round((totalPlotValue * emiDownPct) / 100);
  const loanPrincipal = Math.max(0, totalPlotValue - downPayment);
  const monthlyEmi = emiMonths > 0 ? Math.round(loanPrincipal / emiMonths) : 0;

  // Derived Bijli meter numbers
  const unitsConsumed = Math.max(0, currReading - prevReading);
  const bijliTotal = Math.round(unitsConsumed * unitRate + fixedCharge);

  // Derived Solar subsidy estimate
  const monthlySolarUnits = solarKw * 125;
  const monthlySolarSavings = monthlySolarUnits * 8;
  const centralSubsidy = solarKw >= 3 ? 78000 : solarKw === 2 ? 60000 : 30000;

  return (
    <div className="min-h-screen pb-24 lg:pb-14 text-[#09090B]" style={{ background: theme.canvasBgHex }}>
      {/* Compact Sub-Page Banner Strip */}
      <section className="relative overflow-hidden text-white" style={{ background: theme.heroGradient }}>
        <div className="kashi-container relative z-10 py-4 sm:py-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-white/75">
                <Link href="/" className="text-white/75 hover:text-white no-underline">Hub</Link>
                <span>/</span>
                <Link href={theme.basePath} className="text-white/90 hover:text-white no-underline">{theme.brandName}</Link>
                <span>/</span>
                <span className="text-white">{sectionLabel}</span>
              </div>
              <h1 className="font-display mt-1 text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white m-0">
                {sectionLabel}
              </h1>
            </div>

            <Link
              href={theme.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white no-underline shadow-md transition hover:opacity-90"
              style={{ background: theme.accentHex }}
            >
              <Calendar size={13} /> {theme.ctaLabel} <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {theme.menuItems.map((m) => {
              const active = m.href === `/${vertical}/${section}`;
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  className={`rounded-lg px-3 py-1.5 text-[11.5px] font-bold no-underline transition ${
                    active ? 'bg-white text-[#09090B] shadow-sm' : 'kashi-glass-dark text-white hover:bg-white/20'
                  }`}
                >
                  {m.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="kashi-container pt-8 space-y-8">
        {toast && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-900">
            <span className="flex items-center gap-2"><CheckCircle2 size={16} /> {toast}</span>
            <button type="button" onClick={() => setToast('')} className="bg-transparent border-0 text-emerald-900 font-bold cursor-pointer">✕</button>
          </div>
        )}

        {/* ==================== 1. GOLDEN BEAUTY PARLOUR & ACADEMY ==================== */}
        {vertical === 'golden-beauty' && section === 'services' && (() => {
          const allSrvs: any[] = data?.services || [];
          const catNames = Array.from(new Set(allSrvs.map((s) => s.category?.name).filter(Boolean))) as string[];
          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFilterKey('ALL')}
                    className={`rounded-xl px-4 py-2 text-xs font-bold border cursor-pointer transition ${
                      filterKey === 'ALL' ? 'text-white border-transparent' : 'bg-white text-[#09090B] border-zinc-200'
                    }`}
                    style={filterKey === 'ALL' ? { background: theme.accentHex } : undefined}
                  >
                    All Treatments ({allSrvs.length})
                  </button>
                  {catNames.map((cn) => (
                    <button
                      key={cn}
                      type="button"
                      onClick={() => setFilterKey(cn)}
                      className={`rounded-xl px-4 py-2 text-xs font-bold border cursor-pointer transition ${
                        filterKey === cn ? 'text-white border-transparent' : 'bg-white text-[#09090B] border-zinc-200'
                      }`}
                      style={filterKey === cn ? { background: theme.accentHex } : undefined}
                    >
                      {cn}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setFilterKey('HOME')}
                    className={`rounded-xl px-4 py-2 text-xs font-bold border cursor-pointer transition ${
                      filterKey === 'HOME' ? 'text-white border-transparent' : 'bg-white text-[#09090B] border-zinc-200'
                    }`}
                    style={filterKey === 'HOME' ? { background: theme.accentHex } : undefined}
                  >
                    Doorstep Home Visit
                  </button>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search bridal, U-cut, massage, nail, lens..."
                    className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {allSrvs
                  .filter((s: any) => {
                    const okMode =
                      filterKey === 'ALL'
                        ? true
                        : filterKey === 'HOME'
                          ? Boolean(s.homeServiceAllowed)
                          : s.category?.name === filterKey;
                    const q = search.trim().toLowerCase();
                    return (
                      okMode &&
                      (!q ||
                        s.name.toLowerCase().includes(q) ||
                        (s.description || '').toLowerCase().includes(q) ||
                        (s.category?.name || '').toLowerCase().includes(q))
                    );
                  })
                  .map((s: any) => {
                    const pr = resolveServicePricing(s.price, s.discountPrice);
                    const srvOpts: any[] = Array.isArray(s.options) ? s.options : [];
                    return (
                      <div key={s.id} className="flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-xs transition hover:-translate-y-0.5" style={{ borderColor: theme.borderTintHex }}>
                        <div>
                          <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                            <img src={s.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l'} alt={s.name} className="h-full w-full object-cover" />
                            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                              <span className="rounded-full bg-white/95 px-2.5 py-0.5" style={{ color: theme.badgeTextHex }}>{s.category?.name || 'Salon Treatment'}</span>
                              <div className="flex items-center gap-1">
                                {pr.hasDiscount && <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-white">Save {pr.savingsPercent}%</span>}
                                {s.homeServiceAllowed && <span className="rounded-full bg-[#09090B]/90 px-2 py-0.5 text-white">Home Visit</span>}
                              </div>
                            </div>
                          </div>
                          <div className="p-5 pb-0">
                            <h3 className="font-display text-lg font-bold text-[#09090B] m-0">{s.name}</h3>
                            <p className="mt-1.5 text-xs text-zinc-600 m-0">{s.description || 'Sterilized luxury cosmetology ritual.'}</p>
                            {Array.isArray(s.features) && s.features.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {s.features.slice(0, 3).map((ft: string) => (
                                  <span key={ft} className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">✓ {ft}</span>
                                ))}
                              </div>
                            )}
                            {srvOpts.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {srvOpts.slice(0, 3).map((o: any, idx: number) => (
                                  <span key={o.id || idx} className="rounded-md bg-rose-50 border border-rose-200/70 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                                    {o.name}{Number(o.price) > 0 ? ` • ₹${Number(o.price).toLocaleString('en-IN')}` : ''}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mx-5 mb-5 mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                          <div>
                            <PriceCutDisplay price={s.price} discountPrice={s.discountPrice} align="left" size="lg" emptyLabel="Custom Consultation" />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500"><Clock size={12} /> {s.durationMinutes || 45}m</span>
                            <button
                              type="button"
                              onClick={() =>
                                setTarget({
                                  serviceType: 'parlour',
                                  title: s.name,
                                  subtitle: s.category?.name || 'Golden Beauty Studio Service',
                                  priceLabel: pr.finalLabel ? `${pr.finalLabel}${pr.regularLabel ? ` (MRP ${pr.regularLabel})` : ''} (${s.durationMinutes || 45} min)` : `${s.durationMinutes || 45} min`,
                                  approxTime: `Approx. ${s.durationMinutes || 45} mins`,
                                  serviceMode: s.homeServiceAllowed ? 'In-Salon Studio & Home Visit' : 'In-Salon Studio',
                                  productsUsed: s.productsUsed || 'Authentic Salon-Grade Kits & Sterilized Tools',
                                  whatWeDo: s.highlights || undefined,
                                  details: s.description || 'Sterilized luxury cosmetology ritual.',
                                  imageUrl: s.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l',
                                  specs:
                                    srvOpts.length > 0
                                      ? [...srvOpts.map((o: any) => `${o.name}${Number(o.price) > 0 ? `: ₹${Number(o.price).toLocaleString('en-IN')}` : ''}`), ...(s.features || [])]
                                      : Array.isArray(s.features) && s.features.length
                                        ? s.features
                                        : ['In-Salon Studio', 'Sterile Single-Use Kit'],
                                })
                              }
                              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-50"
                            >
                              Details
                            </button>
                            <Link href="/book" className="rounded-lg px-3 py-1.5 text-xs font-bold text-white no-underline" style={{ background: theme.accentHex }}>
                              Book
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </>
          );
        })()}

        {vertical === 'golden-beauty' && section === 'packages' && (
          <div className="space-y-8">
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {(data?.packages || []).map((pkg: any) => {
                const pr = resolveServicePricing(pkg.price, pkg.discountPrice, pkg.originalPrice);
                const incServices: any[] = Array.isArray(pkg.includedServices) ? pkg.includedServices : [];
                const pkgOpts: any[] = Array.isArray(pkg.priceOptions) ? pkg.priceOptions : [];
                const pkgFeatures: string[] = Array.isArray(pkg.features) ? pkg.features : [];
                return (
                  <div key={pkg.id} className="flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-sm" style={{ borderColor: theme.borderTintHex }}>
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                        <img src={pkg.imageUrl || '/images/promo-presenter.jpg'} alt={pkg.name} className="h-full w-full object-cover" />
                        <span className="absolute top-3 left-3 inline-flex rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase text-white" style={{ background: theme.accentHex }}>
                          Signature Package
                        </span>
                      </div>
                      <div className="p-6 pb-0">
                        <h3 className="font-display text-xl font-bold text-[#09090B] m-0">{pkg.name}</h3>
                        <p className="mt-1.5 text-xs text-zinc-600 m-0">{pkg.description}</p>
                        {incServices.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {incServices.map((srv: any) => (
                              <span key={srv.id} className="rounded-md bg-indigo-50 border border-indigo-200/70 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                                {srv.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="mx-6 mb-6 mt-5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-4">
                      <div>
                        <PriceCutDisplay price={pkg.price} discountPrice={pkg.discountPrice} originalPrice={pkg.originalPrice} align="left" size="lg" emptyLabel="Bridal Desk Quote" />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setTarget({
                              serviceType: 'parlour',
                              title: pkg.name,
                              subtitle: 'Bridal & Glam Combo Package',
                              priceLabel: pr.finalLabel || 'Bridal Desk Quote',
                              approxTime: `Approx. ${pkg.durationMinutes || 240} mins • Valid ${pkg.validityDays || 90} days`,
                              serviceMode: pkg.homeServiceAllowed ? 'Bridal Suite & Home Visit' : 'Luxury Bridal Suite',
                              productsUsed: Array.isArray(pkg.products) && pkg.products.length ? pkg.products.join(', ') : 'MAC Studio Fix HD, Temptu Airbrush & O3+ 24K Gold',
                              details: pkg.description,
                              imageUrl: pkg.imageUrl || '/images/promo-presenter.jpg',
                              specs:
                                pkgOpts.length > 0 || incServices.length > 0 || pkgFeatures.length > 0
                                  ? [
                                      ...incServices.map((s: any) => `Includes: ${s.name}`),
                                      ...pkgOpts.map((o: any) => `${o.name}${Number(o.price) > 0 ? ` — ₹${Number(o.price).toLocaleString('en-IN')}` : ''}`),
                                      ...pkgFeatures,
                                    ]
                                  : ['Pre-Bridal Consultation', 'Full Trial Hair & Draping', 'Touch-Up Finishing Kit'],
                            })
                          }
                          className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer"
                        >
                          Details
                        </button>
                        <Link href="/book" className="rounded-xl px-4 py-2 text-xs font-bold text-white no-underline" style={{ background: theme.accentHex }}>
                          Reserve
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {(data?.offers || []).length > 0 && (
              <div className="rounded-3xl border bg-white p-6" style={{ borderColor: theme.borderTintHex }}>
                <h2 className="font-display text-xl font-bold text-[#09090B] m-0">Active Studio Offers &amp; Privileges</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {data.offers.map((o: any) => (
                    <div key={o.id} className="rounded-2xl border p-4" style={{ borderColor: theme.borderTintHex, background: theme.headerSurfaceHex }}>
                      <div className="text-sm font-extrabold text-[#09090B]">{o.name}</div>
                      <p className="mt-1 text-xs text-zinc-600 m-0">{o.description}</p>
                      {parseSafeNumber(o.discountValue) > 0 && (
                        <div className="mt-2 inline-block rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold text-white" style={{ background: theme.accentHex }}>
                          {o.discountType === 'percentage' ? `${parseSafeNumber(o.discountValue)}% OFF` : `Flat ₹${parseSafeNumber(o.discountValue)} OFF`}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {vertical === 'golden-beauty' && section === 'academy' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Accredited Beauty Academy Courses</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {(data?.courses || []).filter((c: any) => c.vertical === 'PARLOUR' || !c.vertical).map((c: any) => (
                  <div key={c.id} className="rounded-2xl border bg-white p-5 shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                    <div className="flex items-center justify-between text-[11px] font-bold" style={{ color: theme.badgeTextHex }}>
                      <span><GraduationCap size={13} className="inline mr-1" /> Certified Diploma</span>
                      <span>{c.duration} {c.durationUnit || 'Months'}</span>
                    </div>
                    <h3 className="font-display mt-2 text-lg font-bold text-[#09090B] m-0">{c.name}</h3>
                    <p className="mt-1.5 text-xs text-zinc-600 m-0">{c.description || 'Hands-on live client practicum & certification.'}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                      {formatOptionalPrice(c.fee) ? <span className="mono-num text-base font-extrabold text-[#09090B]">{formatOptionalPrice(c.fee)}</span> : <span className="text-xs font-semibold text-zinc-500">Ask Fee Structure</span>}
                      <button type="button" onClick={() => setFormState({ ...formState, selection: c.name })} className="rounded-lg px-3 py-1.5 text-xs font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
                        Select Course
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5">
              <form onSubmit={(e) => handleSubmitInquiry(e, 'inquiry')} className="rounded-3xl border bg-white p-6 shadow-md space-y-3" style={{ borderColor: theme.borderTintHex }}>
                <h3 className="font-display text-lg font-bold text-[#09090B] m-0">Academy Admission Inquiry</h3>
                <p className="text-xs text-zinc-600 m-0">Syncs directly with Golden Beauty Academy Counseling Desk ({KASHI_HQ.shortAddress}).</p>
                <input required placeholder="Student Full Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
                <input required placeholder="WhatsApp / Mobile Number *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
                <input required placeholder="Full Address * (Area, City, PIN)" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
                <input placeholder="Selected Course (e.g. Pro Bridal Makeup)" value={formState.selection} onChange={(e) => setFormState({ ...formState, selection: e.target.value })} className={inputCls} />
                <textarea rows={3} placeholder="Preferred batch timing or questions..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
                <button type="submit" disabled={submitting} className="w-full rounded-xl py-3 text-xs font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
                  {submitting ? 'Submitting...' : 'Apply for Academy Seat'}
                </button>
              </form>
            </div>
          </div>
        )}

        {vertical === 'golden-beauty' && section === 'gallery' && (
          <div className="space-y-8">
            <div className="rounded-3xl border bg-white p-6" style={{ borderColor: theme.borderTintHex }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#09090B] m-0 flex items-center gap-2"><Tv size={18} /> Live Studio Chair Queue</h2>
                  <p className="text-xs text-zinc-600 m-0">Real-time active appointments & chair tokens synced from salon API.</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const r = await publicService.getLiveQueue();
                    setLiveQueue(Array.isArray(r.data) ? r.data : []);
                  }}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-white border-0 cursor-pointer"
                  style={{ background: theme.accentHex }}
                >
                  Refresh Live Tokens
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {liveQueue.length === 0 ? (
                  <p className="text-xs text-zinc-500 sm:col-span-4">No active walk-in queue right now — book a priority slot anytime!</p>
                ) : (
                  liveQueue.slice(0, 8).map((q: any) => (
                    <div key={q.id} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                      <div className="text-xs font-black text-[#09090B]">{q.tokenDisplay || `Token #${q.tokenNumber}`}</div>
                      <div className="text-[11px] text-zinc-600">{q.customerName || 'Guest'} • {q.status}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <MediaGalleryShowcase items={mediaGalleryList} />
          </div>
        )}

        {/* ==================== 2. JAY GURUDEV EVENTS ==================== */}
        {vertical === 'events' && (section === 'packages' || section === 'services') && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {(data?.catalog || [])
              .filter((c: any) => (section === 'packages' ? c.itemType === 'PACKAGE' : c.itemType !== 'PACKAGE'))
              .map((item: any) => {
                const price = formatOptionalPrice(item.finalPrice, item.rate);
                return (
                  <div key={item.id} className="flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                        <img src={item.imageUrl || '/images/events/aadiyogi_day_stage.jpg'} alt={item.name} className="h-full w-full object-cover" />
                        <span className="absolute top-3 left-3 inline-block rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase text-white" style={{ background: theme.accentHex }}>
                          {item.categoryName || sectionLabel}
                        </span>
                      </div>
                      <div className="p-6 pb-0">
                        <h3 className="font-display text-lg font-bold text-[#09090B] m-0">{item.name}</h3>
                        <p className="mt-1.5 text-xs text-zinc-600 m-0">{item.description}</p>
                      </div>
                    </div>
                    <div className="mx-6 mb-6 mt-5 flex items-center justify-between border-t border-zinc-100 pt-3">
                      {price ? <span className="mono-num text-lg font-black text-[#09090B]">{price}</span> : <span className="text-xs font-semibold text-zinc-500">Custom Venue Quote</span>}
                      <button
                        type="button"
                        onClick={() =>
                          setTarget({
                            serviceType: 'events',
                            title: item.name,
                            subtitle: item.categoryName,
                            priceLabel: price || 'Custom Consultation',
                            approxTime: `Setup Time: ${item.setupTime || '4–6 Hours'}`,
                            serviceMode: item.crewSize || 'Dedicated In-House Event Crew',
                            productsUsed: 'Structural Truss, Fresh Floral, Cold Pyro SFX & Audio Rigs',
                            details: item.description,
                            imageUrl: item.imageUrl || '/images/events/aadiyogi_day_stage.jpg',
                            specs: item.features,
                          })
                        }
                        className="rounded-xl px-4 py-2 text-xs font-bold text-white border-0 cursor-pointer"
                        style={{ background: theme.accentHex }}
                      >
                        Details &amp; Book
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {vertical === 'events' && section === 'gallery' && <MediaGalleryShowcase items={mediaGalleryList} />}

        {vertical === 'events' && section === 'book' && (
          <form onSubmit={(e) => handleSubmitInquiry(e, 'inquiry')} className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-4" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Reserve Jay Gurudev Event Date</h2>
            <p className="text-xs text-zinc-600 m-0">Direct coordination from Head Office ({KASHI_HQ.shortAddress}) for stages, mandaps, sound &amp; crew.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Full Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="Mobile / WhatsApp *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="date" required value={formState.date} onChange={(e) => setFormState({ ...formState, date: e.target.value })} className={inputCls} />
              <input required placeholder="Venue / Wedding Lawn Address *" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
            </div>
            <input placeholder="Preferred Theme (e.g. Aadiyogi Stage, Crystal Mandap, DJ Night)" value={formState.selection} onChange={(e) => setFormState({ ...formState, selection: e.target.value })} className={inputCls} />
            <textarea rows={3} placeholder="Guest count, sound/SFX requirements & notes..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
            <button type="submit" disabled={submitting} className="w-full rounded-xl py-3.5 text-sm font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
              {submitting ? 'Confirming...' : 'Submit Event Date Request'}
            </button>
          </form>
        )}

        {/* ==================== 3. PLOTTING & LANDS ==================== */}
        {vertical === 'plotting' && section === 'colonies' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {['ALL', 'AVAILABLE', 'BOOKED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterKey(st)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold border cursor-pointer ${
                    filterKey === st ? 'text-white border-transparent' : 'bg-white text-[#09090B] border-zinc-200'
                  }`}
                  style={filterKey === st ? { background: theme.accentHex } : undefined}
                >
                  {st} Plots
                </button>
              ))}
            </div>
            {(data?.colonies || []).map((col: any) => (
              <div key={col.id} className="rounded-3xl border bg-white p-6 shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#09090B] m-0">{col.name}</h3>
                    <p className="text-xs text-zinc-600 m-0"><MapPin size={12} className="inline mr-1" /> {col.location}</p>
                  </div>
                  {formatOptionalPrice(col.pricePerSqYd) && (
                    <span className="rounded-xl px-4 py-2 text-xs font-extrabold text-white" style={{ background: theme.accentHex }}>
                      {formatOptionalPrice(col.pricePerSqYd)} / Sq.Yd
                    </span>
                  )}
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {(col.plots || [])
                    .filter((p: any) => filterKey === 'ALL' || p.status === filterKey)
                    .map((plot: any) => (
                      <div key={plot.id} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                        <div className="flex items-center justify-between font-bold text-sm">
                          <span>Plot #{plot.number}</span>
                          <span className="rounded-full bg-white border border-zinc-200 px-2.5 py-0.5 text-[10px]">{plot.status}</span>
                        </div>
                        <p className="mt-1.5 text-xs text-zinc-600 m-0">{plot.sizeSqFt} Sq.Ft ({plot.biswa} Biswa) • {plot.facing} • {plot.roadWidth}</p>
                        <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-3">
                          {formatOptionalPrice(plot.price) ? <strong className="mono-num text-sm">{formatOptionalPrice(plot.price)}</strong> : <span className="text-xs text-zinc-500">Ask Registry Desk</span>}
                          <button
                            type="button"
                            onClick={() =>
                              setTarget({
                                serviceType: 'plotting',
                                title: `Plot #${plot.number} — ${col.name}`,
                                subtitle: col.location,
                                priceLabel: formatOptionalPrice(plot.price) || 'On Site Inspection',
                                details: `Facing ${plot.facing}, Road ${plot.roadWidth}, Dimensions ${plot.dimensions || 'Standard'}.`,
                              })
                            }
                            className="rounded-lg px-3 py-1.5 text-xs font-bold text-white border-0 cursor-pointer"
                            style={{ background: theme.accentHex }}
                          >
                            Book / Hold Plot
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {vertical === 'plotting' && section === 'calculator' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-3xl border bg-white p-6 space-y-4 shadow-sm" style={{ borderColor: theme.borderTintHex }}>
              <h2 className="font-display text-xl font-bold text-[#09090B] m-0 flex items-center gap-2"><Calculator size={18} /> Freehold Plot EMI &amp; Registry Estimator</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-bold text-zinc-600 block mb-1">Plot Area (Sq.Ft)</label>
                  <input type="number" min={400} step={50} value={emiPlotSqFt} onChange={(e) => setEmiPlotSqFt(Number(e.target.value) || 0)} className={inputCls} />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-zinc-600 block mb-1">Colony Rate (₹ / Sq.Yd)</label>
                  <input type="number" min={500} step={100} value={emiRateSqYd} onChange={(e) => setEmiRateSqYd(Number(e.target.value) || 0)} className={inputCls} />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-zinc-600 block mb-1">Booking Down Payment ({emiDownPct}%)</label>
                  <input type="range" min={10} max={70} value={emiDownPct} onChange={(e) => setEmiDownPct(Number(e.target.value))} className="w-full" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-zinc-600 block mb-1">Installment Tenure ({emiMonths} Months)</label>
                  <input type="range" min={6} max={60} step={6} value={emiMonths} onChange={(e) => setEmiMonths(Number(e.target.value))} className="w-full" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border p-4" style={{ borderColor: theme.borderTintHex, background: theme.canvasBgHex }}>
                <div>
                  <span className="text-[11px] font-bold text-zinc-500">Total Plot Value</span>
                  <div className="mono-num text-lg font-black text-[#09090B]">₹{totalPlotValue.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-zinc-500">Down Payment</span>
                  <div className="mono-num text-lg font-black text-[#09090B]">₹{downPayment.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-zinc-500">Estimated Monthly EMI</span>
                  <div className="mono-num text-lg font-black" style={{ color: theme.accentHex }}>₹{monthlyEmi.toLocaleString('en-IN')}/mo</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl border bg-white p-6 space-y-3" style={{ borderColor: theme.borderTintHex }}>
              <h3 className="font-display text-lg font-bold text-[#09090B] m-0">Registry &amp; Verification Checklist</h3>
              {[
                'Khatauni & 12-Year Chain Deed Verification Included',
                'Immediate Possession & Boundary Demarcation Available',
                '25ft – 40ft Concrete Internal Roads + Drainage + Electricity',
                `Complimentary Site Cab Visit from ${KASHI_HQ.shortAddress}`,
              ].map((pt) => (
                <div key={pt} className="flex items-start gap-2 text-xs text-zinc-700">
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" style={{ color: theme.accentHex }} />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {vertical === 'plotting' && section === 'visit' && (
          <form onSubmit={(e) => handleSubmitInquiry(e, 'inquiry')} className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-4" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Schedule Complimentary Colony Cab Visit</h2>
            <p className="text-xs text-zinc-600 m-0">Pickup arranged from Head Office ({KASHI_HQ.shortAddress}) • Call {KASHI_HQ.phoneDisplay}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Full Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="Mobile / WhatsApp *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="date" value={formState.date} onChange={(e) => setFormState({ ...formState, date: e.target.value })} className={inputCls} />
              <input placeholder="Preferred Budget / Area (Sq.Ft)" value={formState.selection} onChange={(e) => setFormState({ ...formState, selection: e.target.value })} className={inputCls} />
            </div>
            <input required placeholder="Your Full Pickup Address * (Street, Landmark, City)" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
            <textarea rows={3} placeholder="Pickup point or specific colony questions..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
            <button type="submit" disabled={submitting} className="w-full rounded-xl py-3.5 text-sm font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
              {submitting ? 'Scheduling...' : 'Confirm Site Cab Visit'}
            </button>
          </form>
        )}

        {/* ==================== 4. OFFICE RENT & BIJLI METER ==================== */}
        {vertical === 'rent' && section === 'spaces' && (
          <div className="space-y-6">
            {(data?.floors || []).map((floor: any) => (
              <div key={floor.id} className="rounded-3xl border bg-white p-6 shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">{floor.code}</span>
                    <h3 className="font-display text-xl font-bold text-[#09090B] m-0">{floor.name}</h3>
                  </div>
                  <span className="rounded-xl px-4 py-2 text-xs font-bold text-white" style={{ background: theme.accentHex }}>
                    {floor.totalAreaSqFt} Sq.Ft Floorplate
                  </span>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {(floor.halls || []).map((hall: any) => (
                    <div key={hall.id} className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                          <span>{hall.floorName || floor.name} • {hall.lengthFt && hall.widthFt ? `${hall.lengthFt}×${hall.widthFt} Ft (${hall.totalCarpetSqFt} Sq.Ft)` : `${hall.totalCarpetSqFt} Sq.Ft Carpet`}</span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${hall.status === 'AVAILABLE_FOR_LEASE' ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-900 border border-amber-300'}`}>
                            {hall.status === 'AVAILABLE_FOR_LEASE' ? 'AVAILABLE NOW' : hall.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <h4 className="mt-2 text-base font-extrabold text-[#09090B] m-0">{hall.title}</h4>
                        <p className="mt-1 text-xs text-zinc-600 m-0">Road/Disha: {hall.locationSpecs || 'Main Commercial Road'}</p>
                        {hall.landmark && <p className="mt-0.5 text-[11px] font-semibold text-zinc-600 m-0">Landmark: {hall.landmark}</p>}
                        {hall.contactPerson && <p className="mt-0.5 text-[11px] font-semibold text-[#09090B] m-0">Owner: {hall.contactPerson}</p>}
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3">
                        <div>
                          {formatOptionalPrice(hall.monthlyRent) ? <div className="mono-num font-extrabold text-base">{formatOptionalPrice(hall.monthlyRent)}/mo</div> : <div className="text-xs text-zinc-500">Custom Lease</div>}
                          {formatOptionalPrice(hall.securityDeposit) && <div className="text-[11px] text-zinc-500">Deposit {formatOptionalPrice(hall.securityDeposit)}</div>}
                        </div>
                        <button type="button" onClick={() => setApplyHall({ floorName: floor.name, hall })} className="rounded-xl px-4 py-2 text-xs font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
                          Rent Online
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {vertical === 'rent' && section === 'bijli-meter' && (
          <div className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-5" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0 flex items-center gap-2"><Zap size={20} style={{ color: theme.accentHex }} /> Digital Bijli Sub-Meter Calculator</h2>
            <p className="text-xs text-zinc-600 m-0">Calculated directly at Admin Master Tariff: <strong>₹{unitRate}/Unit</strong> + Monthly Fixed Charge <strong>₹{fixedCharge}</strong>.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-bold text-zinc-600 block mb-1">Old Meter Reading (kWh)</label>
                <input type="number" min={0} value={prevReading} onChange={(e) => setPrevReading(Number(e.target.value) || 0)} className={inputCls} />
              </div>
              <div>
                <label className="text-[11px] font-bold text-zinc-600 block mb-1">New Meter Reading (kWh)</label>
                <input type="number" min={0} value={currReading} onChange={(e) => setCurrReading(Number(e.target.value) || 0)} className={inputCls} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border p-4" style={{ borderColor: theme.borderTintHex, background: theme.canvasBgHex }}>
              <div>
                <span className="text-[11px] font-bold text-zinc-500">Total Consumed Units</span>
                <div className="mono-num text-xl font-black text-[#09090B]">{unitsConsumed} kWh</div>
              </div>
              <div>
                <span className="text-[11px] font-bold text-zinc-500">Rate / Unit</span>
                <div className="mono-num text-xl font-black text-[#09090B]">₹{unitRate}</div>
              </div>
              <div>
                <span className="text-[11px] font-bold text-zinc-500">Total Monthly Bijli Bill</span>
                <div className="mono-num text-xl font-black" style={{ color: theme.accentHex }}>₹{bijliTotal.toLocaleString('en-IN')}</div>
              </div>
            </div>
          </div>
        )}

        {vertical === 'rent' && section === 'apply' && (
          <form onSubmit={(e) => handleSubmitInquiry(e, 'rent')} className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-4" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Online Office / Showroom Lease Application</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Applicant / Company Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="Mobile Number *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="email" placeholder="Email Address" value={formState.email} onChange={(e) => setFormState({ ...formState, email: e.target.value })} className={inputCls} />
              <input type="date" value={formState.date} onChange={(e) => setFormState({ ...formState, date: e.target.value })} className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Full Address * (City, Area, PIN)" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
              <input placeholder="Preferred Office / Floor Suite (e.g. Ground Showroom)" value={formState.selection} onChange={(e) => setFormState({ ...formState, selection: e.target.value })} className={inputCls} />
            </div>
            <textarea rows={3} placeholder="Business nature, SqFt needed & power load requirement..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
            <button type="submit" disabled={submitting} className="w-full rounded-xl py-3.5 text-sm font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
              {submitting ? 'Submitting...' : 'Submit Online Rent Application'}
            </button>
          </form>
        )}

        {/* ==================== 5. RB SOFTWARE & ACADEMY ==================== */}
        {vertical === 'software' && section === 'projects' && (
          <div className="grid gap-5 md:grid-cols-2">
            {(data?.overview?.projects || []).map((proj: any) => {
              const rawUrl = String(proj.redirectUrl || proj.domainName || '').trim();
              const liveUrl = rawUrl
                ? /^https?:\/\//i.test(rawUrl) || rawUrl.startsWith('/')
                  ? rawUrl
                  : `https://${rawUrl}`
                : undefined;
              const domainLabel =
                proj.domainName || (liveUrl ? liveUrl.replace(/^https?:\/\//i, '').replace(/\/.*$/, '') : '');
              const openProjectModal = () => {
                const metaChips: Array<{ label: string; value: string }> = [];
                if (proj.domainName) metaChips.push({ label: 'Live Domain', value: proj.domainName });
                if (proj.licenseType) metaChips.push({ label: 'License Model', value: proj.licenseType });
                if (proj.hostingProvider) metaChips.push({ label: 'UI & Cloud Stack', value: proj.hostingProvider });
                if (Number(proj.amcFee || 0) > 0) {
                  metaChips.push({ label: 'Annual AMC / Cloud', value: formatOptionalPrice(proj.amcFee) || `₹${proj.amcFee}` });
                }
                setTarget({
                  serviceType: 'software',
                  title: proj.name,
                  subtitle: `${proj.categoryName || 'Enterprise SaaS'}${proj.clientIndustry ? ` • ${proj.clientIndustry}` : ''}`,
                  priceLabel: formatOptionalPrice(proj.price) || 'Custom SaaS Licensing',
                  approxTime: proj.licenseType || 'Live Ready-to-Deploy SaaS',
                  serviceMode: (proj.status || 'LIVE_PRODUCTION').replace(/_/g, ' '),
                  productsUsed: (proj.services || []).join(', ') || proj.hostingProvider || 'Next.js, NestJS & PostgreSQL',
                  details: proj.description,
                  metaChips: metaChips.length ? metaChips : undefined,
                  imageUrl: proj.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/0b23d99f-ccaa-4090-4530-c41c69d21f00/l',
                  externalLink: liveUrl,
                  externalLinkLabel: proj.domainName ? `Open Live Website (${proj.domainName})` : 'Open Live Project Website',
                  specs: Array.isArray(proj.features) && proj.features.length ? proj.features : proj.services,
                });
              };
              return (
                <div key={proj.id} className="flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                  <div>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={openProjectModal}
                      onKeyDown={(e) => e.key === 'Enter' && openProjectModal()}
                      className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100 cursor-pointer group"
                    >
                      <img src={proj.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/0b23d99f-ccaa-4090-4530-c41c69d21f00/l'} alt={proj.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-xs font-bold">
                        <span className="rounded-full px-3 py-0.5 text-[10px] text-white" style={{ background: theme.accentHex }}>
                          {proj.categoryName || 'SaaS'}
                        </span>
                        <span className="rounded-full bg-[#09090B]/85 px-2.5 py-0.5 text-[10px] text-white">
                          {(proj.status || 'LIVE_PRODUCTION').replace(/_/g, ' ')}
                        </span>
                      </div>
                      {domainLabel && (
                        <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-lg bg-[#09090B]/85 px-2.5 py-1 text-[10.5px] font-semibold text-white">
                          <Globe size={11} className="text-sky-400" /> {domainLabel}
                        </div>
                      )}
                    </div>
                    <div className="p-6 pb-0">
                      <button type="button" onClick={openProjectModal} className="border-0 bg-transparent p-0 text-left cursor-pointer">
                        <h3 className="font-display text-xl font-bold text-[#09090B] hover:text-indigo-700 m-0">{proj.name}</h3>
                      </button>
                      {proj.hostingProvider && <p className="mt-1 text-[11px] font-semibold text-indigo-700 m-0">{proj.hostingProvider}</p>}
                      <p className="mt-1.5 text-xs text-zinc-600 m-0">{proj.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(proj.services || []).map((t: string) => (
                          <span key={t} className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-semibold">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="m-6 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                    <span className="mono-num text-sm font-extrabold text-[#09090B]">
                      {formatOptionalPrice(proj.price) ? `Starts ${formatOptionalPrice(proj.price)}` : 'Custom SaaS Licensing'}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-indigo-600 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 no-underline hover:bg-indigo-600 hover:text-white transition"
                        >
                          Go to Live Site <ExternalLink size={12} />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={openProjectModal}
                        className="rounded-xl border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                        style={{ background: theme.accentHex }}
                      >
                        Details &amp; Book / Inquire
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {vertical === 'software' && section === 'services' && (
          <div className="grid gap-4 md:grid-cols-3">
            {(data?.overview?.services || []).map((srv: any) => (
              <div key={srv.id} className="flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                <div>
                  <img src={srv.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/0b23d99f-ccaa-4090-4530-c41c69d21f00/l'} alt={srv.name} className="aspect-[16/9] w-full object-cover" />
                  <div className="p-5 pb-0">
                    <span className="mono-num text-xs font-bold" style={{ color: theme.accentHex }}>{srv.priceRange || 'Custom SLA'}</span>
                    <h3 className="font-display mt-1.5 text-lg font-bold text-[#09090B] m-0">{srv.name}</h3>
                    <p className="mt-1.5 text-xs text-zinc-600 m-0">{srv.description}</p>
                  </div>
                </div>
                <div className="p-5 pt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTarget({
                        serviceType: 'software',
                        title: srv.name,
                        priceLabel: srv.priceRange || 'Custom SLA',
                        approxTime: srv.approxTime || '2–6 Weeks',
                        serviceMode: 'Dedicated RB Engineering Sprint',
                        productsUsed: srv.techStack || 'Next.js 15, NestJS, Prisma & PostgreSQL',
                        details: srv.description,
                        imageUrl: srv.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/0b23d99f-ccaa-4090-4530-c41c69d21f00/l',
                        specs: Array.isArray(srv.features) && srv.features.length ? srv.features : ['Figma Prototype', 'Clean Cloud Source Code', '90-Day SLA Support'],
                      })
                    }
                    className="flex-1 rounded-xl border border-zinc-300 bg-white py-2 text-xs font-bold text-[#09090B] cursor-pointer"
                  >
                    Details
                  </button>
                  <Link href="/software/quote" className="flex-1 inline-flex items-center justify-center rounded-xl py-2 text-xs font-bold text-white no-underline" style={{ background: theme.accentHex }}>
                    Scope Build <ArrowRight size={13} className="ml-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {vertical === 'software' && section === 'courses' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {(data?.courses || []).filter((c: any) => c.vertical !== 'PARLOUR').map((c: any) => (
                <div key={c.id} className="flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold" style={{ color: theme.accentHex }}>
                      <span><Code2 size={13} className="inline mr-1" /> Coding Cohort</span>
                      <span>{c.duration} {c.durationUnit || 'Months'}</span>
                    </div>
                    <h3 className="font-display mt-2 text-lg font-bold text-[#09090B] m-0">{c.name}</h3>
                    <p className="mt-1.5 text-xs text-zinc-600 m-0">{c.description || 'Live production Next.js, NestJS & PostgreSQL projects.'}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                    {formatOptionalPrice(c.fee) ? <strong className="mono-num text-base">{formatOptionalPrice(c.fee)}</strong> : <span className="text-xs text-zinc-500">Ask Fee</span>}
                    <button type="button" onClick={() => setFormState({ ...formState, selection: c.name })} className="rounded-lg px-3 py-1.5 text-xs font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
                      Enroll
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-5">
              <form onSubmit={(e) => handleSubmitInquiry(e, 'software')} className="rounded-3xl border bg-white p-6 shadow-md space-y-3" style={{ borderColor: theme.borderTintHex }}>
                <h3 className="font-display text-lg font-bold text-[#09090B] m-0">Computer Course &amp; Internship Registration</h3>
                <input required placeholder="Student Full Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
                <input required placeholder="Mobile / WhatsApp *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
                <input required placeholder="Full Address * (Locality, City, PIN)" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
                <input placeholder="Course / Internship Track *" value={formState.selection} onChange={(e) => setFormState({ ...formState, selection: e.target.value })} className={inputCls} />
                <textarea rows={3} placeholder="Current education (B.Tech, BCA, MCA, 12th) & notes..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
                <button type="submit" disabled={submitting} className="w-full rounded-xl py-3 text-xs font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
                  {submitting ? 'Submitting...' : 'Submit Batch Registration'}
                </button>
              </form>
            </div>
          </div>
        )}

        {vertical === 'software' && section === 'quote' && (
          <form onSubmit={(e) => handleSubmitInquiry(e, 'software')} className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-4" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Request Custom Software / App Proposal</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Your Name / Business Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="WhatsApp / Mobile *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="email" placeholder="Business Email" value={formState.email} onChange={(e) => setFormState({ ...formState, email: e.target.value })} className={inputCls} />
              <input required placeholder="Full Address * (Office / City / PIN)" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
            </div>
            <input placeholder="Solution Type (Web SaaS, Billing ERP, Android App, API Integration)" value={formState.selection} onChange={(e) => setFormState({ ...formState, selection: e.target.value })} className={inputCls} />
            <textarea rows={4} required placeholder="Describe core features, user roles & target launch timeline..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
            <button type="submit" disabled={submitting} className="w-full rounded-xl py-3.5 text-sm font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
              {submitting ? 'Sending...' : 'Request Architecture & Cost Proposal'}
            </button>
          </form>
        )}

        {/* ==================== 6. ELECTRONICS & SOLAR ==================== */}
        {vertical === 'electronics' && section === 'products' && (
          <ElectronicsStorefrontClient
            products={data?.overview?.products || []}
            onOpenRepair={() =>
              setTarget({
                serviceType: 'electronics',
                title: 'Appliance Repair Technician Dispatch',
                subtitle: 'AC, Inverter, TV, Fridge & Solar Service',
                priceLabel: 'Visit ₹199 (Adjusted in repair)',
                details: 'Book same-day doorstep repair from Kashi Electronics Desk, Nai Bazzar, Sarnath, Varanasi.',
              })
            }
            onOpenSolar={() =>
              setTarget({
                serviceType: 'electronics',
                title: 'Free Rooftop Solar & PM Subsidy Survey',
                subtitle: 'Up to ₹78,000 Govt Subsidy',
                priceLabel: 'Free Site Evaluation',
                details: 'Net-metering & hybrid rooftop solar load assessment for homes, clinics & commercial spaces.',
              })
            }
            onOpenInquiry={(t) => setTarget(t)}
            onOrderSuccess={(m) => setToast(m)}
          />
        )}

        {vertical === 'electronics' && section === 'repairs' && (
          <form onSubmit={(e) => handleSubmitInquiry(e, 'repair')} className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-4" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Book Technician Repair Job Card</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Customer Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="Mobile Number *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
            </div>
            <input required placeholder="Appliance Type (Split AC, Inverter, TV, Stabilizer, Solar)" value={formState.selection} onChange={(e) => setFormState({ ...formState, selection: e.target.value })} className={inputCls} />
            <textarea required rows={3} placeholder="Issue symptoms & address near Varanasi..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
            <button type="submit" disabled={submitting} className="w-full rounded-xl py-3.5 text-sm font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
              {submitting ? 'Creating Job Card...' : 'Generate Repair Job Card'}
            </button>
          </form>
        )}

        {vertical === 'electronics' && section === 'solar' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-3xl border bg-white p-6 space-y-4" style={{ borderColor: theme.borderTintHex }}>
              <h2 className="font-display text-xl font-bold text-[#09090B] m-0 flex items-center gap-2"><Sun size={18} style={{ color: theme.accentHex }} /> PM Surya Ghar Solar Calculator</h2>
              <div>
                <label className="text-xs font-bold text-zinc-600 block mb-2">System Capacity: {solarKw} kW</label>
                <input type="range" min={1} max={10} value={solarKw} onChange={(e) => setSolarKw(Number(e.target.value))} className="w-full" />
              </div>
              <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border p-4" style={{ borderColor: theme.borderTintHex, background: theme.canvasBgHex }}>
                <div><span className="text-[11px] font-bold text-zinc-500">Est. Units/Mo</span><div className="mono-num text-lg font-black">{monthlySolarUnits} kWh</div></div>
                <div><span className="text-[11px] font-bold text-zinc-500">Est. Savings/Mo</span><div className="mono-num text-lg font-black text-emerald-700">₹{monthlySolarSavings.toLocaleString('en-IN')}</div></div>
                <div><span className="text-[11px] font-bold text-zinc-500">Central Subsidy</span><div className="mono-num text-lg font-black" style={{ color: theme.accentHex }}>₹{centralSubsidy.toLocaleString('en-IN')}</div></div>
              </div>
            </div>
            <form onSubmit={(e) => handleSubmitInquiry(e, 'solar')} className="lg:col-span-6 rounded-3xl border bg-white p-6 space-y-3" style={{ borderColor: theme.borderTintHex }}>
              <h3 className="font-display text-lg font-bold text-[#09090B] m-0">Request Free Rooftop Solar Survey ({solarKw} kW)</h3>
              <input required placeholder="Owner Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="Mobile Number *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
              <input required placeholder="Property Address *" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
              <button type="submit" disabled={submitting} className="w-full rounded-xl py-3 text-xs font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
                {submitting ? 'Booking Survey...' : 'Schedule Free Solar Roof Survey'}
              </button>
            </form>
          </div>
        )}

        {/* ==================== 7. BUILDING CONSTRUCTION ==================== */}
        {vertical === 'construction' && section === 'packages' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.overview?.materialRates || []).map((m: any) => (
              <div key={m.id} className="rounded-2xl border bg-white p-5 shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                <span className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: theme.badgeTextHex }}>{m.category || 'Material Rate'}</span>
                <h3 className="font-display mt-1.5 text-lg font-bold text-[#09090B] m-0">{m.materialName}</h3>
                <p className="mt-1 text-xs text-zinc-500 m-0">Brand / Spec: {m.brand || 'Standard Grade'} • Per {m.unit}</p>
                {formatOptionalPrice(m.ratePerUnit) && (
                  <div className="mt-3 mono-num text-xl font-black text-[#09090B]">{formatOptionalPrice(m.ratePerUnit)} / {m.unit}</div>
                )}
              </div>
            ))}
          </div>
        )}

        {vertical === 'construction' && section === 'estimator' && (
          <div className="mx-auto max-w-3xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-5" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Live BOQ Quantity &amp; Budget Estimator</h2>
            <div className="grid gap-4 sm:grid-cols-3 items-end">
              <div>
                <label className="text-xs font-bold text-zinc-600 block mb-1">Plot / Built-up Area (Sq.Ft)</label>
                <input type="number" min={300} value={boqArea} onChange={(e) => setBoqArea(Number(e.target.value) || 0)} className={inputCls} />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-600 block mb-1">Number of Floors</label>
                <input type="number" min={1} max={10} value={boqFloors} onChange={(e) => setBoqFloors(Number(e.target.value) || 1)} className={inputCls} />
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await verticalsOpsService.estimateConstruction(boqArea, boqFloors);
                  setBoqResult(res.data);
                }}
                className="rounded-xl py-2.5 px-4 text-xs font-bold text-white border-0 cursor-pointer"
                style={{ background: theme.accentHex }}
              >
                Calculate Live BOQ
              </button>
            </div>
            {boqResult && (
              <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border p-5 text-xs" style={{ borderColor: theme.borderTintHex, background: theme.canvasBgHex }}>
                <div>Built-up Area: <strong className="block text-base">{boqResult.totalBuiltUpSqFt} Sq.Ft</strong></div>
                <div>Estimated Turnkey Budget: <strong className="block text-base mono-num" style={{ color: theme.accentHex }}>{formatOptionalPrice(boqResult.estimatedBudgetInr) || 'On Estimate'}</strong></div>
                <div>Cement Required: <strong className="block text-base">{boqResult.cementBags} Bags</strong></div>
                <div>TMT Steel: <strong className="block text-base">{boqResult.steelKg} Kg</strong></div>
                <div>Coarse Sand: <strong className="block text-base">{boqResult.sandCuFt} CuFt</strong></div>
                <div>Bricks Count: <strong className="block text-base">{boqResult.bricksCount} Pcs</strong></div>
              </div>
            )}
          </div>
        )}

        {vertical === 'construction' && section === 'visit' && (
          <form onSubmit={(e) => handleSubmitInquiry(e, 'site-visit')} className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-4" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Schedule Architect / Engineer Site Inspection</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Client Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="Mobile Number *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Plot / Site Location *" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
              <input type="date" required value={formState.date} onChange={(e) => setFormState({ ...formState, date: e.target.value })} className={inputCls} />
            </div>
            <textarea rows={3} placeholder="Floor requirement (G+1 / Duplex / Commercial)..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
            <button type="submit" disabled={submitting} className="w-full rounded-xl py-3.5 text-sm font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
              {submitting ? 'Scheduling...' : 'Confirm Site Inspection'}
            </button>
          </form>
        )}

        {/* ==================== 8. PHOTOGRAPHY & VIDEOGRAPHY ==================== */}
        {vertical === 'videography' && section === 'packages' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-4" style={{ borderColor: theme.borderTintHex }}>
              <span className="text-xs font-bold text-[#09090B]">Check Crew Date Availability:</span>
              <input type="date" value={availDate} onChange={(e) => setAvailDate(e.target.value)} className="rounded-xl border border-zinc-300 px-3 py-1.5 text-xs" />
              <button
                type="button"
                onClick={async () => {
                  const r = await verticalsOpsService.checkVideographyAvailability(availDate);
                  setAvailInfo(r.data?.available ? `Date ${availDate} is AVAILABLE (${r.data?.existingBookings || 0} shoots booked)!` : `Date ${availDate} has limited slots (${r.data?.existingBookings || 0} booked).`);
                }}
                className="rounded-xl px-4 py-1.5 text-xs font-bold text-white border-0 cursor-pointer"
                style={{ background: theme.accentHex }}
              >
                Check Shoot Slot
              </button>
              {availInfo && <span className="text-xs font-bold text-emerald-700">{availInfo}</span>}
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {(data?.overview?.packages || []).map((pkg: any) => (
                <div key={pkg.id} className="flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-xs" style={{ borderColor: theme.borderTintHex }}>
                  <div>
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                      <img src={pkg.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/add108d0-702c-4591-4174-27634ca28800/l'} alt={pkg.name} className="h-full w-full object-cover" />
                      <span className="absolute top-3 left-3 rounded-full px-3 py-0.5 text-[10px] font-bold text-white" style={{ background: theme.accentHex }}>{pkg.teamSize || '4K + Drone'}</span>
                    </div>
                    <div className="p-6 pb-0">
                      <h3 className="font-display text-xl font-bold text-[#09090B] m-0">{pkg.name}</h3>
                      <p className="mt-1.5 text-xs text-zinc-600 m-0">{pkg.description}</p>
                    </div>
                  </div>
                  <div className="mx-6 mb-6 mt-5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                    {formatOptionalPrice(pkg.finalPrice, pkg.basePrice) ? <strong className="mono-num text-xl">{formatOptionalPrice(pkg.finalPrice, pkg.basePrice)}</strong> : <span className="text-xs text-zinc-500">Custom Cinema Quote</span>}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setTarget({
                            serviceType: 'videography',
                            title: pkg.name,
                            subtitle: pkg.teamSize,
                            priceLabel: formatOptionalPrice(pkg.finalPrice, pkg.basePrice) || 'Custom Studio Quote',
                            approxTime: 'Full Ceremony Coverage + 30-Day Edit Delivery',
                            productsUsed: pkg.albumDetails || 'Sony Alpha Cinema + Mavic Drone + Canvera Album',
                            details: pkg.description,
                            imageUrl: pkg.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/add108d0-702c-4591-4174-27634ca28800/l',
                            specs: Array.isArray(pkg.deliverables) ? pkg.deliverables : [],
                          })
                        }
                        className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer"
                      >
                        Details
                      </button>
                      <Link href="/videography/book" className="rounded-xl px-4 py-2 text-xs font-bold text-white no-underline" style={{ background: theme.accentHex }}>
                        Reserve
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {vertical === 'videography' && section === 'portfolio' && <MediaGalleryShowcase items={mediaGalleryList} />}

        {vertical === 'videography' && section === 'book' && (
          <form onSubmit={(e) => handleSubmitInquiry(e, 'videography')} className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-4" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Reserve 4K Cinema &amp; Drone Shoot Date</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Bride / Groom / Client Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="Mobile / WhatsApp *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="date" required value={formState.date} onChange={(e) => setFormState({ ...formState, date: e.target.value })} className={inputCls} />
              <input required placeholder="Shoot Venue / City *" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
            </div>
            <input placeholder="Package Choice (e.g. Royal Wedding + Drone + Candid)" value={formState.selection} onChange={(e) => setFormState({ ...formState, selection: e.target.value })} className={inputCls} />
            <button type="submit" disabled={submitting} className="w-full rounded-xl py-3.5 text-sm font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
              {submitting ? 'Reserving...' : 'Confirm Cinema Crew Reservation'}
            </button>
          </form>
        )}

        {/* ==================== 9. CAR BOOKING & FLEET ==================== */}
        {vertical === 'car-booking' && (section === 'fleet' || section === 'convoy') && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4" style={{ borderColor: theme.borderTintHex }}>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span>Selected Convoy Vehicles: {selectedCarIds.length}</span>
                {selectedCarIds.length > 0 && (
                  <Link href="/car-booking/book" className="rounded-lg px-3 py-1 text-white no-underline" style={{ background: theme.accentHex }}>
                    Proceed to Book Convoy →
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input type="date" value={availDate} onChange={(e) => setAvailDate(e.target.value)} className="rounded-xl border border-zinc-300 px-3 py-1.5 text-xs" />
                <button
                  type="button"
                  onClick={async () => {
                    const r = await verticalsOpsService.checkVehicleAvailability(availDate, selectedCarIds);
                    setAvailInfo(`${r.data?.availableCount ?? 0} fleet vehicles ready on ${availDate}!`);
                  }}
                  className="rounded-xl px-4 py-1.5 text-xs font-bold text-white border-0 cursor-pointer"
                  style={{ background: theme.accentHex }}
                >
                  Check Fleet Availability
                </button>
                {availInfo && <span className="text-xs font-bold text-emerald-700">{availInfo}</span>}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(data?.overview?.vehicles || []).map((v: any) => {
                const picked = selectedCarIds.includes(v.id);
                return (
                  <div key={v.id} className={`flex flex-col justify-between overflow-hidden rounded-3xl border bg-white ${picked ? 'ring-2 ring-[#09090B]' : ''}`} style={{ borderColor: theme.borderTintHex }}>
                    <div>
                      <img src={v.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/e880456c-eadd-42e4-6b87-90eefcb6a000/l'} alt={v.vehicleName} className="aspect-[16/9] w-full object-cover" />
                      <div className="p-6 pb-0">
                        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                          <span>{v.vehicleNumber}</span>
                          <span>{v.seatingCapacity} Seater • {v.isAc ? 'AC' : 'Non-AC'}</span>
                        </div>
                        <h3 className="font-display mt-2 text-xl font-bold text-[#09090B] m-0">{v.vehicleName}</h3>
                        <p className="mt-1 text-xs text-zinc-600 m-0">Driver: {v.driverName || 'Captain'} • {v.decorationIncluded ? 'Floral Dulha Trim' : 'Executive Fleet'}</p>
                      </div>
                    </div>
                    <div className="mx-6 mb-6 mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                      {formatOptionalPrice(v.ratePerEvent) ? <strong className="mono-num text-lg">{formatOptionalPrice(v.ratePerEvent)}</strong> : <span className="text-xs text-zinc-500">Convoy Quote</span>}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setTarget({
                              serviceType: 'car-booking',
                              title: v.vehicleName,
                              subtitle: `${v.vehicleNumber} • ${v.seatingCapacity} Seater`,
                              priceLabel: formatOptionalPrice(v.ratePerEvent) || 'Custom Convoy Quote',
                              approxTime: '24 Hr Event Dispatch',
                              serviceMode: v.isAc ? 'AC Chauffeur-Driven Car' : 'Non-AC Carrier',
                              productsUsed: `Driver: ${v.driverName || 'Captain'} • ${v.decorationIncluded ? 'Floral Dulha Ribbon Trim' : 'Executive Trim'}`,
                              imageUrl: v.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/e880456c-eadd-42e4-6b87-90eefcb6a000/l',
                              specs: Array.isArray(v.features) && v.features.length ? v.features : [`${v.seatingCapacity} Seater`, 'Verified Documents & Permit'],
                            })
                          }
                          className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedCarIds((prev) => (prev.includes(v.id) ? prev.filter((id) => id !== v.id) : [...prev, v.id]))}
                          className="rounded-xl px-4 py-2 text-xs font-bold text-white border-0 cursor-pointer"
                          style={{ background: picked ? '#047857' : theme.accentHex }}
                        >
                          {picked ? '✓ In Convoy' : '+ Add Convoy'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {vertical === 'car-booking' && section === 'book' && (
          <form onSubmit={(e) => handleSubmitInquiry(e, 'car')} className="mx-auto max-w-2xl rounded-3xl border bg-white p-6 sm:p-8 shadow-md space-y-4" style={{ borderColor: theme.borderTintHex }}>
            <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">Dispatch Dulha Car / Baraat Fleet</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Booking Name *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
              <input required placeholder="Mobile Number *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="date" required value={formState.date} onChange={(e) => setFormState({ ...formState, date: e.target.value })} className={inputCls} />
              <input required placeholder="Pickup Address *" value={formState.location} onChange={(e) => setFormState({ ...formState, location: e.target.value })} className={inputCls} />
            </div>
            <input placeholder="Destination Lawn / Venue *" value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
            <button type="submit" disabled={submitting} className="w-full rounded-xl py-3.5 text-sm font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
              {submitting ? 'Confirming Fleet...' : 'Confirm Baraat / Car Booking'}
            </button>
          </form>
        )}
      </div>

      {/* Online Rent Modal for /rent/spaces */}
      <ModernModal
        open={Boolean(applyHall)}
        onClose={() => setApplyHall(null)}
        title="Online Office Rent Application"
        subtitle={applyHall ? `${applyHall.hall.title} • ${applyHall.floorName}` : ''}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) =>
            handleSubmitInquiry(e, 'rent', {
              floorName: applyHall?.floorName,
              hallTitle: applyHall?.hall?.title,
            })
          }
          className="space-y-3"
        >
          <input required placeholder="Your Full Name / Company *" value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputCls} />
          <input required placeholder="Mobile Number *" value={formState.phone} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} className={inputCls} />
          <input type="date" value={formState.date} onChange={(e) => setFormState({ ...formState, date: e.target.value })} className={inputCls} />
          <textarea rows={2} placeholder="Business type..." value={formState.notes} onChange={(e) => setFormState({ ...formState, notes: e.target.value })} className={inputCls} />
          <button type="submit" disabled={submitting} className="w-full rounded-xl py-2.5 text-xs font-bold text-white border-0 cursor-pointer" style={{ background: theme.accentHex }}>
            {submitting ? 'Submitting...' : 'Submit Lease Application'}
          </button>
        </form>
      </ModernModal>

      <ServiceRequestModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}
