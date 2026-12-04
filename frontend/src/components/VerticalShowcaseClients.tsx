'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import { ServiceRequestModal, type RequestTarget } from '@/components/ServiceRequestModal';
import type { ColonyRecord, EventCatalogRecord, RentalFloorRecord } from '@/types';

export function EventsWebsiteClient({ catalog }: { catalog: EventCatalogRecord[] }) {
  const [target, setTarget] = useState<RequestTarget | null>(null);
  const packages = catalog.filter((i) => i.itemType === 'PACKAGE');
  const services = catalog.filter((i) => i.itemType !== 'PACKAGE');

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 lg:pb-12">
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="kashi-container py-7 sm:py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F0FDF4] px-3 py-1 text-[11px] font-bold text-[#14532D]">
            <Calendar className="h-3.5 w-3.5 text-[#16A34A]" /> Jay Gurudev Event Productions &amp; Stage Decor
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#15803D] sm:text-4xl lg:text-[2.65rem]">
            Turnkey Wedding Stages, Mandaps &amp; Concert Audio
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B7280] sm:text-base">
            Bespoke floral decor, illuminated bridal entries, cold pyro special effects, and concert-grade truss audio tailored to your venue.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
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
              className="kashi-btn-gold inline-flex items-center gap-2 border-0 px-5 py-2.5 text-sm cursor-pointer"
            >
              Request Event Quote &amp; Availability <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#1F2937] sm:text-2xl">
          <Sparkles className="h-5 w-5 text-[#16A34A]" /> All-Inclusive Combo Packages
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="kashi-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-[#F0FDF4] px-3 py-0.5 text-[11px] font-bold text-[#14532D]">
                      {pkg.categoryName || 'Combo Package'}
                    </span>
                    <h3 className="mt-2 text-lg font-extrabold text-[#1F2937]">{pkg.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{pkg.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="mono-num text-xl font-extrabold text-[#15803D]">₹{Number(pkg.finalPrice).toLocaleString('en-IN')}</p>
                    {Number(pkg.rate) > Number(pkg.finalPrice) && (
                      <p className="mono-num text-xs text-slate-400 line-through">₹{Number(pkg.rate).toLocaleString('en-IN')}</p>
                    )}
                  </div>
                </div>
                {pkg.features && pkg.features.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {pkg.features.map((f) => (
                      <li key={f} className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#1F2937]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> {f}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="mt-5 flex items-center gap-2 border-t border-[#f3edf7] pt-3.5">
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
                  className="kashi-btn-primary flex-1 border-0 py-2.5 text-xs cursor-pointer"
                >
                  Get Details &amp; Request Booking
                </button>
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-xl font-extrabold text-[#1F2937] sm:text-2xl">Individual Stage &amp; Sound Services</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.id} className="kashi-card flex flex-col justify-between p-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">{srv.categoryName}</span>
                <h3 className="mt-1.5 text-base font-extrabold text-[#1F2937]">{srv.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{srv.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#f3edf7] pt-3">
                <span className="mono-num text-base font-extrabold text-[#15803D]">₹{Number(srv.finalPrice).toLocaleString('en-IN')}</span>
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
                  className="rounded-lg bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-[#15803D] border-0 cursor-pointer hover:bg-[#ebe0f5]"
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 lg:pb-12">
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="kashi-container py-7 sm:py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#ECFDF5] px-3 py-1 text-[11px] font-bold text-[#15803D]">
            <MapPin className="h-3.5 w-3.5 text-[#16A34A]" /> KashiPlot Approved Freehold Colonies
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#15803D] sm:text-4xl lg:text-[2.65rem]">
            Verified Residential &amp; Commercial Plots
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B7280] sm:text-base">
            Wide pitch roads, clear Registry &amp; Dakhil-Kharij titles, gated perimeter security, and transparent Biswa/Sq.Ft pricing.
          </p>
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        <div className="space-y-7">
          {colonies.map((colony) => (
            <div key={colony.id} className="kashi-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" /> {colony.approvedBy || 'Approved Township'}
                    </span>
                    {colony.reraRegistration && (
                      <span className="text-xs font-semibold text-[#6B7280]">{colony.reraRegistration}</span>
                    )}
                  </div>
                  <h2 className="mt-2 text-xl font-extrabold text-[#1F2937] sm:text-2xl">{colony.name}</h2>
                  <p className="mt-1 text-sm text-[#6B7280]">{colony.location}</p>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-emerald-50 px-3.5 py-2">
                    <p className="text-[11px] font-semibold text-emerald-700">Available</p>
                    <p className="mono-num text-base font-extrabold text-emerald-900">{colony.availablePlots}</p>
                  </div>
                  <div className="rounded-xl bg-[#F0FDF4] px-3.5 py-2">
                    <p className="text-[11px] font-semibold text-[#14532D]">Booked</p>
                    <p className="mono-num text-base font-extrabold text-[#14532D]">{colony.bookedPlots}</p>
                  </div>
                  <div className="rounded-xl bg-[#ECFDF5] px-3.5 py-2">
                    <p className="text-[11px] font-semibold text-[#15803D]">Rate/Sq.Yd</p>
                    <p className="mono-num text-base font-extrabold text-[#15803D]">₹{Number(colony.pricePerSqYd).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(colony.plots || []).map((plot) => (
                  <div key={plot.id} className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 transition hover:border-[#15803D]">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-extrabold text-[#1F2937]">Plot #{plot.number}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          plot.status === 'AVAILABLE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {plot.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#6B7280]">
                      Area: <strong className="text-[#1F2937]">{plot.sizeSqFt} Sq.Ft</strong> ({plot.biswa} Biswa) • {plot.dimensions}
                    </p>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      Facing: {plot.facing} • Road: {plot.roadWidth}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
                      <span className="mono-num text-base font-extrabold text-[#065f46]">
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
                        className="kashi-btn-primary inline-flex items-center gap-1 border-0 px-3 py-1.5 text-xs cursor-pointer"
                      >
                        Get Details &amp; Visit <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ServiceRequestModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}

export function RentWebsiteClient({ floors }: { floors: RentalFloorRecord[] }) {
  const [target, setTarget] = useState<RequestTarget | null>(null);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 lg:pb-12">
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="kashi-container py-7 sm:py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F0FDF4] px-3 py-1 text-[11px] font-bold text-[#14532D]">
            <Building2 className="h-3.5 w-3.5 text-[#16A34A]" /> Commercial Floors, Showrooms &amp; IT Suites
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#15803D] sm:text-4xl lg:text-[2.65rem]">
            Prime Business Floors &amp; Sub-Metered Leasing
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B7280] sm:text-base">
            Glass-facade highway showrooms, fiber-ready IT office suites, and transparent digital sub-meter electricity billing per unit.
          </p>
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        <div className="space-y-7">
          {floors.map((floor) => (
            <div key={floor.id} className="kashi-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#16A34A]">{floor.code}</span>
                  <h2 className="text-xl font-extrabold text-[#1F2937] sm:text-2xl">{floor.name}</h2>
                </div>
                <span className="rounded-xl bg-[#ECFDF5] px-4 py-2 text-xs font-bold text-[#15803D]">
                  Floorplate: {floor.totalAreaSqFt.toLocaleString('en-IN')} Sq.Ft
                </span>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {(floor.halls || []).map((hall) => (
                  <div key={hall.id} className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#15803D]">{hall.totalCarpetSqFt} Sq.Ft Carpet</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            hall.status === 'AVAILABLE_FOR_LEASE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {hall.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-extrabold text-[#1F2937]">{hall.title}</h3>
                      <p className="mt-1 text-xs text-[#6B7280]">{hall.locationSpecs}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(hall.amenities || []).map((am) => (
                          <span key={am} className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1F2937]">
                            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" /> {am}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
                      <div>
                        <p className="mono-num text-base font-extrabold text-[#15803D]">₹{Number(hall.monthlyRent).toLocaleString('en-IN')}/mo</p>
                        <p className="flex items-center gap-1 text-[11px] text-[#6B7280]">
                          <Zap className="h-3 w-3 text-[#16A34A]" /> Deposit: ₹{Number(hall.securityDeposit).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setTarget({
                            serviceType: 'rent',
                            title: hall.title,
                            subtitle: `${floor.name} • ${hall.totalCarpetSqFt} Sq.Ft`,
                            priceLabel: `₹${Number(hall.monthlyRent).toLocaleString('en-IN')}/month (Deposit ₹${Number(hall.securityDeposit).toLocaleString('en-IN')})`,
                            details: `${hall.locationSpecs || 'Prime commercial property'} • Transparent digital bijli sub-meter billing per kWh unit.`,
                            specs: hall.amenities,
                          })
                        }
                        className="kashi-btn-primary inline-flex items-center gap-1 border-0 px-3.5 py-2 text-xs cursor-pointer"
                      >
                        Get Details &amp; Request Visit <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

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
    <div className="min-h-screen bg-[#F8FAFC] pb-24 lg:pb-12">
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="kashi-container py-7 sm:py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#ECFDF5] px-3 py-1 text-[11px] font-bold text-[#15803D]">
            <Code2 className="h-3.5 w-3.5 text-[#16A34A]" /> RB Software &amp; Tech Solutions
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#15803D] sm:text-4xl lg:text-[2.65rem]">
            Enterprise SaaS, Web Platforms &amp; Mobile Apps
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B7280] sm:text-base">
            Custom Next.js TypeScript web apps, scalable NestJS + PostgreSQL cloud backends, Android/iOS apps, and automated POS billing software.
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
              className="kashi-btn-primary inline-flex items-center gap-2 border-0 px-5 py-2.5 text-sm cursor-pointer"
            >
              Request Software Quote <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#1F2937] sm:text-2xl">
          <Cpu className="h-5 w-5 text-[#16A34A]" /> Software Capabilities
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.id} className="kashi-card flex flex-col justify-between p-5">
              <div>
                <p className="mono-num text-xs font-bold text-[#16A34A]">{srv.priceRange}</p>
                <h3 className="mt-1.5 text-base font-extrabold text-[#1F2937]">{srv.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">{srv.description}</p>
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
                className="mt-4 rounded-xl bg-[#ECFDF5] py-2 px-3 text-xs font-bold text-[#15803D] border-0 cursor-pointer hover:bg-[#ebe0f5]"
              >
                Get Details &amp; Request Quote
              </button>
            </div>
          ))}
        </div>

        <h2 className="mt-9 flex items-center gap-2 text-lg font-extrabold text-[#1F2937] sm:text-2xl">
          <Layers className="h-5 w-5 text-[#15803D]" /> Live Production Showcase
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {projects.map((proj) => (
            <div key={proj.id} className="kashi-card flex flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#ECFDF5] px-3 py-0.5 text-[11px] font-bold text-[#15803D]">
                    {proj.categoryName || 'SaaS'}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">{proj.status}</span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#1F2937]">{proj.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">{proj.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(proj.services || []).map((tag) => (
                    <span key={tag} className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#f3edf7] pt-3">
                <span className="mono-num text-sm font-extrabold text-[#15803D]">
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
                  className="kashi-btn-primary border-0 px-3.5 py-1.5 text-xs cursor-pointer"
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
