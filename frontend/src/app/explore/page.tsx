import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Scissors,
  PartyPopper,
  Compass,
  Building2,
  Code2,
  Tv,
  Calendar,
  ArrowRight,
  Sparkles,
  PhoneCall,
  Building,
  MapPin,
} from 'lucide-react';
import { ssrFetch } from '@/lib/api';
import type { PlatformWebsiteData } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All 5 Dedicated Websites — Kashi Service Enterprise',
  description:
    'Visit Golden Beauty Parlour, Jay Gurudev Events, KashiPlot Real Estate, Commercial Rent, and RB Software Solutions.',
};

const ALL_WEBSITES = [
  {
    href: '/golden-beauty',
    title: 'Golden Beauty Parlour & Studio',
    badge: 'Bridal • Hair • Skin • Home Visit',
    description:
      'Dedicated luxury bridal website with HD makeup suites, keratin hair treatments, seasonal offers, and live token chair queue.',
    icon: Scissors,
  },
  {
    href: '/events',
    title: 'Jay Gurudev Event & Management',
    badge: 'Weddings • Aadiyogi Stage • Sound & DJ',
    description:
      'Turnkey wedding & event production website featuring Aadiyogi stages, floral bridal tunnels, cold pyro, and Dolby audio rigs.',
    icon: PartyPopper,
  },
  {
    href: '/plotting',
    title: 'Real Estate Plotting (KashiPlot)',
    badge: 'VDA Approved • Freehold • EMI',
    description:
      'Gated township real estate portal on Ring Road Varanasi with interactive plot inventory, registry assurance, and EMI calculator.',
    icon: Compass,
  },
  {
    href: '/rent',
    title: 'Office & Commercial Rent',
    badge: 'Showrooms • IT Suites • Sub-Meter',
    description:
      'Commercial property website showcasing highway showrooms, IT offices, carpet measurements, and digital sub-meter billing.',
    icon: Building2,
  },
  {
    href: '/software',
    title: 'RB Software Solutions',
    badge: 'Web SaaS • Mobile Apps • ERP',
    description:
      'Software engineering studio portal showcasing cloud SaaS platforms, POS suites, custom apps, and enterprise consulting.',
    icon: Code2,
  },
];

export default async function ExplorePage() {
  const site = await ssrFetch<PlatformWebsiteData>('/public/website', {});
  const otherCompanies = site?.otherCompanies || [];
  return (
    <div className="min-h-screen bg-[#F8F5F0] pb-24 lg:pb-14 text-[#09090B]">
      <section className="border-b border-zinc-200 bg-white py-9 sm:py-12">
        <div className="kashi-container">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
            <Sparkles className="h-3.5 w-3.5" /> Kashi Service Websites Directory
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#09090B] sm:text-4xl">
            Our 5 Core Services &amp; Dedicated Websites
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-600">
            Select any business website below to inspect real project photos, live packages, calculators, and direct request desks.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-5 py-2.5 text-xs font-bold text-white no-underline transition hover:bg-zinc-800"
            >
              <Calendar className="h-4 w-4" /> Book Salon Slot
            </Link>
            <Link
              href="/live-queue"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-xs font-bold text-[#09090B] no-underline transition hover:border-[#09090B]"
            >
              <Tv className="h-4 w-4" /> Track My Booking / Queue
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-100 px-5 py-2.5 text-xs font-bold text-[#09090B] no-underline transition hover:bg-zinc-200"
            >
              <PhoneCall className="h-4 w-4" /> Request Callback
            </Link>
          </div>
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        <h2 className="text-lg font-extrabold text-[#09090B] sm:text-xl">Dedicated Business Websites</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ALL_WEBSITES.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.title}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#09090B]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#09090B] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[10.5px] font-bold text-[#09090B]">
                      {srv.badge}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-base font-extrabold text-[#09090B]">{srv.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">{srv.description}</p>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-3.5">
                  <Link
                    href={srv.href}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#09090B] py-2.5 px-3 text-xs font-bold text-white no-underline hover:bg-zinc-800"
                  >
                    Open Website <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/contact"
                    className="rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-xs font-bold text-[#09090B] no-underline hover:bg-zinc-100"
                  >
                    Request
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {otherCompanies.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-extrabold text-[#09090B] sm:text-xl">
              Verified Partner Companies &amp; Dynamic Listings ({otherCompanies.length})
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {otherCompanies.map((comp) => (
                <div
                  key={comp.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E6E0D5] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#09090B]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      {comp.photos?.[0] ? (
                        <img src={comp.photos[0]} alt={comp.companyName} className="h-11 w-11 rounded-xl object-cover border border-zinc-200" />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#09090B] text-white">
                          <Building className="h-5 w-5" />
                        </div>
                      )}
                      <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[10.5px] font-bold text-[#09090B]">
                        {comp.category}
                      </span>
                    </div>
                    <h3 className="mt-3.5 text-base font-extrabold text-[#09090B]">{comp.companyName}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600">{comp.description}</p>
                    <p className="mt-2 text-[11px] text-zinc-500 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {comp.roadAndVillage || comp.address}, {comp.state}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-3.5">
                    <Link
                      href={`/company/${comp.slug}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#09090B] py-2.5 px-3 text-xs font-bold text-white no-underline hover:bg-zinc-800"
                    >
                      Open Company Page <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
