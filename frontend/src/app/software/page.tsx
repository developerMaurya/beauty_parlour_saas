import Link from 'next/link';
import type { Metadata } from 'next';
import { Code2, Cpu, GraduationCap, ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { ssrFetch } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'RB Software & Tech Hub | Next.js, NestJS SaaS & Industrial Internships',
  description: 'Custom enterprise SaaS development, mobile apps, PostgreSQL cloud engineering, and 6-month live project internships.',
};

export default async function SoftwarePage() {
  const overview = await ssrFetch<{
    projects?: Array<{
      id: string;
      name: string;
      categoryName: string;
      description: string;
      services: string[];
      features: string[];
      price: number;
      status: string;
    }>;
    services?: Array<{ id: string; name: string; priceRange: string; description: string }>;
    internships?: Array<{
      id: string;
      title: string;
      trackType: string;
      techStack: string[];
      pricingModel: string;
      durationLabel: string;
      description: string;
    }>;
  }>('/software/overview', {});

  const projects = overview?.projects || [];
  const services = overview?.services || [];
  const internships = overview?.internships || [];

  return (
    <div className="bg-slate-950 text-slate-100">
      <section className="relative overflow-hidden border-b border-slate-800 bg-[#0b1120]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/15 px-3.5 py-1 text-xs font-bold text-sky-300">
            <Code2 className="h-3.5 w-3.5" /> RB Software &amp; Tech Hub
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Enterprise SaaS, Cloud APIs &amp; Industrial Tech Academy
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-slate-300 sm:text-base">
            Full-stack Next.js TypeScript frontends, high-concurrency NestJS + Supabase PostgreSQL architectures, and 6-month engineering internships.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/staff/software-dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-sky-400"
            >
              Open Software Engineer Desk <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/student"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-bold text-slate-200 transition hover:bg-slate-800"
            >
              Intern LMS Portal
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-white">
          <Cpu className="h-5 w-5 text-sky-400" /> Engineering Capabilities
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <p className="text-xs font-bold text-sky-400">{srv.priceRange}</p>
              <h3 className="mt-1.5 text-base font-bold text-white">{srv.name}</h3>
              <p className="mt-2 text-xs text-slate-400">{srv.description}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-12 flex items-center gap-2 text-2xl font-extrabold text-white">
          <Layers className="h-5 w-5 text-sky-400" /> Live Production Showcase
        </h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {projects.map((proj) => (
            <div key={proj.id} className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-sky-500/15 px-3 py-0.5 text-[11px] font-bold text-sky-300">
                  {proj.categoryName || 'SaaS'}
                </span>
                <span className="text-xs font-bold text-emerald-400">{proj.status}</span>
              </div>
              <h3 className="mt-3 text-xl font-extrabold text-white">{proj.name}</h3>
              <p className="mt-1.5 text-xs text-slate-400">{proj.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(proj.services || []).map((tag) => (
                  <span key={tag} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-12 flex items-center gap-2 text-2xl font-extrabold text-white">
          <GraduationCap className="h-5 w-5 text-emerald-400" /> Industrial Training &amp; Internships
        </h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {internships.map((prog) => (
            <div key={prog.id} className="rounded-3xl border border-emerald-500/30 bg-slate-900 p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400">{prog.trackType}</span>
                <span className="rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-bold text-emerald-300">
                  {prog.pricingModel}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-extrabold text-white">{prog.title}</h3>
              <p className="mt-1.5 text-xs text-slate-400">{prog.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(prog.techStack || []).map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-slate-200">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" /> {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

