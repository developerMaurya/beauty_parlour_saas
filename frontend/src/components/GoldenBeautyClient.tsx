'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Clock,
  Crown,
  Gift,
  GraduationCap,
  Home,
  MapPin,
  Phone,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Tv,
} from 'lucide-react';
import type { OfferItem, PackageItem, ServiceItem } from '@/types';
import { ServiceRequestModal, type RequestTarget } from '@/components/ServiceRequestModal';
import { MediaGalleryShowcase, type MediaGalleryItem } from '@/components/MediaGalleryShowcase';
import { formatOptionalPrice, KASHI_HQ, parseSafeNumber, resolveServicePricing } from '@/lib/format';
import { PriceCutDisplay } from '@/components/shell/PriceCutDisplay';
import { OfferCountdown } from '@/components/shell/OfferCountdown';
import { VERTICAL_THEMES } from '@/lib/verticalThemes';

interface Props {
  services: ServiceItem[];
  packages: PackageItem[];
  offers: OfferItem[];
  courses: Array<{ id: string; name: string; duration: number; durationUnit?: string; fee: number; description?: string; imageUrl?: string; skills?: string[] }>;
  media?: MediaGalleryItem[];
}

const DEFAULT_PARLOUR_MEDIA: MediaGalleryItem[] = [
  {
    id: 'gb-1',
    mediaType: 'PHOTO',
    category: 'Bridal & Makeup Suite',
    title: 'Golden Beauty Signature Bridal Studio',
    url: 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l',
    notes: 'Golden Beauty Flagship Salon — Nai Bazzar, Sarnath',
  },
  {
    id: 'gb-2',
    mediaType: 'PHOTO',
    category: 'Makeup & Hair Couture',
    title: 'Royal HD Makeup & Hair Styling Station',
    url: '/images/promo-presenter.jpg',
    notes: 'Hair Cutting, Massage, Pedicure & Nail Art Lounge',
  },
  {
    id: 'gb-3',
    mediaType: 'YOUTUBE',
    category: 'Kashi Service Blogs',
    title: 'Golden Beauty Studio & Bridal Tutorials',
    url: KASHI_HQ.socials.youtube,
    notes: 'Watch Official Kashi Service Blogs Channel',
  },
];

