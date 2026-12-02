import Link from 'next/link';
import type { Metadata } from 'next';
import { MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { ssrFetch } from '@/lib/api';
import type { ColonyRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'KashiPlot Real Estate Colonies & Plots',
  description: 'Explore VDA-approved residential colonies, corner plots, road widths, and EMI token booking plans.',
};

export default async function PlottingPage() {
  const colonies = await ssrFetch<ColonyRecord[]>('/plotting/colonies', []);

  return (
    <div className="bg-emerald-50/20">
      <section className="bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-200">
            <MapPin className="h-3.5 w-3.5" /> KashiPlot Approved Freehold Colonies
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Verified Residential &amp; Commercial Plots
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
            Wide pitch roads, clear Registry/Dakhil-Kharij titles, perimeter security, and transparent Biswa/Sq.Ft pricing.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {colonies.map((colony) => (
            <div key={colony.id} className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" /> {colony.approvedBy || 'Approved Township'}
                    </span>
                    {colony.reraRegistration && (
                      <span className="text-xs font-semibold text-slate-500">{colony.reraRegistration}</span>
                    )}
                  </div>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-900">{colony.name}</h2>
                  <p className="mt-1 text-sm text-slate-600">{colony.location}</p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-emerald-50 px-4 py-2">
                    <p className="text-[11px] font-semibold text-emerald-700">Available</p>
                    <p className="text-lg font-extrabold text-emerald-900">{colony.availablePlots}</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 px-4 py-2">
                    <p className="text-[11px] font-semibold text-amber-700">Booked</p>
                    <p className="text-lg font-extrabold text-amber-900">{colony.bookedPlots}</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 px-4 py-2">
                    <p className="text-[11px] font-semibold text-slate-600">Rate/Sq.Yd</p>
                    <p className="text-lg font-extrabold text-slate-900">₹{Number(colony.pricePerSqYd).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(colony.plots || []).map((plot) => (
                  <div key={plot.id} className="rounded-2xl border border-slate-200 p-4 transition hover:border-emerald-400">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-extrabold text-slate-900">Plot #{plot.number}</span>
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
                    <p className="mt-2 text-xs text-slate-600">
                      Area: <strong>{plot.sizeSqFt} Sq.Ft</strong> ({plot.biswa} Biswa) • {plot.dimensions}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Facing: {plot.facing} • Road: {plot.roadWidth}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-base font-extrabold text-emerald-700">
                        ₹{Number(plot.price).toLocaleString('en-IN')}
                      </span>
                      <Link
                        href="/admin?tab=plotting"
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                      >
                        Manage <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

