import Link from 'next/link';
import type { Metadata } from 'next';
import { Calendar, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { ssrFetch } from '@/lib/api';
import type { EventBookingRecord, EventCatalogRecord } from '@/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Jay Gurudev Event Decoration & Combo Packages',
  description: 'Book grand royal wedding stages, Vedic crystal mandaps, Dolby JBL DJ & lighting setups with live billing.',
};

export default async function EventsPage() {
  const [catalog, bookings] = await Promise.all([
    ssrFetch<EventCatalogRecord[]>('/events/catalog', []),
    ssrFetch<EventBookingRecord[]>('/events/bookings', []),
  ]);

  const packages = catalog.filter((i) => i.itemType === 'PACKAGE');
  const services = catalog.filter((i) => i.itemType !== 'PACKAGE');

  return (
    <div className="bg-amber-50/30">
      <section className="bg-gradient-to-br from-amber-950 via-orange-950 to-rose-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1 text-xs font-bold text-amber-200">
            <Calendar className="h-3.5 w-3.5" /> Jay Gurudev Event Productions &amp; Stage Decor
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Turnkey Wedding Stages, Mandaps &amp; Concert Audio
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-amber-100/90 sm:text-base">
            Every edit to a master event service automatically cascades to linked combo packages, advance receipts, and client balance bills.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admin?tab=events"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              Book Event &amp; Generate Bill <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
          <Sparkles className="h-5 w-5 text-amber-600" /> All-Inclusive Combo Packages
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="rounded-3xl border-2 border-amber-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold text-amber-800">
                    {pkg.categoryName || 'Combo Package'}
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold text-slate-900">{pkg.name}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{pkg.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold text-amber-600">₹{Number(pkg.finalPrice).toLocaleString('en-IN')}</p>
                  {Number(pkg.rate) > Number(pkg.finalPrice) && (
                    <p className="text-xs text-slate-400 line-through">₹{Number(pkg.rate).toLocaleString('en-IN')}</p>
                  )}
                </div>
              </div>
              {pkg.features && pkg.features.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {pkg.features.map((f) => (
                    <li key={f} className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                      <CheckCircle2 className="h-3.5 w-3.5 text-amber-600" /> {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <h2 className="mt-12 text-2xl font-extrabold text-slate-900">Individual Event Services</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">{srv.categoryName}</span>
              <h3 className="mt-1.5 text-base font-extrabold text-slate-900">{srv.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{srv.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-lg font-extrabold text-slate-900">₹{Number(srv.finalPrice).toLocaleString('en-IN')}</span>
                <span className="text-xs text-slate-500">{srv.setupTime || '4-6 hrs'}</span>
              </div>
            </div>
          ))}
        </div>

        {bookings.length > 0 && (
          <div className="mt-12 rounded-2xl border border-amber-200 bg-white p-6">
            <h3 className="text-lg font-extrabold text-slate-900">Recent Confirmed Productions</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4">Booking #</th>
                    <th className="py-2 pr-4">Client</th>
                    <th className="py-2 pr-4">Package / Service</th>
                    <th className="py-2 pr-4">Event Date</th>
                    <th className="py-2 pr-4">Advance Paid</th>
                    <th className="py-2">Balance Due</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-b border-slate-100">
                      <td className="py-2.5 pr-4 font-bold text-slate-900">{b.bookingNumber}</td>
                      <td className="py-2.5 pr-4">{b.customerName}</td>
                      <td className="py-2.5 pr-4">{b.itemName}</td>
                      <td className="py-2.5 pr-4">{b.eventDate}</td>
                      <td className="py-2.5 pr-4 font-bold text-emerald-600">₹{Number(b.advancePaid).toLocaleString('en-IN')} ({b.paymentMode})</td>
                      <td className="py-2.5 font-bold text-rose-600">₹{Number(b.balanceAmount).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

