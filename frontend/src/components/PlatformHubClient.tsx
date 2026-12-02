'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Scissors,
  PartyPopper,
  Compass,
  Key,
  Code2,
  CheckCircle2,
  ArrowRight,
  Phone,
  MapPin,
  Mail,
  Send,
  Sparkles,
  UserCheck,
  Calendar,
} from 'lucide-react';
import { publicService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';

interface PlatformHubProps {
  servicesCount: number;
  packagesCount: number;
}

export function PlatformHubClient({ servicesCount, packagesCount }: PlatformHubProps) {
  const { user, openCustomerAuthModal } = useAuth();
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    phone: '',
    serviceType: 'parlour',
    preferredDate: '',
    message: '',
  });
  const [inquirySent, setInquirySent] = useState(false);

  const businessCards = [
    {
      id: 'BEAUTY',
      name: 'Golden Beauty Parlour & Salon',
      category: 'Luxury Salon & Beauty Academy',
      tagline: 'Bridal makeovers, hair styling, skin aesthetics & doorstep home treatments.',
      icon: Scissors,
      color: '#db2777',
      bgLight: '#fdf2f8',
      borderSoft: '#fbcfe8',
      route: '/golden-beauty',
      badge: `Open Now • ${servicesCount} Services`,
      spanClass: 'lg:col-span-2',
      features: [
        'Bridal & Pre-Bridal Luxury Makeovers',
        'Advanced Hair Spa, Styling & Keratin Treatment',
        `Skin Aesthetics, Facials & ${packagesCount || 3} Bridal Combos`,
        'Certified Beauty Training Academy Courses',
        'Verified Doorstep Home Services',
      ],
    },
    {
      id: 'EVENTS',
      name: 'Jay Gurudev Event & Management',
      category: 'Aadiyogi Stage Decor & Royal Weddings',
      tagline:
        'Aadiyogi Theme Stage + Royal Bridal Entry + Dry Ice & Cold Pyro in one grand turnkey combo.',
      icon: PartyPopper,
      color: '#d97706',
      bgLight: '#fffbeb',
      borderSoft: '#fde68a',
      route: '/events',
      badge: 'Wedding Special',
      spanClass: 'lg:col-span-2',
      features: [
        'Aadiyogi Theme Stage (Mahadev + Nandi + Trishul)',
        '15-Ft Illuminated Flower Arch Bridal Entry',
        'Heavy Dry Ice Fog & Cold Pyro Entry Crackers',
        'Fresh Floral & Luxury Lawn Decorations',
        'Direct Booking: +91 76519 72973 (Sarnath, Varanasi)',
      ],
    },
    {
      id: 'PLOTTING',
      name: 'Real Estate Plotting & Colonies',
      category: 'Residential Townships & Plots',
      tagline:
        'Prime residential plots, wide pitch roads, transparent registry & flexible monthly EMI plans.',
      icon: Compass,
      color: '#059669',
      bgLight: '#ecfdf5',
      borderSoft: '#a7f3d0',
      route: '/plotting',
      badge: 'RERA Verified',
      spanClass: 'lg:col-span-2',
      features: [
        'VDA Approved Freehold Residential Plots',
        '40 Ft & 30 Ft Wide Blacktop / RCC Roads',
        'Immediate Registry & Dakhil-Kharij Clarity',
        'Instant Plot Hold & Transparent EMI Plans',
      ],
    },
    {
      id: 'RENT',
      name: 'Office & Commercial Rent',
      category: 'Showrooms, IT Suites & Leasing',
      tagline:
        'Glass-facade retail showrooms, fiber-ready IT floors & digital electricity sub-meter billing.',
      icon: Key,
      color: '#0284c7',
      bgLight: '#f0f9ff',
      borderSoft: '#bae6fd',
      route: '/rent',
      badge: 'Commercial Leasing',
      spanClass: 'lg:col-span-3',
      features: [
        'Highway-Facing Commercial Showrooms & Godams',
        'Dual-Fiber Co-Working & Private IT Office Cabins',
        'Automated Digital Sub-Meter Electricity Unit Billing',
        '24x7 Power Backup, Lift Access & Parking',
      ],
    },
    {
      id: 'SOFTWARE',
      name: 'RB Software & Tech Hub',
      category: 'Custom SaaS, Apps & Tech Academy',
      tagline:
        'Enterprise cloud SaaS systems, mobile apps & 6-month live production industrial internships.',
      icon: Code2,
      color: '#4f46e5',
      bgLight: '#eef2ff',
      borderSoft: '#c7d2fe',
      route: '/software',
      badge: 'Live Production',
      spanClass: 'lg:col-span-3',
      features: [
        'Custom SaaS Web & Cross-Platform Mobile Engineering',
        'Scalable PostgreSQL & Cloud Backend Architecture',
        '6-Month Live Project Industrial Training & Internships',
        'Dedicated Mentorship & Verified Certificates',
      ],
    },
  ];

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!inquiryForm.name.trim() || !inquiryForm.phone.trim()) return;
    await publicService
      .createInquiry({
        customerName: inquiryForm.name.trim(),
        customerPhone: inquiryForm.phone.trim(),
        serviceType: inquiryForm.serviceType,
        serviceName:
          businessCards.find((b) => b.id.toLowerCase() === inquiryForm.serviceType)?.name ||
          'Kashi Service Inquiry',
        notes: inquiryForm.message.trim() || `Preferred date: ${inquiryForm.preferredDate}`,
      })
      .catch(() => undefined);
    setInquirySent(true);
    setInquiryForm({ name: '', phone: '', serviceType: 'parlour', preferredDate: '', message: '' });
    setTimeout(() => setInquirySent(false), 4500);
  }

  return (
    <div className="bg-[#fffdfa]">
      {/* Sleek Compact Full-Width Brand Header Strip */}
      <section className="border-b border-[#ede5f0] bg-gradient-to-r from-[#240333] via-[#560b47] to-[#9b5b0a] text-white">
        <div className="kashi-container flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:py-9">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <Sparkles size={12} /> Kashi Service Ecosystem
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
              Our 5 Specialized Businesses &amp; Client Services
            </h1>
            <p className="mt-1.5 text-sm text-white/85 sm:text-base">
              Book bridal makeovers, grand wedding stages, approved plots, commercial offices, or custom software — all under one trusted name.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f5b041] to-[#d97706] px-5 py-2.5 text-xs font-bold text-[#1e022d] shadow-md transition hover:brightness-105"
            >
              <Calendar size={15} /> Book Salon Slot
            </Link>
            {!user && (
              <button
                type="button"
                onClick={openCustomerAuthModal}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <UserCheck size={15} /> Customer Sign In / Register
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Full-Width Balanced 5-Card Bento Grid (3 on top row, 2 wide balanced on bottom row) */}
      <section className="kashi-container py-7 sm:py-9">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {businessCards.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.id}
                className={`${b.spanClass} flex flex-col justify-between rounded-2xl border bg-white p-5 sm:p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg`}
                style={{ borderColor: b.borderSoft }}
              >
                <div>
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl"
                      style={{ background: b.bgLight, color: b.color }}
                    >
                      <Icon size={22} />
                    </div>
                    <span
                      className="rounded-full px-3 py-1 text-[11px] font-bold"
                      style={{ background: b.bgLight, color: b.color }}
                    >
                      {b.badge}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">{b.name}</h2>
                  <p className="mt-0.5 text-xs font-semibold" style={{ color: b.color }}>
                    {b.category}
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{b.tagline}</p>

                  <ul className="mt-4 space-y-1.5">
                    {b.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[12.5px] text-slate-700">
                        <CheckCircle2 size={14} color={b.color} className="mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <Link
                    href={b.route}
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold text-white transition hover:opacity-95"
                    style={{ background: b.color }}
                  >
                    <span>Visit Website</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Clean Direct Inquiry & Contact Strip */}
      <section id="inquiry" className="kashi-container pb-10">
        <div className="grid gap-6 rounded-2xl border border-[#ede5f0] bg-white p-5 sm:p-7 shadow-sm lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf4ff] px-3 py-1 text-[11px] font-bold text-[#3a034e]">
              <Sparkles size={12} color="#c9820f" /> Instant Callback Desk
            </span>
            <h2 className="mt-2.5 text-xl font-bold text-slate-900 sm:text-2xl">
              Connect With Kashi Service
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Share your inquiry for salon bookings, wedding decor packages, plot site visits, office spaces, or software consultations.
            </p>
            <div className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-700">
              <p className="flex items-center gap-2.5 font-semibold">
                <Phone size={15} className="text-[#831843]" /> +91 98765 43210 / +91 76519 72973
              </p>
              <p className="flex items-center gap-2.5">
                <Mail size={15} className="text-[#831843]" /> hello@kashiservice.in
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-[#831843]" /> Naibazar Sathwa Road &amp; Lanka Complex, Varanasi
              </p>
            </div>
          </div>

          <form onSubmit={handleInquirySubmit} className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Your Full Name *"
              value={inquiryForm.name}
              onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#831843]"
            />
            <input
              required
              placeholder="Phone / WhatsApp Number *"
              value={inquiryForm.phone}
              onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#831843]"
            />
            <select
              value={inquiryForm.serviceType}
              onChange={(e) => setInquiryForm({ ...inquiryForm, serviceType: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#831843]"
            >
              <option value="parlour">Golden Beauty Parlour</option>
              <option value="events">Jay Gurudev Events</option>
              <option value="plotting">KashiPlot Real Estate</option>
              <option value="rent">Office &amp; Commercial Rent</option>
              <option value="software">RB Software Hub</option>
            </select>
            <input
              type="date"
              value={inquiryForm.preferredDate}
              onChange={(e) => setInquiryForm({ ...inquiryForm, preferredDate: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#831843]"
            />
            <textarea
              rows={2}
              placeholder="Write your service requirement..."
              value={inquiryForm.message}
              onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#831843]"
            />
            {inquirySent && (
              <div className="sm:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
                Inquiry submitted! Our coordinator will contact you shortly.
              </div>
            )}
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3a034e] via-[#831843] to-[#c9820f] py-3 text-sm font-bold text-white shadow transition hover:brightness-110"
            >
              <Send size={15} /> Send Inquiry
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
