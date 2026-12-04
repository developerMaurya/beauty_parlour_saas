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
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'All Services — Kashi Service Enterprise',
  description:
    'Explore Golden Beauty Parlour, Jay Gurudev Events, KashiPlot Real Estate, Office & Commercial Rent, and RB Software Solutions.',
};

const ALL_SERVICES = [
  {
    href: '/golden-beauty',
    title: 'Golden Beauty Parlour & Studio',
    badge: 'Bridal • Hair • Skin • Home Visit',
    description:
      'Luxury bridal makeovers, keratin hair studio, hydra facials, genuine retail beauty care, and instant token slot booking.',
    icon: Scissors,
    accent: 'from-[#16A34A] to-[#15803D]',
  },
  {
    href: '/events',
    title: 'Jay Gurudev Event & Management',
    badge: 'Weddings • Stage • Sound & DJ',
    description:
      'Royal floral stages, illuminated bridal entries, cold pyro effects, complete event decor packages, and audio/lighting rigs.',
    icon: PartyPopper,
    accent: 'from-[#22C55E] to-[#16A34A]',
  },
  {
    href: '/plotting',
    title: 'Real Estate Plotting (KashiPlot)',
    badge: 'RERA Approved • Freehold • EMI',
    description:
      'VDA-approved gated colonies on Ring Road Varanasi with 30-40 ft blacktop roads, immediate registry, and transparent plot sizes.',
    icon: Compass,
    accent: 'from-[#15803D] to-[#14532D]',
  },
  {
    href: '/rent',
    title: 'Office & Commercial Rent',
    badge: 'Showrooms • IT Suites • Sub-Meter',
    description:
      'Highway commercial showrooms, co-working tech suites, transparent monthly rent, and digital sub-meter electricity billing.',
    icon: Building2,
    accent: 'from-[#10B981] to-[#059669]',
  },
  {
    href: '/software',
    title: 'RB Software Solutions',
    badge: 'Web SaaS • Mobile Apps • ERP',
    description:
      'Custom Next.js/NestJS enterprise cloud platforms, Android & iOS mobile apps, and scalable PostgreSQL software engineering.',
    icon: Code2,
    accent: 'from-[#16A34A] to-[#14532D]',
  },
];

export default function ExplorePage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 lg:pb-14">
      <section className="border-b border-[#D1FAE5] bg-gradient-to-br from-white via-[#F4FBF7] to-[#ECFDF5] py-8 sm:py-12">
        <div className="kashi-container">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#BBF7D0] bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#14532D]">
            <Sparkles className="h-3.5 w-3.5 text-[#15803D]" /> Kashi Service Directory
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#14532D] sm:text-4xl">
            Our 5 Core Services &amp; Dedicated Websites
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4B5563]">
            Select any Kashi Service vertical below to view full service details, pricing packages, and submit a direct booking or quote request.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-full bg-[#15803D] px-5 py-2.5 text-xs font-extrabold text-white no-underline transition hover:bg-[#14532D]"
            >
              <Calendar className="h-4 w-4" /> Book Salon Slot
            </Link>
            <Link
              href="/live-queue"
              className="inline-flex items-center gap-2 rounded-full border border-[#15803D]/30 bg-white px-5 py-2.5 text-xs font-bold text-[#15803D] no-underline transition hover:bg-[#ECFDF5]"
            >
              <Tv className="h-4 w-4" /> Track My Booking / Queue
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-[#D1FAE5] bg-[#DCFCE7] px-5 py-2.5 text-xs font-bold text-[#14532D] no-underline transition hover:bg-[#BBF7D0]"
            >
              <PhoneCall className="h-4 w-4" /> Request Callback
            </Link>
          </div>
        </div>
      </section>

      <section className="kashi-container py-7 sm:py-10">
        <h2 className="text-lg font-extrabold text-[#1F2937] sm:text-xl">All 5 Kashi Service Verticals</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ALL_SERVICES.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.title}
                className="kashi-card flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:border-[#86EFAC]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${srv.accent} text-white shadow-sm`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-[#D1FAE5] bg-[#ECFDF5] px-2.5 py-0.5 text-[10.5px] font-bold text-[#15803D]">
                      {srv.badge}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-base font-extrabold text-[#1F2937]">{srv.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">{srv.description}</p>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-[#E2E8F0] pt-3.5">
                  <Link
                    href={srv.href}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#15803D] py-2.5 px-3 text-xs font-bold text-white no-underline hover:bg-[#14532D]"
                  >
                    Open Website &amp; Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/contact"
                    className="rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-3 py-2.5 text-xs font-bold text-[#14532D] no-underline hover:bg-[#DCFCE7]"
                  >
                    Request
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
