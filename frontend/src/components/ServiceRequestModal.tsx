'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, Send, Sparkles } from 'lucide-react';
import { publicService, verticalsService } from '@/services/apiServices';

export interface RequestTarget {
  serviceType: 'parlour' | 'events' | 'plotting' | 'rent' | 'software' | (string & {});
  title: string;
  subtitle?: string;
  priceLabel?: string;
  details?: string;
  specs?: string[];
}

export function ServiceRequestModal({
  target,
  onClose,
}: {
  target: RequestTarget | null;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  if (!target) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!target) return;
    setSubmitting(true);
    try {
      const fullNotes = [
        `Requested: ${target.title}`,
        target.priceLabel ? `Price/Rate: ${target.priceLabel}` : '',
        preferredDate ? `Preferred Date: ${preferredDate}` : '',
        notes.trim(),
      ]
        .filter(Boolean)
        .join(' | ');

      if (target.serviceType === 'software') {
        await verticalsService.submitSoftwareInquiry({
          clientName: name.trim(),
          phone: phone.trim(),
          projectType: target.title,
          details: fullNotes,
        });
      } else {
        await publicService.createInquiry({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          serviceType: target.serviceType,
          serviceName: target.title,
          notes: fullNotes,
        });
      }
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1F2937]/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="kashi-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAFAFA] px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-[#09090B]">
              <Sparkles className="h-3 w-3 text-[#18181B]" /> Full Details &amp; Request
            </span>
            <h3 className="mt-2 text-lg font-extrabold text-[#09090B]">{target.title}</h3>
            {target.subtitle && <p className="text-xs text-[#6B7280]">{target.subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#09090B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {(target.priceLabel || target.details || (target.specs && target.specs.length > 0)) && (
          <div className="mt-4 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-2">
            {target.priceLabel && (
              <p className="text-sm font-extrabold text-[#09090B]">
                Rate / Estimate: <span className="text-[#18181B]">{target.priceLabel}</span>
              </p>
            )}
            {target.details && <p className="text-xs leading-relaxed text-[#6B7280]">{target.details}</p>}
            {target.specs && target.specs.length > 0 && (
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {target.specs.map((sp) => (
                  <li key={sp} className="flex items-center gap-1.5 text-xs font-semibold text-[#1F2937]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#18181B]" /> {sp}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {sent ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h4 className="mt-2 text-base font-extrabold text-emerald-900">Request Received!</h4>
            <p className="mt-1 text-xs text-emerald-700">
              Our coordinator has received your inquiry for <strong>{target.title}</strong> and will call you shortly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-xl bg-emerald-700 px-5 py-2 text-xs font-bold text-white border-0 cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#09090B]">
              Request Callback / Quote / Visit
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Your Full Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs outline-none focus:border-[#09090B] focus:bg-white"
              />
              <input
                required
                placeholder="Phone / WhatsApp *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs outline-none focus:border-[#09090B] focus:bg-white"
              />
            </div>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs outline-none focus:border-[#09090B] focus:bg-white"
            />
            <textarea
              rows={2}
              placeholder="Any specific question, date or requirement..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs outline-none focus:border-[#09090B] focus:bg-white"
            />
            <button
              type="submit"
              disabled={submitting}
              className="kashi-btn-primary flex w-full items-center justify-center gap-2 border-0 py-3 text-xs font-bold cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
