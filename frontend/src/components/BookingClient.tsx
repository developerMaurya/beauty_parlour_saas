'use client';

import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, Home, Sparkles, Tag } from 'lucide-react';
import { publicService } from '@/services/apiServices';
import type { BranchItem, PackageItem, ServiceItem, StaffMember } from '@/types';

interface Props {
  branches: BranchItem[];
  services: ServiceItem[];
  packages: PackageItem[];
  staff: StaffMember[];
}

export function BookingClient({ branches, services, packages, staff }: Props) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [branchId, setBranchId] = useState(branches[0]?.id || '');
  const [staffId, setStaffId] = useState('');
  const [serviceMode, setServiceMode] = useState<'IN_STORE' | 'HOME'>('IN_STORE');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
    services[0]?.id ? [services[0].id] : [],
  );
  const [selectedPackageIds, setSelectedPackageIds] = useState<string[]>([]);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [error, setError] = useState('');

  const subtotal =
    services
      .filter((s) => selectedServiceIds.includes(s.id))
      .reduce((acc, s) => acc + Number(s.discountPrice || s.price || 0), 0) +
    packages
      .filter((p) => selectedPackageIds.includes(p.id))
      .reduce((acc, p) => acc + Number(p.discountPrice || p.price || 0), 0);

  const total = Math.max(0, subtotal - discount);

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    try {
      const res: any = await publicService.validateCoupon(couponCode.trim(), subtotal);
      if (res?.data?.valid) {
        setDiscount(Number(res.data.discountAmount || 0));
        setCouponMsg(`Applied! Saved ₹${res.data.discountAmount}`);
      } else {
        setDiscount(0);
        setCouponMsg(res?.data?.message || 'Invalid coupon');
      }
    } catch {
      setCouponMsg('Could not validate coupon');
    }
  }

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const chosenServices = services
        .filter((s) => selectedServiceIds.includes(s.id))
        .map((s) => ({ id: s.id, name: s.name, price: Number(s.discountPrice || s.price) }));
      const chosenPackages = packages
        .filter((p) => selectedPackageIds.includes(p.id))
        .map((p) => ({ id: p.id, name: p.name, price: Number(p.discountPrice || p.price) }));

      const res = await publicService.createBooking({
        customerName,
        customerPhone,
        customerEmail,
        branchId,
        staffId: staffId || undefined,
        serviceMode,
        date,
        scheduledStartTime: timeSlot,
        services: chosenServices,
        packages: chosenPackages,
        couponCode,
        totalAmount: total,
        notes,
      });
      setBookingResult(res.data);
    } catch (err: any) {
      setError(err?.message || 'Could not complete booking');
    } finally {
      setSubmitting(false);
    }
  }

  if (bookingResult) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-lg">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900">Booking Confirmed!</h2>
        <p className="mt-1 text-sm text-slate-600">
          Appointment <strong>{bookingResult.appointmentNumber}</strong> • Live Token{' '}
          <span className="rounded-lg bg-rose-100 px-2.5 py-0.5 font-extrabold text-rose-700">
            {bookingResult.tokenDisplay || `B-${bookingResult.tokenNumber}`}
          </span>
        </p>
        <p className="mt-4 text-xs text-slate-500">
          Date: {bookingResult.date} at {bookingResult.scheduledStartTime} • Total: ₹{Number(bookingResult.totalAmount)}
        </p>
        <button
          type="button"
          onClick={() => setBookingResult(null)}
          className="mt-6 rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white"
        >
          Book Another Appointment
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleBook} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {/* Service Selection */}
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Sparkles className="h-5 w-5 text-rose-600" /> 1. Choose Services &amp; Packages
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {services.map((srv) => {
              const checked = selectedServiceIds.includes(srv.id);
              return (
                <label
                  key={srv.id}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition ${
                    checked ? 'border-rose-500 bg-rose-50/70' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedServiceIds((prev) =>
                          prev.includes(srv.id) ? prev.filter((id) => id !== srv.id) : [...prev, srv.id],
                        )
                      }
                      className="accent-rose-600"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{srv.name}</p>
                      <p className="text-[11px] text-slate-500">{srv.durationMinutes} min</p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-rose-600">
                    ₹{Number(srv.discountPrice || srv.price)}
                  </span>
                </label>
              );
            })}
          </div>

          {packages.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-700">Bridal Combos</p>
              <div className="grid gap-3">
                {packages.map((pkg) => {
                  const checked = selectedPackageIds.includes(pkg.id);
                  return (
                    <label
                      key={pkg.id}
                      className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 ${
                        checked ? 'border-amber-500 bg-amber-50' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedPackageIds((prev) =>
                              prev.includes(pkg.id) ? prev.filter((id) => id !== pkg.id) : [...prev, pkg.id],
                            )
                          }
                          className="accent-amber-600"
                        />
                        <span className="text-xs font-bold text-slate-900">{pkg.name}</span>
                      </div>
                      <span className="text-xs font-extrabold text-amber-700">₹{Number(pkg.price)}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Customer Details */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900">2. Branch, Mode &amp; Guest Info</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Full Name *</label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Priya Singh"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Mobile Number *</label>
              <input
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Branch</label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Preferred Artist</label>
              <select
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              >
                <option value="">Any Available Senior Artist</option>
                {staff
                  .filter((st) => st.businessVertical !== 'SOFTWARE')
                  .map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.designation || 'Stylist'})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Appointment Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Time Slot</label>
              <input
                type="time"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Service Mode</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setServiceMode('IN_STORE')}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    serviceMode === 'IN_STORE' ? 'border-rose-600 bg-rose-50 text-rose-700' : 'border-slate-200'
                  }`}
                >
                  In-Salon Studio
                </button>
                <button
                  type="button"
                  onClick={() => setServiceMode('HOME')}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-bold ${
                    serviceMode === 'HOME' ? 'border-rose-600 bg-rose-50 text-rose-700' : 'border-slate-200'
                  }`}
                >
                  <Home className="h-3.5 w-3.5" /> Home Visit
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Email (Optional)</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="guest@example.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-xs font-bold text-slate-700">Special Notes / Address</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Venue address for home bridal or skin preferences..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Checkout Summary */}
      <div className="lg:col-span-4">
        <div className="sticky top-24 rounded-3xl border border-rose-200 bg-white p-6 shadow-md">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <CalendarCheck className="h-5 w-5 text-rose-600" /> Booking Summary
          </h3>
          <div className="mt-4 space-y-2 border-b border-slate-100 pb-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Services</span>
              <span className="font-bold">{selectedServiceIds.length + selectedPackageIds.length} items</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-bold">₹{subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon Discount</span>
                <span className="font-bold">-₹{discount}</span>
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Tag className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Promo (e.g. KASHI20)"
                className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-3 text-xs uppercase"
              />
            </div>
            <button
              type="button"
              onClick={applyCoupon}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white"
            >
              Apply
            </button>
          </div>
          {couponMsg && <p className="mt-1.5 text-[11px] font-semibold text-emerald-600">{couponMsg}</p>}

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm font-bold text-slate-700">Payable Total</span>
            <span className="text-2xl font-extrabold text-rose-600">₹{total}</span>
          </div>

          {error && <p className="mt-3 text-xs font-semibold text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting || (selectedServiceIds.length === 0 && selectedPackageIds.length === 0)}
            className="mt-5 w-full rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 py-3.5 text-sm font-bold text-white shadow-md shadow-rose-200 transition hover:brightness-110 disabled:opacity-50"
          >
            {submitting ? 'Confirming Token...' : 'Confirm Booking & Get Token'}
          </button>
        </div>
      </div>
    </form>
  );
}

