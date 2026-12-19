'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  Send,
  Sparkles,
  ExternalLink,
  PlayCircle,
  Image as ImageIcon,
  Clock,
  Layers,
  Package,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { publicService, verticalsService } from '@/services/apiServices';

export interface RequestTarget {
  serviceType: 'parlour' | 'events' | 'plotting' | 'rent' | 'software' | (string & {});
  title: string;
  subtitle?: string;
  priceLabel?: string;
  approxTime?: string;
  serviceMode?: string;
  productsUsed?: string;
  whatWeDo?: string;
  details?: string;
  specs?: string[];
  metaChips?: Array<{ label: string; value: string }>;
  imageUrl?: string;
  gallery?: string[];
  videoUrl?: string;
  externalLink?: string;
  externalLinkLabel?: string;
}

function getYouTubeEmbed(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const match =
    trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/) ||
    trimmed.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})/);
  return match?.[1] ? `https://www.youtube.com/embed/${match[1]}` : null;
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
  const [address, setAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [adminWaNumber, setAdminWaNumber] = useState('917651972973');
  const [replyWaUrl, setReplyWaUrl] = useState('');

  useEffect(() => {
    setSent(false);
    setReplyWaUrl('');
  }, [target?.title]);

  useEffect(() => {
    if (!target) return;
    publicService
      .getWebsite()
      .then((res: any) => {
        const extra = res?.data?.website?.extra || res?.data?.config?.extra || {};
        const raw = String(extra.whatsappPhone || extra.contactPhone || '7651972973').replace(/\D/g, '');
        if (raw.length >= 10) setAdminWaNumber(raw.length === 10 ? `91${raw}` : raw);
      })
      .catch(() => undefined);
  }, [target]);

  if (!target) return null;

  const directWaMessage = encodeURIComponent(
    [
      `Hello! I want to inquire about: ${target.title}`,
      target.priceLabel ? `Price/Rate: ${target.priceLabel}` : '',
      name.trim() ? `Name: ${name.trim()}` : '',
      phone.trim() ? `Phone: ${phone.trim()}` : '',
      address.trim() ? `Address: ${address.trim()}` : '',
      preferredDate ? `Date: ${preferredDate}` : '',
      notes.trim() ? `Note: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  );
  const directWaUrl = `https://wa.me/${adminWaNumber}?text=${directWaMessage}`;

  const displayGallery =
    target.gallery && target.gallery.length > 0
      ? target.gallery
      : target.imageUrl
        ? [target.imageUrl]
        : [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!target) return;
    setSubmitting(true);
    try {
      const fullNotes = [
        `Requested: ${target.title}`,
        target.priceLabel ? `Price/Rate: ${target.priceLabel}` : '',
        target.approxTime ? `Approx Time: ${target.approxTime}` : '',
        address.trim() ? `Full Address: ${address.trim()}` : '',
        preferredDate ? `Preferred Date: ${preferredDate}` : '',
        notes.trim(),
      ]
        .filter(Boolean)
        .join(' | ');

      if (target.serviceType === 'software') {
        await verticalsService.submitSoftwareInquiry({
          clientName: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          projectType: target.title,
          details: fullNotes,
        });
        setReplyWaUrl(directWaUrl);
      } else {
        const res: any = await publicService.createInquiry({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          address: address.trim(),
          serviceType: target.serviceType,
          serviceName: target.title,
          notes: fullNotes,
        });
        setReplyWaUrl(res?.whatsappUrl || res?.data?.whatsappUrl || directWaUrl);
      }
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1F2937]/65 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="kashi-card max-h-[92vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FAFAFA] border border-[#E5E7EB] px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-[#09090B]">
              <Sparkles className="h-3 w-3 text-[#18181B]" /> Complete Service / Plan Details &amp; Booking
            </span>
            <h3 className="mt-2 text-lg sm:text-xl font-extrabold text-[#09090B]">{target.title}</h3>
            {target.subtitle && <p className="text-xs font-medium text-[#6B7280] mt-0.5">{target.subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#09090B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {(target.priceLabel ||
          target.approxTime ||
          target.serviceMode ||
          target.productsUsed ||
          target.whatWeDo ||
          target.details ||
          (target.metaChips && target.metaChips.length > 0) ||
          (target.specs && target.specs.length > 0) ||
          displayGallery.length > 0 ||
          target.videoUrl ||
          target.externalLink) && (
          <div className="mt-4 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-3.5">
            {/* Hero Cover or Photo Gallery */}
            {displayGallery.length === 1 && (
              <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] aspect-[16/9] bg-white">
                <img
                  src={displayGallery[0]}
                  alt={target.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {/* Price + Time + Service Mode Highlight Cards */}
            {(target.priceLabel || target.approxTime || target.serviceMode) && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {target.priceLabel && (
                  <div className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2.5">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                      Rate / Estimate
                    </span>
                    <span className="mt-0.5 block text-sm font-extrabold text-[#09090B]">
                      {target.priceLabel}
                    </span>
                  </div>
                )}
                {target.approxTime && (
                  <div className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2.5">
                    <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                      <Clock className="h-3 w-3" /> Approx. Duration
                    </span>
                    <span className="mt-0.5 block text-xs font-extrabold text-[#09090B]">
                      {target.approxTime}
                    </span>
                  </div>
                )}
                {target.serviceMode && (
                  <div className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2.5">
                    <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                      <Layers className="h-3 w-3" /> Service Type
                    </span>
                    <span className="mt-0.5 block text-xs font-extrabold text-[#09090B]">
                      {target.serviceMode}
                    </span>
                  </div>
                )}
              </div>
            )}

            {target.metaChips && target.metaChips.length > 0 && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {target.metaChips.map((chip) => (
                  <div key={chip.label} className="rounded-xl border border-[#E5E7EB] bg-white px-2.5 py-2">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">{chip.label}</span>
                    <span className="block text-xs font-extrabold text-[#09090B] mt-0.5">{chip.value}</span>
                  </div>
                ))}
              </div>
            )}

            {target.productsUsed && (
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-3">
                <p className="m-0 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#09090B]">
                  <Package className="h-3.5 w-3.5 text-indigo-600" /> Products / Kits / Materials Used
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#374151] m-0">{target.productsUsed}</p>
              </div>
            )}

            {(target.whatWeDo || target.details) && (
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-3">
                <p className="m-0 text-[11px] font-extrabold uppercase tracking-wider text-[#09090B]">
                  What Is Covered &amp; Process
                </p>
                {target.details && (
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563] m-0">{target.details}</p>
                )}
                {target.whatWeDo && target.whatWeDo !== target.details && (
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280] m-0">{target.whatWeDo}</p>
                )}
              </div>
            )}

            {displayGallery.length > 1 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#09090B]">
                  <ImageIcon className="h-3.5 w-3.5" /> Photo Gallery ({displayGallery.length})
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {displayGallery.slice(0, 4).map((imgUrl, idx) => (
                    <a
                      key={`${imgUrl}-${idx}`}
                      href={imgUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-xl border border-[#E5E7EB] aspect-[16/10]"
                    >
                      <img src={imgUrl} alt={`${target.title} view ${idx + 1}`} className="h-full w-full object-cover transition hover:scale-105" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {target.videoUrl && (() => {
              const embed = getYouTubeEmbed(target.videoUrl);
              return (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#09090B]">
                      <PlayCircle className="h-3.5 w-3.5 text-rose-600" /> Site / Walkthrough Video
                    </span>
                    <a
                      href={target.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#09090B] underline"
                    >
                      Watch on YouTube <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  {embed && (
                    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] aspect-video bg-black">
                      <iframe
                        src={embed}
                        title={`${target.title} Video`}
                        className="h-full w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              );
            })()}

            {target.externalLink && (
              <div>
                <a
                  href={target.externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#09090B] bg-white px-3.5 py-2 text-xs font-extrabold text-[#09090B] no-underline hover:bg-[#09090B] hover:text-white transition"
                >
                  {target.externalLinkLabel || 'Open Live Link / Location Map'} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {target.specs && target.specs.length > 0 && (
              <div>
                <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#09090B]">
                  Key Features &amp; Deliverables ({target.specs.length})
                </p>
                <ul className="grid gap-1.5 sm:grid-cols-2 pl-0 list-none m-0">
                  {target.specs.map((sp) => (
                    <li key={sp} className="flex items-start gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1F2937]">
                      <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-emerald-600" /> <span>{sp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {sent ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h4 className="mt-2 text-base font-extrabold text-emerald-900">Request Received!</h4>
            <p className="mt-1 text-xs text-emerald-700">
              Our coordinator has received your inquiry &amp; address for <strong>{target.title}</strong> in our database and notified WhatsApp (+{adminWaNumber}).
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <a
                href={replyWaUrl || directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-extrabold text-white no-underline hover:bg-[#1ebe5d]"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Message on WhatsApp Now →
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-emerald-700 px-5 py-2 text-xs font-bold text-white border-0 cursor-pointer"
              >
                Done
              </button>
            </div>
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
            <div className="relative">
              <MapPin className="h-3.5 w-3.5 text-[#6B7280] absolute left-3 top-3" />
              <input
                required
                placeholder="Your Full Address * (House/Shop No., Locality, Landmark, City & PIN)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] pl-8 pr-3 py-2.5 text-xs outline-none focus:border-[#09090B] focus:bg-white"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs outline-none focus:border-[#09090B] focus:bg-white"
              />
              <input
                placeholder="Any specific question or requirement..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs outline-none focus:border-[#09090B] focus:bg-white"
              />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="submit"
                disabled={submitting}
                className="kashi-btn-primary flex w-full items-center justify-center gap-2 border-0 py-3 text-xs font-bold cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? 'Submitting...' : 'Submit Inquiry (Save to DB)'}
              </button>
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-xs font-extrabold text-white no-underline hover:bg-[#1ebe5d] transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat on WhatsApp ({adminWaNumber.slice(-10)})
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