export function GoldenBeautyClient({ services, packages, offers, courses, media = [] }: Props) {
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [requestTarget, setRequestTarget] = useState<RequestTarget | null>(null);
  const [expiredOfferIds, setExpiredOfferIds] = useState<string[]>([]);

  const dbCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const s of services) {
      const cat = s.category?.name;
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [services]);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchMode =
        activeTab === 'ALL'
          ? true
          : activeTab === 'HOME'
            ? Boolean(s.homeServiceAllowed)
            : s.category?.name === activeTab;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        (s.category?.name || '').toLowerCase().includes(q);
      return matchMode && matchSearch;
    });
  }, [services, activeTab, search]);

  const galleryItems = media.length > 0 ? media : DEFAULT_PARLOUR_MEDIA;

  const theme = VERTICAL_THEMES['golden-beauty'];

  return (
    <div className="min-h-screen text-[#09090B] pb-20 lg:pb-12" style={{ background: theme.canvasBgHex }}>
      {/* Compact Rose-Champagne Header Strip */}
      <section className="relative overflow-hidden text-white" style={{ background: theme.heroGradient }}>
        <div className="kashi-container relative z-10 grid gap-4 py-4 sm:py-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <span className="kashi-glass-dark inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold text-rose-200">
              <Crown size={12} className="text-amber-300" /> Bridal Couture, Hair Studio &amp; Academy
            </span>
            <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white m-0">
              Luxury Salon Treatments &amp; Bridal Artistry
            </h1>
            <p className="hidden sm:block max-w-2xl text-xs sm:text-sm text-rose-100/85 m-0">
              In-studio sessions &amp; verified home visits across Varanasi • {KASHI_HQ.shortAddress}.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/book"
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white no-underline shadow-md hover:opacity-90"
                style={{ background: theme.accentHex }}
              >
                <Calendar size={13} /> Book Salon Slot <ArrowRight size={13} />
              </Link>
              <Link
                href="/golden-beauty/academy"
                className="kashi-glass-dark inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white no-underline hover:bg-white/20"
              >
                <GraduationCap size={13} /> Beauty Academy
              </Link>
              {theme.menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hidden sm:inline-block rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white/90 hover:bg-white hover:text-[#09090B] no-underline transition"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4">
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#09090B]">
              <img
                src="https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l"
                alt="Golden Beauty Parlour Studio"
                className="h-36 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Salon Highlights Strip */}
      <section className="border-b border-[#E6E0D5] bg-[#FAF8F5] py-5">
        <div className="kashi-container grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { icon: Crown, label: 'HD & Airbrush Bridal', sub: 'Signature wedding transformations' },
            { icon: Scissors, label: 'Keratin & Hair Couture', sub: 'Botanical smooth & color studio' },
            { icon: Home, label: 'Doorstep Home Visits', sub: 'Verified artists at your venue' },
            { icon: ShieldCheck, label: 'Sanitized Hygiene', sub: 'Single-use sterile studio kits' },
          ].map((h) => {
            const Icon = h.icon;
            return (
              <div key={h.label} className="flex items-center gap-3 rounded-2xl border border-[#E6E0D5] bg-white p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#09090B] text-white">
                  <Icon size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#09090B] m-0">{h.label}</p>
                  <p className="text-[11px] text-zinc-600 m-0">{h.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services Menu */}
      <section className="kashi-container py-8 sm:py-12">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">Signature Menu</span>
            <h2 className="font-display text-2xl font-bold text-[#09090B] sm:text-3xl m-0">
              Salon &amp; Home Treatments
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-none">
              <Search size={14} className="absolute left-3 top-3 text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bridal, U-cut, massage, nail, lens..."
                className="w-full sm:w-64 rounded-xl border border-[#D4CFC5] bg-white py-2 pl-8 pr-3 text-xs font-medium text-[#09090B] outline-none focus:border-[#09090B]"
              />
            </div>
          </div>
        </div>

        {/* Category & Sub-Service Pills (Driven directly from Admin DB Categories) */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === 'ALL'
                ? 'border-0 text-white shadow-xs'
                : 'border border-[#D4CFC5] bg-white text-[#09090B] hover:border-[#09090B]'
            }`}
            style={activeTab === 'ALL' ? { background: theme.accentHex } : undefined}
          >
            All Services ({services.length})
          </button>
          {dbCategories.map((catName) => (
            <button
              key={catName}
              type="button"
              onClick={() => setActiveTab(catName)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === catName
                  ? 'border-0 text-white shadow-xs'
                  : 'border border-[#D4CFC5] bg-white text-[#09090B] hover:border-[#09090B]'
              }`}
              style={activeTab === catName ? { background: theme.accentHex } : undefined}
            >
              {catName}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setActiveTab('HOME')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === 'HOME'
                ? 'border-0 text-white shadow-xs'
                : 'border border-[#D4CFC5] bg-white text-[#09090B] hover:border-[#09090B]'
            }`}
            style={activeTab === 'HOME' ? { background: theme.accentHex } : undefined}
          >
            Doorstep Home Visit
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((srv) => {
            const pricing = resolveServicePricing(srv.price, srv.discountPrice);
            const srvOptions: any[] = Array.isArray((srv as any).options) ? (srv as any).options : [];
            const modalPriceLabel = pricing.finalLabel
              ? `${pricing.finalLabel}${pricing.regularLabel ? ` (MRP ${pricing.regularLabel})` : ''} (${srv.durationMinutes} min)`
              : `${srv.durationMinutes} min session`;

            return (
              <div
                key={srv.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6E0D5] bg-white transition hover:-translate-y-0.5 hover:border-[#09090B] hover:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.12)]"
              >
                <div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                    <img
                      src={srv.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l'}
                      alt={srv.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 text-[10.5px] font-bold">
                      <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[#09090B] uppercase tracking-wide">
                        {srv.category?.name || 'Beauty Studio'}
                      </span>
                      <div className="flex items-center gap-1">
                        {pricing.hasDiscount && (
                          <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-white">
                            Save {pricing.savingsPercent > 0 ? `${pricing.savingsPercent}%` : `₹${pricing.savingsAmount}`}
                          </span>
                        )}
                        {srv.homeServiceAllowed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#09090B]/90 px-2.5 py-0.5 text-white">
                            <Home size={10} /> Home Visit
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="p-5 pb-0">
                    <h3 className="font-display text-lg font-bold text-[#09090B] m-0">{srv.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 m-0">
                      {srv.description || 'Luxury studio ritual crafted by senior cosmetologists.'}
                    </p>
                    {Array.isArray(srv.features) && srv.features.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {srv.features.slice(0, 3).map((ft) => (
                          <span key={ft} className="rounded-md border border-[#E6E0D5] bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
                            ✓ {ft}
                          </span>
                        ))}
                      </div>
                    )}
                    {srvOptions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {srvOptions.slice(0, 3).map((opt: any, idx: number) => (
                          <span key={opt.id || idx} className="rounded-md bg-rose-50 border border-rose-200/70 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                            {opt.name}{Number(opt.price) > 0 ? ` • ₹${Number(opt.price).toLocaleString('en-IN')}` : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mx-5 mb-5 mt-4 flex items-center justify-between border-t border-zinc-100 pt-3.5">
                  <div>
                    <PriceCutDisplay price={srv.price} discountPrice={srv.discountPrice} align="left" size="lg" emptyLabel="Custom Consultation" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500">
                      <Clock size={13} /> {srv.durationMinutes}m
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRequestTarget({
                          serviceType: 'parlour',
                          title: srv.name,
                          subtitle: srv.category?.name || 'Beauty Studio Service',
                          priceLabel: modalPriceLabel,
                          approxTime: `Approx. ${srv.durationMinutes || 45} mins`,
                          serviceMode: srv.homeServiceAllowed ? 'In-Salon Studio & Doorstep Home Visit' : 'In-Salon Studio',
                          productsUsed: srv.productsUsed || 'Authentic Salon-Grade Kits & Sterilized Single-Use Tools',
                          whatWeDo: srv.highlights || undefined,
                          details: srv.description || 'Luxury studio ritual crafted by senior cosmetologists.',
                          imageUrl: srv.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l',
                          gallery: srv.gallery?.length ? srv.gallery : [srv.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l'],
                          specs:
                            srvOptions.length > 0
                              ? [
                                  ...srvOptions.map((o: any) => `${o.name}${Number(o.price) > 0 ? `: ₹${Number(o.price).toLocaleString('en-IN')}` : ''}`),
                                  ...(srv.features || []),
                                ]
                              : srv.features && srv.features.length > 0
                                ? srv.features
                                : srv.homeServiceAllowed
                                  ? ['In-Salon Studio', 'Doorstep Home Visit Available', 'Sterile Disposable Kit']
                                  : ['In-Salon Studio', 'Sterile Disposable Kit'],
                        })
                      }
                      className="rounded-lg border border-[#D4CFC5] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-[#F8F5F0]"
                    >
                      Details
                    </button>
                    <Link
                      href="/book"
                      className="rounded-lg bg-[#09090B] px-3 py-1.5 text-[11.5px] font-bold text-white no-underline hover:bg-zinc-800"
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bridal Packages & Offers */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#E6E0D5] bg-white p-6">
            <h3 className="font-display mb-4 flex items-center gap-2 text-xl font-bold text-[#09090B] m-0">
              <Sparkles size={18} /> Bridal &amp; Glam Packages
            </h3>
            <div className="space-y-3">
              {packages.map((pkg) => {
                const pkgPricing = resolveServicePricing(pkg.price, pkg.discountPrice, pkg.originalPrice);
                const pkgOpts: any[] = Array.isArray((pkg as any).priceOptions) ? (pkg as any).priceOptions : [];
                const pkgServices: any[] = Array.isArray((pkg as any).includedServices) ? (pkg as any).includedServices : [];
                const pkgFeatures: string[] = Array.isArray((pkg as any).features) ? (pkg as any).features : [];
                return (
                  <div
                    key={pkg.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-3.5"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={pkg.imageUrl || '/images/promo-presenter.jpg'}
                        alt={pkg.name}
                        className="h-14 w-16 shrink-0 rounded-xl object-cover border border-[#E6E0D5]"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#09090B]">{pkg.name}</div>
                        <div className="text-xs text-zinc-600 line-clamp-2">{pkg.description}</div>
                        {(pkgServices.length > 0 || pkgFeatures.length > 0) && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {pkgServices.map((s: any) => (
                              <span key={s.id} className="rounded bg-indigo-50 border border-indigo-200/70 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800">
                                {s.name}
                              </span>
                            ))}
                            {pkgFeatures.slice(0, 2).map((ft) => (
                              <span key={ft} className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                ✓ {ft}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                      <PriceCutDisplay price={pkg.price} discountPrice={pkg.discountPrice} originalPrice={pkg.originalPrice} align="right" size="sm" emptyLabel="Custom Quote" />
                      <button
                        type="button"
                        onClick={() =>
                          setRequestTarget({
                            serviceType: 'parlour',
                            title: pkg.name,
                            subtitle: 'Bridal & Glam Combo Package',
                            priceLabel: pkgPricing.finalLabel || 'Custom Bridal Quote',
                            approxTime: `Approx. ${pkg.durationMinutes || 240} mins • Valid ${pkg.validityDays || 90} days`,
                            serviceMode: pkg.homeServiceAllowed ? 'Bridal Suite & Home Visit' : 'Luxury Bridal Suite',
                            productsUsed: pkg.products?.length ? pkg.products.join(', ') : 'MAC Studio Fix HD, Temptu Airbrush, O3+ Gold & Schwarzkopf',
                            details: pkg.description || 'Complete multi-session bridal preparation and wedding day artistry.',
                            imageUrl: pkg.imageUrl || '/images/promo-presenter.jpg',
                            specs:
                              pkgOpts.length > 0 || pkgServices.length > 0 || pkgFeatures.length > 0
                                ? [
                                    ...pkgServices.map((s: any) => `Includes: ${s.name}`),
                                    ...pkgOpts.map((o: any) => `${o.name}${Number(o.price) > 0 ? ` — ₹${Number(o.price).toLocaleString('en-IN')}` : ''}`),
                                    ...pkgFeatures,
                                  ]
                                : ['Pre-Bridal Consultation & Trial', 'Draping & Jewellery Setting', 'Priority Studio Suite'],
                          })
                        }
                        className="rounded-lg border border-[#D4CFC5] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-[#09090B] hover:text-white transition"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
              {packages.length === 0 && (
                <p className="text-xs text-zinc-500">Custom bridal family packages tailored on consultation.</p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E6E0D5] bg-white p-6">
            <h3 className="font-display mb-4 flex items-center gap-2 text-xl font-bold text-[#09090B] m-0">
              <Gift size={18} /> Seasonal Offers &amp; Academy Courses
            </h3>
            <div className="space-y-3">
              {offers
                .filter((offer) => !expiredOfferIds.includes(offer.id))
                .map((offer) => {
                  const totalOrig = Number(offer.totalOriginalPrice || 0);
                  const finalPrice = Number(offer.finalOfferPrice || 0);
                  const savedAmt = Number(offer.discountAmount || 0);
                  const incServices = Array.isArray(offer.includedServices) ? offer.includedServices : [];
                  const offerPriceLabel =
                    finalPrice > 0
                      ? `₹${finalPrice.toLocaleString('en-IN')}${totalOrig > finalPrice ? ` (Regular ₹${totalOrig.toLocaleString('en-IN')})` : ''}`
                      : offer.discountType === 'percentage' && Number(offer.discountValue || 0) > 0
                        ? `${offer.discountValue}% OFF`
                        : offer.discountType === 'flat' && Number(offer.discountValue || 0) > 0
                          ? `₹${Number(offer.discountValue).toLocaleString('en-IN')} OFF`
                          : 'Special Offer';
                  return (
                    <div key={offer.id} className="rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-3.5 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2 text-xs font-extrabold text-[#09090B]">
                        <div className="min-w-0">
                          <div>{offer.name}</div>
                          <div className="mt-1">
                            <OfferCountdown
                              validFrom={offer.validFrom}
                              validUntil={offer.validUntil}
                              status={offer.status}
                              compact
                              onExpire={() => setExpiredOfferIds((prev) => (prev.includes(offer.id) ? prev : [...prev, offer.id]))}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {totalOrig > 0 && finalPrice > 0 && savedAmt > 0 ? (
                            <PriceCutDisplay price={totalOrig} discountPrice={finalPrice} align="right" size="xs" />
                          ) : finalPrice > 0 ? (
                            <span className="mono-num font-bold text-[#09090B]">₹{finalPrice.toLocaleString('en-IN')}</span>
                          ) : null}
                          <button
                            type="button"
                            onClick={() =>
                              setRequestTarget({
                                serviceType: 'parlour',
                                title: offer.name,
                                subtitle: incServices.length > 0 ? `${incServices.length} Services Included Offer` : 'Seasonal Offer Inquiry',
                                priceLabel: offerPriceLabel,
                                approxTime: offer.validUntil
                                  ? `Ends ${new Date(offer.validUntil).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}`
                                  : undefined,
                                details: offer.description || 'Limited-time salon package offer.',
                                metaChips:
                                  totalOrig > 0 || savedAmt > 0
                                    ? [
                                        ...(totalOrig > 0 ? [{ label: 'Total Service Value', value: `₹${totalOrig.toLocaleString('en-IN')}` }] : []),
                                        ...(savedAmt > 0 ? [{ label: 'You Save (Chhoot)', value: `₹${savedAmt.toLocaleString('en-IN')}` }] : []),
                                        ...(finalPrice > 0 ? [{ label: 'Offer Price', value: `₹${finalPrice.toLocaleString('en-IN')}` }] : []),
                                      ]
                                    : undefined,
                                specs:
                                  incServices.length > 0
                                    ? incServices.map(
                                        (s) =>
                                          `${s.name}${Number(s.effectivePrice || 0) > 0 ? ` — ₹${Number(s.effectivePrice).toLocaleString('en-IN')}` : ''}`,
                                      )
                                    : undefined,
                              })
                            }
                            className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] border border-[#D4CFC5] cursor-pointer hover:bg-[#09090B] hover:text-white transition"
                          >
                            Claim Offer
                          </button>
                        </div>
                      </div>
                      {incServices.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {incServices.map((s) => (
                            <span key={s.id} className="rounded bg-indigo-50 border border-indigo-200/70 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800">
                              {s.name}
                            </span>
                          ))}
                        </div>
                      )}
                      {offer.description && <div className="text-xs text-zinc-600">{offer.description}</div>}
                    </div>
                  );
                })}

              {courses.map((crs) => {
                const cFee = formatOptionalPrice(crs.fee);
                return (
                  <div key={crs.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6E0D5] bg-[#FAF8F5] p-3.5 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={crs.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l'}
                        alt={crs.name}
                        className="h-12 w-14 shrink-0 rounded-xl object-cover border border-[#E6E0D5]"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-extrabold text-[#09090B]">
                          <GraduationCap size={14} /> {crs.name}
                        </div>
                        <div className="text-zinc-500 mt-0.5">{crs.duration} {crs.durationUnit || 'months'} Academy Certification</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {cFee && <strong className="mono-num text-sm text-[#09090B]">{cFee}</strong>}
                      <button
                        type="button"
                        onClick={() =>
                          setRequestTarget({
                            serviceType: 'parlour',
                            title: crs.name,
                            subtitle: 'Golden Beauty Academy Certification',
                            priceLabel: cFee || 'Ask Fee Structure',
                            approxTime: `${crs.duration} ${crs.durationUnit || 'months'} Batch`,
                            serviceMode: 'Classroom + Live Client Practicum',
                            productsUsed: 'Academy Starter Kit, Dummy Head, Pro Makeup Palettes & Salon Equipment',
                            details: crs.description || 'Hands-on certified beauty & cosmetology training with live salon practice.',
                            imageUrl: crs.imageUrl || 'https://imagedelivery.net/Ud25niyQxx-TAH-Uqr9bjQ/fdd7d333-27aa-4f02-cc72-d790f5aa3800/l',
                            specs: crs.skills?.length ? crs.skills : ['Live Model Practical', 'Verified Diploma Certificate', 'Job & Salon Setup Support'],
                          })
                        }
                        className="rounded-lg border border-[#D4CFC5] bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-[#09090B] hover:text-white transition"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Cloud Gallery & Playable YouTube Video Showcase */}
      <MediaGalleryShowcase
        title="Bridal Studio Lookbook & Kashi Service Blogs"
        subtitle="Real transformations, cloud-hosted lookbooks, and videos playable inline or on YouTube."
        items={galleryItems}
      />

      {/* Official Single Head Office Strip */}
      <section className="kashi-container mt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E0D5] bg-white px-6 py-4 text-xs sm:text-sm text-[#09090B]">
          <span className="inline-flex items-center gap-2 font-semibold">
            <MapPin size={15} /> Head Office: {KASHI_HQ.fullAddress}
          </span>
          <a href={KASHI_HQ.telHref} className="inline-flex items-center gap-2 font-black text-[#09090B] no-underline">
            <Phone size={15} /> {KASHI_HQ.phoneDisplay}
          </a>
        </div>
      </section>

      <ServiceRequestModal target={requestTarget} onClose={() => setRequestTarget(null)} />
    </div>
  );
}
