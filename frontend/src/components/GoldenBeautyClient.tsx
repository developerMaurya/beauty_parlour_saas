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
  Tv,
  Info,
} from 'lucide-react';
import type { OfferItem, PackageItem, ServiceItem } from '@/types';
import { ServiceRequestModal, type RequestTarget } from '@/components/ServiceRequestModal';

interface Props {
  services: ServiceItem[];
  packages: PackageItem[];
  offers: OfferItem[];
  courses: Array<{ id: string; name: string; duration: number; durationUnit?: string; fee: number; description?: string }>;
}

export function GoldenBeautyClient({ services, packages, offers }: Props) {
  const [activeTab, setActiveTab] = useState<'ALL' | 'HOME'>('ALL');
  const [search, setSearch] = useState('');
  const [requestTarget, setRequestTarget] = useState<RequestTarget | null>(null);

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
    <div className="bg-[#F8FAFC]">
      {/* Calm White + Indigo & Temple Gold Hero */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="kashi-container py-6 sm:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F0FDF4] px-3 py-1 text-[11px] font-bold text-[#14532D]">
                <Crown size={13} className="text-[#16A34A]" /> Golden Beauty Studio &amp; Bridal Lounge
              </span>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#15803D] sm:text-4xl lg:text-[2.65rem] lg:leading-tight">
                Bridal Couture, Hair Spa &amp; Home Makeover
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#6B7280] sm:text-[15px]">
                Studio appointments with live token queue display or verified doorstep bridal specialists across Varanasi.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/book"
                className="kashi-btn-gold inline-flex items-center gap-2 px-5 py-2.5 text-sm no-underline"
              >
                <Calendar size={15} /> Book Slot
              </Link>
              <Link
                href="/live-queue"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#ECFDF5] px-4 py-2.5 text-sm font-bold text-[#15803D] no-underline hover:bg-[#ede3f7]"
              >
                <Tv size={15} /> Live Queue
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Filter + Rate Card */}
      <section className="kashi-container py-6 sm:py-9">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">Signature Menu</span>
            <h2 className="text-lg font-extrabold text-[#1F2937] sm:text-2xl m-0">
              Salon &amp; Home Treatments
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-none">
              <Search size={14} className="absolute left-3 top-3 text-[#6B7280]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bridal, facial, spa..."
                className="w-full sm:w-56 rounded-xl border border-[#E5E7EB] bg-white py-2 pl-8 pr-3 text-xs font-medium text-[#1F2937] outline-none focus:border-[#15803D]"
              />
            </div>
            {(['ALL', 'HOME'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTab(t)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  activeTab === t
                    ? 'border border-[#15803D] bg-[#15803D] text-white'
                    : 'border border-[#E5E7EB] bg-white text-[#15803D]'
                }`}
              >
                {t === 'ALL' ? 'All Services' : 'Doorstep Home'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((srv) => (
            <div
              key={srv.id}
              className="kashi-card flex flex-col justify-between p-4 sm:p-5 transition hover:border-[#d5c5e3]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-[#16A34A]">{srv.category?.name || 'Beauty Studio'}</span>
                  {srv.homeServiceAllowed && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[#15803D]">
                      <Home size={11} /> Home Visit
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-base font-extrabold text-[#1F2937]">{srv.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                  {srv.description || 'Luxury studio ritual crafted by senior cosmetologists.'}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#f3edf7] pt-3">
                <div>
                  <span className="mono-num text-lg font-extrabold text-[#15803D]">
                    ₹{Number(srv.discountPrice || srv.price)}
                  </span>
                  {Number(srv.price) > Number(srv.discountPrice) && Number(srv.discountPrice) > 0 && (
                    <span className="mono-num ml-1.5 text-xs text-slate-400 line-through">
                      ₹{Number(srv.price)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B7280]">
                    <Clock size={13} /> {srv.durationMinutes}m
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setRequestTarget({
                        serviceType: 'parlour',
                        title: srv.name,
                        subtitle: srv.category?.name || 'Beauty Studio Service',
                        priceLabel: `₹${Number(srv.discountPrice || srv.price)} (${srv.durationMinutes} min)`,
                        details: srv.description || 'Luxury studio ritual crafted by senior cosmetologists.',
                        specs: srv.homeServiceAllowed ? ['In-Salon Studio', 'Doorstep Home Visit Available'] : ['In-Salon Studio'],
                      })
                    }
                    className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#15803D] cursor-pointer hover:bg-[#ECFDF5]"
                  >
                    Details
                  </button>
                  <Link
                    href="/book"
                    className="rounded-lg bg-[#15803D] px-2.5 py-1 text-[11.5px] font-bold text-white no-underline hover:bg-[#15803D]"
                  >
                    Book
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bridal Packages & Academy Strip */}
        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="kashi-card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#15803D]">
              <Sparkles size={17} className="text-[#16A34A]" /> Bridal &amp; Glam Packages
            </h3>
            <div className="space-y-2.5">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#1F2937]">{pkg.name}</div>
                    <div className="text-xs text-[#6B7280]">{pkg.description}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="mono-num text-sm font-extrabold text-[#15803D]">₹{Number(pkg.price)}</div>
                    {Number(pkg.originalPrice) > Number(pkg.price) && (
                      <div className="mono-num text-[11px] text-slate-400 line-through">
                        ₹{Number(pkg.originalPrice)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="kashi-card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#15803D]">
              <Gift size={17} className="text-[#16A34A]" /> Seasonal Beauty Offers &amp; Consultations
            </h3>
            <div className="space-y-2.5">
              {offers.map((offer) => (
                <div key={offer.id} className="rounded-xl border border-[#E5E7EB] bg-[#ECFDF5] p-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#15803D]">
                    <span className="inline-flex items-center gap-1.5">
                      <Gift size={14} className="text-[#16A34A]" /> {offer.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRequestTarget({
                          serviceType: 'parlour',
                          title: offer.name,
                          subtitle: 'Seasonal Offer Inquiry',
                          details: offer.description,
                        })
                      }
                      className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#15803D] border border-[#E5E7EB] cursor-pointer"
                    >
                      Claim / Request
                    </button>
                  </div>
                  <div className="mt-1 text-xs text-[#6B7280]">{offer.description}</div>
                </div>
              ))}
              <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
                <p className="text-xs font-bold text-[#14532D]">
                  Interested in Bridal Trial or Parlour Skill Training?
                </p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Request a free bridal consultation or sign in to Customer Portal to view beauty courses.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setRequestTarget({
                      serviceType: 'parlour',
                      title: 'Bridal Consultation & Custom Package',
                      subtitle: 'Golden Beauty Studio',
                      details: 'Get custom pricing for wedding family group makeovers, pre-bridal rituals & home makeup teams.',
                    })
                  }
                  className="kashi-btn-primary mt-3 border-0 px-4 py-2 text-xs cursor-pointer"
                >
                  Request Custom Quote
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Strip */}
        <div className="kashi-card mt-6 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs sm:text-sm text-[#32263f]">
          <span className="inline-flex items-center gap-2">
            <MapPin size={15} className="text-[#16A34A]" /> Naibazar Sathwa Road, Varanasi
          </span>
          <span className="inline-flex items-center gap-2 font-semibold">
            <Phone size={15} className="text-[#16A34A]" /> +91 98765 43210
          </span>
        </div>
      </section>

      <ServiceRequestModal target={requestTarget} onClose={() => setRequestTarget(null)} />
    </div>
  );
}
