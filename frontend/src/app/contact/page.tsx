'use client';

import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, MessageCircle } from 'lucide-react';
import { publicService } from '@/services/apiServices';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    serviceType: 'parlour',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await publicService.createInquiry({
        customerName: form.name.trim(),
        customerPhone: form.phone.trim(),
        customerEmail: form.email.trim(),
        serviceType: form.serviceType,
        serviceName: `Contact Form — ${form.serviceType.toUpperCase()}`,
        notes: form.message.trim(),
      });
      setSent(true);
      setForm({ name: '', phone: '', email: '', serviceType: 'parlour', message: '' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 lg:pb-14">
      <section className="border-b border-[#E5E7EB] bg-white py-8 sm:py-10">
        <div className="kashi-container">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">Get In Touch</span>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#15803D] sm:text-4xl">
            Contact Kashi Service Desk
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B7280]">
            Reach out for bridal consultations, event decor quotes, colony plot visits, commercial office rent, software builds, or computer training admissions.
          </p>
        </div>
      </section>

      <section className="kashi-container py-7 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            {[
              { icon: Phone, title: 'Direct Hotline & Event Desk', line1: '+91 98765 43210 (Kashi HQ)', line2: '+91 76519 72973 (Jay Gurudev Events)' },
              { icon: Mail, title: 'Official Email', line1: 'hello@kashiservice.in', line2: 'admin@kashiservice.in' },
              { icon: MapPin, title: 'Headquarters', line1: 'Lanka Main Highway & Harhua Ring Road', line2: 'Varanasi, Uttar Pradesh — 221005' },
              { icon: Clock, title: 'Working Hours', line1: 'Monday – Sunday: 09:00 AM – 08:30 PM', line2: '24x7 Online Booking & Live Queue Tracker' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="kashi-card flex items-start gap-3.5 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#15803D]">
                    <Icon className="h-5 w-5 text-[#16A34A]" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#1F2937]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[#6B7280]">{item.line1}</p>
                    <p className="text-xs text-[#6B7280]">{item.line2}</p>
                  </div>
                </div>
              );
            })}

            <a
              href="https://wa.me/919876543210?text=Hello%20Kashi%20Service%2C%20I%20would%20like%20assistance."
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#16a34a] py-3.5 text-xs font-extrabold text-white no-underline shadow-sm transition hover:brightness-105"
            >
              <MessageCircle className="h-4 w-4" /> Chat Instantly on WhatsApp
            </a>
          </div>

          <div className="kashi-card p-5 sm:p-7 lg:col-span-7">
            <h2 className="text-lg font-extrabold text-[#1F2937]">Send Direct Callback Inquiry</h2>
            <p className="mt-1 text-xs text-[#6B7280]">Your request is synced directly to the Kashi Admin Desk.</p>

            {sent && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" /> Inquiry submitted! Our team will reach out shortly.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1F2937]">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1F2937]">Phone / WhatsApp *</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1F2937]">Email (Optional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1F2937]">Service Vertical</label>
                <select
                  value={form.serviceType}
                  onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                >
                  <option value="parlour">Golden Beauty Parlour &amp; Academy</option>
                  <option value="events">Jay Gurudev Events &amp; Decor</option>
                  <option value="plotting">Real Estate Plotting</option>
                  <option value="rent">Office &amp; Commercial Rent</option>
                  <option value="software">RB Software &amp; Computer Training</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#1F2937]">Message / Requirement</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us your preferred date, service, plot inquiry, office size, or training batch..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="kashi-btn-primary inline-flex w-full sm:w-auto items-center justify-center gap-2 border-0 px-6 py-3 text-xs cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
