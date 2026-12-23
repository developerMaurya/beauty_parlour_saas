'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  HardHat,
  Phone,
  Plus,
  ShoppingCart,
  Trash2,
  Send,
} from 'lucide-react';
import { verticalsService } from '@/services/apiServices';
import { apiRequest } from '@/lib/api';

type BuildingItem = {
  id: string;
  name: string;
  size?: string;
  totalQty: number;
  availableQty: number;
  ratePerDay: number;
  description?: string;
};

type CartItem = BuildingItem & { qty: number };

const PHONE = '7651972973';
const WA_NUMBER = '917651972973';

export function ConstructionClient() {
  const [items, setItems] = useState<BuildingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await verticalsService.getBuildingItems();
        if (active && Array.isArray(res?.data)) setItems(res.data);
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  function addToCart(item: BuildingItem) {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.id === item.id);
      if (idx >= 0) {
        return prev.map((c, i) =>
          i === idx ? { ...c, qty: Math.min(item.availableQty, c.qty + 1) } : c,
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }

  function updateQty(id: string, qty: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: Math.max(0, Math.min(c.availableQty, qty)) } : c))
        .filter((c) => c.qty > 0),
    );
  }

  const perDayTotal = cart.reduce((s, c) => s + c.qty * Number(c.ratePerDay || 0), 0);

  async function submitBooking(e: React.FormEvent, isSiteVisit = false) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    try {
      const summary = isSiteVisit
        ? `Site Visit & Consultation (₹600) — ${address.trim()} ${note.trim()}`
        : `Building Accessories Rental: ${cart.map((c) => `${c.name}${c.size ? ` (${c.size})` : ''} x${c.qty}`).join(', ')} (₹${perDayTotal}/day) — ${address.trim()} ${note.trim()}`;

      await apiRequest('/public/inquiry', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          customerName: name.trim(),
          phone: phone.trim(),
          customerPhone: phone.trim(),
          serviceType: isSiteVisit ? 'Building Consultation' : 'Building Accessories Rental',
          serviceName: isSiteVisit ? 'Site Visit (₹600)' : 'Shuttering & Accessories Cart',
          message: summary,
          notes: summary,
        }),
      });
      setSubmitted(true);
      const waText = encodeURIComponent(`Hello Kashi Service,\nName: ${name.trim()}\nPhone: ${phone.trim()}\n${summary}`);
      if (typeof window !== 'undefined') {
        window.open(`https://wa.me/${WA_NUMBER}?text=${waText}`, '_blank', 'noopener,noreferrer');
      }
      setCart([]);
      setNote('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#09090B]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6E0D5] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link href="/" className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#09090B] no-underline inline-flex items-center gap-1">
              <ArrowLeft size={13} /> Main Hub
            </Link>
            <div className="inline-flex items-center gap-1.5 font-extrabold text-sm sm:text-base">
              <HardHat size={18} className="text-amber-600" /> Building Accessories &amp; Consultation
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href={`tel:${PHONE}`} className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-[#09090B] no-underline">
              <Phone size={12} /> {PHONE}
            </a>
            <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white no-underline">
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        {/* ₹600 Site Visit & Consultation Banner */}
        <section className="rounded-2xl border border-amber-300 bg-gradient-to-r from-[#09090B] to-zinc-800 text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block rounded-full bg-amber-400 text-[#09090B] px-3 py-0.5 text-[11px] font-extrabold">
              Site Visit &amp; Guidance • ₹600 / Visit
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold m-0">
              Building Accessories on Rent &amp; On-Site Consultation
            </h1>
            <p className="text-xs sm:text-sm text-zinc-200 m-0 leading-relaxed">
              Rent Patra, Balli, Shuttering Ply, Iron Channels &amp; more by the day. Need expert guidance on your construction site? Book a ₹600 site visit for hands-on planning &amp; supervision.
            </p>
          </div>
          <a href="#booking-form" className="shrink-0 rounded-xl bg-amber-400 px-5 py-3 text-xs font-extrabold text-[#09090B] no-underline">
            Book ₹600 Site Visit
          </a>
        </section>

        {/* Live Building Accessories Grid */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold m-0">Available Accessories on Rent ({items.length})</h2>
            <p className="text-xs text-zinc-600 m-0 mt-0.5">Add multiple items to your cart and submit one rental request.</p>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-6 text-center text-xs text-zinc-600">Loading items from database...</div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-6 text-center text-xs text-zinc-600">No items added yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <div key={item.id} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 flex flex-col justify-between gap-3 shadow-xs">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-extrabold m-0">{item.name}</h3>
                        {item.size ? (
                          <span className="rounded-full bg-[#F3EFE7] px-2.5 py-0.5 text-[10.5px] font-bold">{item.size}</span>
                        ) : null}
                      </div>
                      {item.description ? <p className="text-xs text-zinc-600 mt-1 m-0">{item.description}</p> : null}
                    </div>
                    <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                      <div>
                        <div className="text-sm font-extrabold text-indigo-700">₹{item.ratePerDay} / pc / day</div>
                        <div className="text-[11px] text-emerald-700 font-semibold">Available: {item.availableQty} pcs</div>
                      </div>
                      {inCart ? (
                        <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-50 px-2 py-1">
                          <button type="button" onClick={() => updateQty(item.id, inCart.qty - 1)} className="border-0 bg-transparent font-extrabold text-sm cursor-pointer">−</button>
                          <span className="text-xs font-extrabold min-w-[20px] text-center">{inCart.qty}</span>
                          <button type="button" onClick={() => updateQty(item.id, inCart.qty + 1)} className="border-0 bg-transparent font-extrabold text-sm cursor-pointer">+</button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={item.availableQty <= 0}
                          onClick={() => addToCart(item)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#09090B] border-0 px-3 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-40"
                        >
                          <Plus size={13} /> Add
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Cart & Direct Inquiry Form */}
        <section id="booking-form" className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold m-0 inline-flex items-center gap-1.5">
                <ShoppingCart size={16} /> Your Rental Cart ({cart.length})
              </h3>
              <span className="text-sm font-extrabold text-emerald-700">₹{perDayTotal.toLocaleString('en-IN')} / day</span>
            </div>
            {cart.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-center text-xs text-zinc-500">
                Select any accessories above to build your cart, or book a ₹600 site visit on the right.
              </div>
            ) : (
              <div className="space-y-2">
                {cart.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs">
                    <span><strong>{c.name}</strong> {c.size ? `(${c.size})` : ''} × {c.qty} pcs</span>
                    <div className="inline-flex items-center gap-2">
                      <strong>₹{(c.qty * c.ratePerDay).toLocaleString('en-IN')}/day</strong>
                      <button type="button" onClick={() => updateQty(c.id, 0)} className="border-0 bg-transparent text-rose-600 cursor-pointer p-0"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={(e) => void submitBooking(e, cart.length === 0)} className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold m-0">
              {cart.length > 0 ? 'Request Rental Booking' : 'Book ₹600 Site Visit / Inquiry'}
            </h3>
            {submitted && (
              <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800">
                <CheckCircle2 size={14} /> Request saved! Opening WhatsApp...
              </div>
            )}
            <input required placeholder="Your Full Name *" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs outline-none" />
            <input required placeholder="Phone / WhatsApp *" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs outline-none" />
            <input placeholder="Site Address / Location" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs outline-none" />
            <textarea rows={2} placeholder="Requirement / Notes" value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs outline-none" />
            <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-4 py-2.5 text-xs font-bold text-white cursor-pointer">
              <Send size={13} /> {submitting ? 'Submitting...' : cart.length > 0 ? 'Book Cart + Send WhatsApp' : 'Book ₹600 Site Visit + WhatsApp'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
