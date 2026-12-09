'use client';

import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, Tag } from 'lucide-react';
import { publicService } from '@/services/apiServices';
import { ALL_SERVICE_VERTICALS, formatOptionalPrice, KASHI_HQ, parseSafeNumber } from '@/lib/format';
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
  const [customerAddress, setCustomerAddress] = useState('');
  const [branchId, setBranchId] = useState(branches[0]?.id || '');
  const [staffId, setStaffId] = useState('');
  const [serviceMode, setServiceMode] = useState<'IN_STORE' | 'HOME'>('IN_STORE');
  const [selectedPrimary, setSelectedPrimary] = useState<string>(
    services[0]?.id ? `srv:${services[0].id}` : packages[0]?.id ? `pkg:${packages[0].id}` : '',
  );
  const [selectedAddon, setSelectedAddon] = useState<string>('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [error, setError] = useState('');

  function resolveSelection(val: string) {
    if (!val) return null;
    if (val.startsWith('srv:')) {
      const id = val.slice(4);
      const s = services.find((item) => item.id === id);
      return s ? { kind: 'service' as const, id: s.id, name: s.name, price: parseSafeNumber(s.discountPrice || s.price) } : null;
    }
    if (val.startsWith('pkg:')) {
      const id = val.slice(4);
      const p = packages.find((item) => item.id === id);
      return p ? { kind: 'package' as const, id: p.id, name: p.name, price: parseSafeNumber(p.discountPrice || p.price) } : null;
    }
    if (val.startsWith('vert:')) {
      const slug = val.slice(5);
      const v = ALL_SERVICE_VERTICALS.find((item) => item.value === slug);
      return v ? { kind: 'vertical' as const, id: v.value, name: v.label, price: 0 } : null;
    }
    return null;
  }

  const primaryItem = resolveSelection(selectedPrimary);
  const addonItem = selectedAddon && selectedAddon !== selectedPrimary ? resolveSelection(selectedAddon) : null;
  const subtotal = (primaryItem?.price || 0) + (addonItem?.price || 0);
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
    if (!primaryItem) {
      setError('Please select a service from the dropdown.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      if (primaryItem.kind === 'vertical') {
        await publicService.createInquiry({
          name: customerName,
          phone: customerPhone,
          email: customerEmail || undefined,
          address: customerAddress.trim(),
          category: primaryItem.id.toUpperCase(),
          message: `[Direct Booking Request — ${primaryItem.name}] Mode: ${serviceMode} | Preferred Slot: ${date} at ${timeSlot}${customerAddress ? ` | Address: ${customerAddress.trim()}` : ''}${notes ? ` | Notes: ${notes}` : ''}`,
        });
        setBookingResult({
          appointmentNumber: `KSH-${Date.now().toString().slice(-6)}`,
          tokenDisplay: 'PRIORITY DESK',
          date,
          scheduledStartTime: timeSlot,
          totalAmount: 0,
          serviceLabel: primaryItem.name,
        });
        return;
      }

      const items = [primaryItem, ...(addonItem ? [addonItem] : [])];
      const chosenServices = items.filter((i) => i.kind === 'service').map(({ id, name, price }) => ({ id, name, price }));
      const chosenPackages = items.filter((i) => i.kind === 'package').map(({ id, name, price }) => ({ id, name, price }));

      const res = await publicService.createBooking({
        customerName,
        customerPhone,
        customerEmail,
        address: { fullAddress: customerAddress.trim() },
        branchId,
        staffId: staffId || undefined,
        serviceMode,
        date,
        scheduledStartTime: timeSlot,
        services: chosenServices,
        packages: chosenPackages,
        couponCode,
        totalAmount: total,
        notes: [customerAddress.trim() ? `Address: ${customerAddress.trim()}` : '', notes].filter(Boolean).join(' | '),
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
      <div className="mx-auto max-w-xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-lg">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#09090B]" />
        <h2 className="mt-4 font-display text-2xl font-bold text-[#09090B]">Booking Confirmed!</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Appointment <strong className="text-[#09090B]">{bookingResult.appointmentNumber}</strong> • Live Token{' '}
          <span className="rounded-lg bg-[#09090B] px-2.5 py-0.5 font-extrabold text-white">
            {bookingResult.tokenDisplay || `B-${bookingResult.tokenNumber}`}
          </span>
        </p>
        <p className="mt-4 text-xs text-zinc-600">
          {bookingResult.serviceLabel ? `${bookingResult.serviceLabel} • ` : ''}
          Date: {bookingResult.date} at {bookingResult.scheduledStartTime}
          {formatOptionalPrice(bookingResult.totalAmount) ? ` • Total: ${formatOptionalPrice(bookingResult.totalAmount)}` : ''}
          {` • Desk: ${KASHI_HQ.phoneDisplay}`}
        </p>
        <button
          type="button"
          onClick={() => setBookingResult(null)}
          className="mt-6 rounded-xl bg-[#09090B] px-6 py-2.5 text-sm font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
        >
          Book Another Appointment
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleBook}
      className="mx-auto max-w-3xl rounded-3xl border border-zinc-200 bg-white p-5 sm:p-8 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.1)] text-[#09090B]"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#09090B] m-0">
          <CalendarCheck className="h-5 w-5" /> Direct Appointment Booking Form
        </h2>
        <span className="rounded-full bg-[#09090B] px-3.5 py-1 text-xs font-extrabold text-white">
          {formatOptionalPrice(total) ? `Total: ${formatOptionalPrice(total)}` : 'Custom Quote / Consultation'}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">
            Select Service / Package *
          </label>
          <select
            required
            value={selectedPrimary}
            onChange={(e) => setSelectedPrimary(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm font-medium text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          >
            {services.length > 0 && (
              <optgroup label="Golden Beauty Parlour &amp; Salon Services">
                {services.map((srv) => {
                  const p = formatOptionalPrice(srv.discountPrice, srv.price);
                  return (
                    <option key={srv.id} value={`srv:${srv.id}`}>
                      {srv.name}
                      {p ? ` — ${p}` : ''}
                      {srv.durationMinutes ? ` (${srv.durationMinutes} min)` : ''}
                    </option>
                  );
                })}
              </optgroup>
            )}
            {packages.length > 0 && (
              <optgroup label="Bridal &amp; Combo Packages">
                {packages.map((pkg) => {
                  const p = formatOptionalPrice(pkg.discountPrice, pkg.price);
                  return (
                    <option key={pkg.id} value={`pkg:${pkg.id}`}>
                      {pkg.name}
                      {p ? ` — ${p}` : ''}
                    </option>
                  );
                })}
              </optgroup>
            )}
            <optgroup label="All Kashi Service Divisions (Booking &amp; Consultation)">
              {ALL_SERVICE_VERTICALS.map((vert) => (
                <option key={vert.value} value={`vert:${vert.value}`}>
                  {vert.label} — Direct Consultation &amp; Booking
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">
            Add Second Service (Optional Dropdown)
          </label>
          <select
            value={selectedAddon}
            onChange={(e) => setSelectedAddon(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          >
            <option value="">-- No Additional Service --</option>
            {services.map((srv) => {
              const p = formatOptionalPrice(srv.discountPrice, srv.price);
              return (
                <option key={srv.id} value={`srv:${srv.id}`}>
                  {srv.name}
                  {p ? ` — ${p}` : ''}
                </option>
              );
            })}
            {packages.map((pkg) => {
              const p = formatOptionalPrice(pkg.discountPrice, pkg.price);
              return (
                <option key={pkg.id} value={`pkg:${pkg.id}`}>
                  {pkg.name}
                  {p ? ` — ${p}` : ''}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Full Name *</label>
          <input
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Priya Singh"
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Mobile Number *</label>
          <input
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Full Address *</label>
          <input
            required
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            placeholder="House / Flat / Shop No., Street / Colony, Landmark, Varanasi & PIN"
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Service Mode *</label>
          <select
            value={serviceMode}
            onChange={(e) => setServiceMode(e.target.value as 'IN_STORE' | 'HOME')}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          >
            <option value="IN_STORE">In-Salon Studio Visit</option>
            <option value="HOME">Home Visit Service</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Branch *</label>
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Preferred Artist</label>
          <select
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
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
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Appointment Date *</label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Time Slot *</label>
          <select
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          >
            <option value="10:00">10:00 AM</option>
            <option value="11:00">11:00 AM</option>
            <option value="12:30">12:30 PM</option>
            <option value="14:00">02:00 PM</option>
            <option value="16:00">04:00 PM</option>
            <option value="17:30">05:30 PM</option>
            <option value="19:00">07:00 PM</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Email (Optional)</label>
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="guest@example.com"
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold text-[#09090B]">Special Notes / Home Address</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Address for home visit or styling preferences..."
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-sm text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white"
          />
        </div>

        <div className="sm:col-span-2 flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
          <div className="relative flex-1 min-w-[180px]">
            <Tag className="absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Promo Code (Optional)"
              className="w-full rounded-xl border border-zinc-300 bg-white py-2 pl-8 pr-3 text-xs uppercase text-[#09090B] outline-none focus:border-[#09090B]"
            />
          </div>
          <button
            type="button"
            onClick={applyCoupon}
            className="rounded-xl border border-[#09090B] bg-white px-4 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-[#09090B] hover:text-white transition"
          >
            Apply Code
          </button>
          {formatOptionalPrice(total) && (
            <div className="ml-auto text-right">
              <span className="block text-[10.5px] text-zinc-500">Total Payable</span>
              <span className="text-lg font-extrabold text-[#09090B]">{formatOptionalPrice(total)}</span>
            </div>
          )}
        </div>
      </div>

      {couponMsg && <p className="mt-2 text-xs font-semibold text-[#09090B]">{couponMsg}</p>}
      {error && <p className="mt-2 text-xs font-semibold text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting || !selectedPrimary}
        className="mt-5 w-full rounded-xl bg-[#09090B] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-zinc-800 disabled:opacity-50 border-0 cursor-pointer"
      >
        {submitting ? 'Confirming Booking...' : 'Confirm Booking & Get Live Token'}
      </button>
    </form>
  );
}
