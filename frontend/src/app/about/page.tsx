import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Building2, CheckCircle2, Mail, MapPin, Phone, ShieldCheck, Sparkles, UserCheck, Users, ArrowRight } from 'lucide-react';
import { KASHI_HQ } from '@/lib/format';

export const metadata: Metadata = {
  title: 'About Us — Kashi Service Enterprise Group (Est. 2011)',
  description:
    'Founded in 2011 by Er. RB Maurya in Nai Bazzar, Sarnath, Varanasi — trusted beauty studio & academy, event production, VDA plotting, commercial offices, electronics, construction, cinema & software training.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F8F5F0] pb-24 lg:pb-14">
      <section className="border-b border-[#E5E7EB] bg-white py-8 sm:py-12">
        <div className="kashi-container">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F8F5F0] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
            <Sparkles className="h-3.5 w-3.5 text-[#18181B]" /> {KASHI_HQ.legacyLabel}
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#09090B] sm:text-4xl">
            Varanasi&apos;s Multi-Vertical Service &amp; Technology House
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#6B7280] sm:text-base">
            Established in <strong className="text-[#09090B]">{KASHI_HQ.foundedYear}</strong> by{' '}
            <strong className="text-[#09090B]">{KASHI_HQ.founderName}</strong> ({KASHI_HQ.founderRole}) at{' '}
            {KASHI_HQ.shortAddress} with a mission to deliver transparent pricing, genuine products, certified skill education, and seamless digital booking across all 9 essential household &amp; enterprise divisions.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: `Serving Since ${KASHI_HQ.foundedYear}`, value: '15+ Years', icon: ShieldCheck },
              { label: 'Active Divisions', value: '9+', icon: Building2 },
              { label: 'Certified Courses', value: '8+', icon: Award },
              { label: 'Happy Clients & Buyers', value: '2,500+', icon: Users },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="kashi-card p-4">
                  <Icon className="h-5 w-5 text-[#18181B]" />
                  <p className="mt-2 text-2xl font-extrabold text-[#09090B]">{stat.value}</p>
                  <p className="text-xs font-medium text-[#6B7280]">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="kashi-container py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="kashi-card p-6">
            <h2 className="text-lg font-extrabold text-[#1F2937]">Why Families &amp; Enterprises Trust Kashi Service</h2>
            <ul className="mt-4 space-y-3 text-sm text-[#6B7280]">
              {[
                'Golden Beauty Parlour: Hygienic luxury bridal suites, genuine salon-grade products, and practical academy quotas.',
                'Jay Gurudev Events: End-to-end wedding decor, trained crew supervisors, and certified audio/lighting servers.',
                'KashiPlot Real Estate: 100% VDA & RERA verified residential colonies with transparent documentation.',
                'Commercial Rent & Bijli: Prime commercial showrooms & IT suites with digital sub-meter electricity readings.',
                'RB Software & Computer Academy: Enterprise SaaS builds alongside hands-on internships, CCC, Tally Prime GST & ADCA.',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#18181B]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="kashi-card flex flex-col justify-between p-6">
            <div>
              <h2 className="text-lg font-extrabold text-[#1F2937]">Founder Leadership &amp; Official Head Office</h2>
              <div className="mt-4 space-y-3 text-sm text-[#6B7280]">
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F5F0] p-4">
                  <p className="flex items-center gap-1.5 font-extrabold text-[#09090B] m-0">
                    <UserCheck className="h-4 w-4 text-[#18181B]" /> Founder: {KASHI_HQ.founderName}
                  </p>
                  <p className="mt-1 text-xs m-0">
                    {KASHI_HQ.founderRole} • Founded in <strong>{KASHI_HQ.foundedYear}</strong> (15+ Years Legacy)
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-[#09090B] m-0">
                    <Mail className="h-3.5 w-3.5" /> {KASHI_HQ.email}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F5F0] p-4">
                  <p className="flex items-center gap-1.5 font-extrabold text-[#09090B] m-0">
                    <MapPin className="h-4 w-4 text-[#18181B]" /> Kashi Service Head Office (Only Branch)
                  </p>
                  <p className="mt-1 text-xs m-0">{KASHI_HQ.fullAddress}</p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-[#09090B] m-0">
                    <Phone className="h-3.5 w-3.5" /> Direct Desk: {KASHI_HQ.phoneDisplay}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/explore" className="kashi-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs no-underline">
                Explore All Services <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/contact" className="kashi-btn-gold inline-flex items-center gap-2 px-5 py-2.5 text-xs no-underline">
                Contact Desk
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
