import Link from 'next/link';
import type { Metadata } from 'next';
import { Building2, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import { ssrFetch } from '@/lib/api';
import type { RentalFloorRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Commercial Floor & Office Rent',
  description: 'Lease flagship showroom halls, co-working IT suites, godams, and automated electricity sub-meter spaces.',
};

export default async function RentPage() {
  const floors = await ssrFetch<RentalFloorRecord[]>('/rental-floors', []);

  return (
    <div className="bg-cyan-50/20">
      <section className="bg-gradient-to-br from-slate-950 via-cyan-950 to-indigo-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3.5 py-1 text-xs font-bold text-cyan-200">
            <Building2 className="h-3.5 w-3.5" /> Commercial Floors, Showrooms &amp; IT Suites
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Prime Business Floors &amp; Sub-Metered Leasing
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-cyan-100/90 sm:text-base">
            Glass-facade showrooms, fiber-ready IT floors, and automated digital electricity meter billing per unit.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {floors.map((floor) => (
            <div key={floor.id} className="rounded-3xl border border-cyan-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-cyan-600">{floor.code}</span>
                  <h2 className="text-2xl font-extrabold text-slate-900">{floor.name}</h2>
                </div>
                <span className="rounded-xl bg-cyan-50 px-4 py-2 text-xs font-bold text-cyan-900">
                  Total Floorplate: {floor.totalAreaSqFt.toLocaleString('en-IN')} Sq.Ft
                </span>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {(floor.halls || []).map((hall) => (
                  <div key={hall.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 p-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-cyan-700">{hall.totalCarpetSqFt} Sq.Ft Carpet</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            hall.status === 'AVAILABLE_FOR_LEASE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {hall.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-extrabold text-slate-900">{hall.title}</h3>
                      <p className="mt-1 text-xs text-slate-500">{hall.locationSpecs}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(hall.amenities || []).map((am) => (
                          <span key={am} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                            <CheckCircle2 className="h-3 w-3 text-cyan-600" /> {am}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-lg font-extrabold text-cyan-700">₹{Number(hall.monthlyRent).toLocaleString('en-IN')}/mo</p>
                        <p className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Zap className="h-3 w-3 text-amber-500" /> Deposit: ₹{Number(hall.securityDeposit).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <Link
                        href="/admin?tab=rent"
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white"
                      >
                        Lease Desk <ArrowRight className="h-3.5 w-3.5" />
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

