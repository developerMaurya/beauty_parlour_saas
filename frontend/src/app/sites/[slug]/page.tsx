'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
  X,
  Youtube,
  CheckCircle2,
} from 'lucide-react';
import { verticalsService } from '@/services/apiServices';
import { apiRequest } from '@/lib/api';

type DynamicSite = {
  id: string;
  businessName: string;
  slug: string;
  status: 'ACTIVE' | 'INACTIVE';
  primaryColor?: string;
  fontFamily?: string;
  logoUrl?: string;
  heroImageUrl?: string;
  aboutImageUrl?: string;
  galleryImages?: string[];
  services?: Array<{ title: string; price?: string; description?: string }>;
  phone?: string;
  email?: string;
  address?: string;
  homeContent?: string;
  aboutContent?: string;
  contactContent?: string;
  youtubeLinks?: string[];
};

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    const v = u.searchParams.get('v');
    if (v) return `https://www.youtube.com/embed/${v}`;
    if (u.pathname.includes('/embed/')) return url;
    return null;
  } catch {
    return null;
  }
}

export default function DynamicPublicSitePage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || '').trim();

  const [site, setSite] = useState<DynamicSite | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoomImg, setZoomImg] = useState<string | null>(null);

  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqMsg, setInqMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await verticalsService.getDynamicSites(slug);
        const list = Array.isArray(res?.data) ? res.data : [];
        if (active) setSite(list[0] || null);
      } catch {
        if (active) setSite(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    if (slug) void load();
    return () => {
      active = false;
    };
  }, [slug]);

  async function handleInquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!site || !inqName.trim() || !inqPhone.trim()) return;
    setSubmitting(true);
    try {
      await apiRequest('/public/inquiry', {
        method: 'POST',
        body: JSON.stringify({
          name: inqName.trim(),
          customerName: inqName.trim(),
          phone: inqPhone.trim(),
          customerPhone: inqPhone.trim(),
          serviceType: site.businessName,
          serviceName: site.businessName,
          message: inqMsg.trim() || `Callback request from /sites/${site.slug}`,
          notes: inqMsg.trim() || `Callback request from /sites/${site.slug}`,
        }),
      });
      setSubmitted(true);
      const waDigits = String(site.phone || '7651972973').replace(/\D/g, '');
      const waNumber = waDigits.length === 10 ? `91${waDigits}` : waDigits || '917651972973';
      const waText = encodeURIComponent(
        `Hello ${site.businessName},\nName: ${inqName.trim()}\nPhone: ${inqPhone.trim()}\nRequirement: ${inqMsg.trim() || 'Callback requested'}`,
      );
      if (typeof window !== 'undefined') {
        window.open(`https://wa.me/${waNumber}?text=${waText}`, '_blank', 'noopener,noreferrer');
      }
      setInqName('');
      setInqPhone('');
      setInqMsg('');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-slate-700 text-sm font-semibold">
        Loading website...
      </div>
    );
  }

  if (!site || String(site.status || '').toUpperCase() !== 'ACTIVE') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F8FAFC] px-4 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900 m-0">Website Not Available</h1>
        <p className="text-sm text-slate-600 m-0 max-w-md">
          The page <strong>/sites/{slug}</strong> is either inactive or has not been published yet.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white no-underline"
        >
          <ArrowLeft size={14} /> Back to Kashi Service Hub
        </Link>
      </div>
    );
  }

  const brand = site.primaryColor || '#4F46E5';
  const font = site.fontFamily || 'Inter, sans-serif';
  const gallery = Array.isArray(site.galleryImages) ? site.galleryImages.filter(Boolean) : [];
  const videos = Array.isArray(site.youtubeLinks) ? site.youtubeLinks.filter(Boolean) : [];
  const waDigits = String(site.phone || '7651972973').replace(/\D/g, '');
  const waNumber = waDigits.length === 10 ? `91${waDigits}` : waDigits || '917651972973';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900" style={{ fontFamily: font }}>
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {site.logoUrl ? (
              <img
                src={site.logoUrl}
                alt={site.businessName}
                className="h-9 w-9 rounded-lg object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div
                className="h-9 w-9 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shrink-0"
                style={{ background: brand }}
              >
                {site.businessName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                {site.businessName}
              </div>
              <div className="text-[10.5px] font-semibold text-slate-500">Powered by Kashi Service</div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-xs font-bold text-slate-600">
            <a href="#about" className="hover:text-slate-900 no-underline text-inherit">About</a>
            {gallery.length > 0 && <a href="#gallery" className="hover:text-slate-900 no-underline text-inherit">Gallery</a>}
            {videos.length > 0 && <a href="#videos" className="hover:text-slate-900 no-underline text-inherit">Videos</a>}
            <a href="#contact" className="hover:text-slate-900 no-underline text-inherit">Contact</a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 no-underline"
            >
              <ArrowLeft size={12} /> Main Hub
            </Link>
            <a
              href="#contact"
              className="inline-flex items-center rounded-lg px-3 py-1.5 text-[11px] font-bold text-white no-underline"
              style={{ background: brand }}
            >
              Enquire Now
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden text-white" style={{ background: brand }}>
        {site.heroImageUrl && (
          <img
            src={site.heroImageUrl}
            alt={site.businessName}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
        )}
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24 space-y-4">
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold tracking-wide">
            Official Website
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold m-0 max-w-3xl leading-tight">
            {site.businessName}
          </h1>
          {site.homeContent && (
            <p className="text-sm sm:text-lg text-white/95 max-w-2xl m-0 leading-relaxed">
              {site.homeContent}
            </p>
          )}
          <div className="flex flex-wrap gap-2.5 pt-2">
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-xs font-extrabold no-underline"
              style={{ color: brand }}
            >
              Send Inquiry
            </a>
            {site.phone && (
              <a
                href={`tel:${site.phone}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/10 px-5 py-2.5 text-xs font-bold text-white no-underline"
              >
                <Phone size={13} /> Call {site.phone}
              </a>
            )}
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hello ${site.businessName}, I want to enquire about your services.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white no-underline"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      {(site.aboutContent || site.aboutImageUrl) && (
        <section id="about" className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-6 md:grid-cols-2 items-center rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            {site.aboutImageUrl && (
              <img
                src={site.aboutImageUrl}
                alt={`About ${site.businessName}`}
                className="w-full h-64 sm:h-80 object-cover rounded-xl border border-slate-200 cursor-pointer"
                onClick={() => setZoomImg(site.aboutImageUrl || null)}
              />
            )}
            <div className="space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: brand }}>
                About Us
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 m-0">{site.businessName}</h2>
              <p className="text-sm text-slate-600 leading-relaxed m-0 whitespace-pre-line">
                {site.aboutContent}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Services Section */}
      {Array.isArray(site.services) && site.services.length > 0 && (
        <section id="services" className="mx-auto max-w-6xl px-4 py-8 space-y-4">
          <div className="text-center">
            <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: brand }}>
              Our Services
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 m-0 mt-1">What We Offer</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {site.services.map((sv, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-2">
                <div>
                  <div className="text-base font-extrabold text-slate-900">{sv.title}</div>
                  {sv.description && <p className="text-xs text-slate-600 mt-1 m-0 leading-relaxed">{sv.description}</p>}
                </div>
                {sv.price && (
                  <div className="text-sm font-extrabold pt-2 border-t border-slate-100" style={{ color: brand }}>
                    {sv.price}
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hello ${site.businessName}, I am interested in "${sv.title}".`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white no-underline"
                  >
                    WhatsApp
                  </a>
                  {site.phone && (
                    <a
                      href={`tel:${site.phone}`}
                      className="flex-1 text-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-800 no-underline"
                    >
                      Call
                    </a>
                  )}
                  <a
                    href="#contact"
                    onClick={() => setInqMsg(`Interested in: ${sv.title}`)}
                    className="flex-1 text-center rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-white no-underline"
                    style={{ background: brand }}
                  >
                    Enquire
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery Section */}
      {gallery.length > 0 && (
        <section id="gallery" className="mx-auto max-w-6xl px-4 py-8 space-y-4">
          <div className="text-center">
            <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: brand }}>
              Photo Gallery
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 m-0 mt-1">Our Work &amp; Showcase</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {gallery.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setZoomImg(img)}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white p-0 cursor-pointer group"
              >
                <img
                  src={img}
                  alt={`Gallery ${i + 1}`}
                  className="w-full h-44 object-cover transition group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* YouTube Videos Section */}
      {videos.length > 0 && (
        <section id="videos" className="mx-auto max-w-6xl px-4 py-8 space-y-4">
          <div className="text-center">
            <div className="text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1" style={{ color: brand }}>
              <Youtube size={14} /> Videos
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 m-0 mt-1">Watch &amp; Explore</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {videos.map((url, i) => {
              const embed = getYouTubeEmbedUrl(url);
              return (
                <div key={i} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                  {embed ? (
                    <div className="aspect-video w-full">
                      <iframe
                        src={embed}
                        title={`Video ${i + 1}`}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : null}
                  <div className="p-3 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">Video #{i + 1}</span>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold no-underline"
                      style={{ color: brand }}
                    >
                      Open on YouTube <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Contact & Direct Callback Inquiry */}
      <section id="contact" className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-6 md:grid-cols-2 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: brand }}>
                Contact Us
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 m-0 mt-1">Get in Touch</h2>
              {site.contactContent && (
                <p className="text-sm text-slate-600 mt-1 m-0">{site.contactContent}</p>
              )}
            </div>
            <div className="space-y-3 text-sm text-slate-700">
              {site.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone size={16} style={{ color: brand }} />
                  <a href={`tel:${site.phone}`} className="font-bold text-slate-900 no-underline">{site.phone}</a>
                </div>
              )}
              {site.email && (
                <div className="flex items-center gap-2.5">
                  <Mail size={16} style={{ color: brand }} />
                  <a href={`mailto:${site.email}`} className="font-semibold text-slate-800 no-underline">{site.email}</a>
                </div>
              )}
              {site.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin size={16} className="mt-0.5 shrink-0" style={{ color: brand }} />
                  <span>{site.address}</span>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleInquiry} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-extrabold text-slate-900 m-0">Send Direct Inquiry</h3>
            {submitted && (
              <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800">
                <CheckCircle2 size={14} /> Inquiry sent! Our team will call you shortly.
              </div>
            )}
            <input
              required
              placeholder="Your Full Name *"
              value={inqName}
              onChange={(e) => setInqName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
            />
            <input
              required
              placeholder="Phone / WhatsApp *"
              value={inqPhone}
              onChange={(e) => setInqPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
            />
            <textarea
              rows={3}
              placeholder="Message / Requirement"
              value={inqMsg}
              onChange={(e) => setInqMsg(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border-0 px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
              style={{ background: brand }}
            >
              <Send size={13} /> {submitting ? 'Sending...' : 'Send Inquiry'}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} <strong>{site.businessName}</strong> • Powered by{' '}
        <Link href="/" className="font-bold text-slate-800 no-underline">
          Kashi Service
        </Link>
      </footer>

      {/* Image Zoom Lightbox */}
      {zoomImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoomImg(null)}
        >
          <button
            type="button"
            onClick={() => setZoomImg(null)}
            className="absolute top-4 right-4 rounded-full bg-white/20 border-0 p-2 text-white cursor-pointer"
          >
            <X size={20} />
          </button>
          <img
            src={zoomImg}
            alt="Zoom preview"
            className="max-h-[90vh] max-w-[95vw] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
