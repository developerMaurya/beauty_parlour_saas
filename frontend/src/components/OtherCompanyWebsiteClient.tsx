'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Building,
  MapPin,
  MessageCircle,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Navigation,
  ClipboardList,
  Home,
  FileText,
  Layers,
  Send,
} from 'lucide-react';
import type { OtherCompanyRecord } from '@/types';
import { publicService } from '@/services/apiServices';
import { ServiceRequestModal, type RequestTarget } from '@/components/ServiceRequestModal';

type WebsitePageTab = 'home' | 'about' | 'services' | 'registration' | 'contact';

export function OtherCompanyWebsiteClient({ company }: { company: OtherCompanyRecord }) {
  const [activeTab, setActiveTab] = useState<WebsitePageTab>('home');
  const [target, setTarget] = useState<RequestTarget | null>(null);

  const [regForm, setRegForm] = useState({
    name: '',
    phone: '',
    email: '',
    referenceNo: '',
    serviceName: company.servicesOffered?.[0]?.name || '',
    address: '',
    notes: '',
  });
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regReceipt, setRegReceipt] = useState<any | null>(null);
  const [regError, setRegError] = useState('');

  const [contactForm, setContactForm] = useState({ name: '', phone: '', message: '' });
  const [contactSent, setContactSent] = useState(false);

  const waDigits = String(company.whatsappNumber || company.contactPhone || '').replace(/\D/g, '');
  const waHref = waDigits
    ? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}?text=${encodeURIComponent(`Hello ${company.companyName}, I visited your website on Kashi Service and would like details.`)}`
    : null;

  const photos = Array.isArray(company.photos) ? company.photos : [];
  const services = Array.isArray(company.servicesOffered) ? company.servicesOffered : [];
  const highlights = Array.isArray(company.aboutHighlights) && company.aboutHighlights.length > 0
    ? company.aboutHighlights
    : ['Verified Service Partner', 'Transparent Pricing', 'Direct WhatsApp & Inquiry Desk'];
  const coverImage = company.heroImage || photos[0] || '';
  const aboutImg = company.aboutImage || photos[1] || photos[0] || '';
  const showRegistration = company.registrationEnabled !== false;
  const regTabLabel = company.registrationTabLabel || 'Registration';
  const brandTitle = company.websiteTitle || company.companyName;

  async function handleRegistrationSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRegError('');
    setRegSubmitting(true);
    try {
      const res = await publicService.registerForCompany(company.slug, {
        name: regForm.name.trim(),
        phone: regForm.phone.trim(),
        email: regForm.email.trim(),
        referenceNo: regForm.referenceNo.trim(),
        registrationType: regForm.serviceName || regTabLabel,
        address: regForm.address.trim(),
        notes: regForm.notes.trim(),
      });
      setRegReceipt(res?.data || { inquiryNumber: `REG-${Date.now().toString().slice(-6)}` });
      setRegForm({
        name: '',
        phone: '',
        email: '',
        referenceNo: '',
        serviceName: company.servicesOffered?.[0]?.name || '',
        address: '',
        notes: '',
      });
    } catch (err: any) {
      setRegError(err?.message || 'Registration failed. Please try again.');
    } finally {
      setRegSubmitting(false);
    }
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    await publicService.registerForCompany(company.slug, {
      name: contactForm.name.trim(),
      phone: contactForm.phone.trim(),
      registrationType: 'Website Contact Message',
      notes: contactForm.message.trim(),
    });
    setContactSent(true);
    setContactForm({ name: '', phone: '', message: '' });
  }

  const navItems: { id: WebsitePageTab; label: string; icon: any }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'about', label: 'About', icon: FileText },
    { id: 'services', label: `Services (${services.length})`, icon: Layers },
    ...(showRegistration
      ? [{ id: 'registration' as WebsitePageTab, label: regTabLabel, icon: ClipboardList }]
      : []),
    { id: 'contact', label: 'Contact', icon: Phone },
  ];

  return (
    <div className="min-h-screen bg-[#F8F5F0] pb-24 lg:pb-14 text-[#09090B]">
      {/* Branded Company Sub-Website Navigation Header */}
      <div className="border-b border-[#E6E0D5] bg-white sticky top-14 sm:top-[68px] z-30 shadow-2xs">
        <div className="kashi-container flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-[#F8F5F0] text-[#09090B] no-underline hover:border-[#09090B]"
              title="Back to Kashi Home"
            >
              <ArrowLeft size={14} />
            </Link>
            <div>
              <div className="text-sm sm:text-base font-extrabold text-[#09090B] leading-tight">
                {brandTitle}
              </div>
              <div className="text-[10.5px] font-semibold text-zinc-500">
                {company.category} • /company/{company.slug}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {navItems.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border-0 cursor-pointer transition ${
                    active
                      ? 'bg-[#09090B] text-white'
                      : 'bg-[#F8F5F0] text-[#09090B] hover:bg-[#F3EFE7]'
                  }`}
                >
                  <Icon size={13} /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* HERO SECTION (Shown on Home tab, compact header otherwise) */}
      {activeTab === 'home' && (
        <section className="border-b border-[#E6E0D5] bg-white">
          <div className="kashi-container py-8 sm:py-12">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-[#F3EFE7] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
                  <Building size={13} /> {company.heroTagline || company.category || 'Verified Partner Company'}
                </span>
                <h1 className="font-display mt-3.5 text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl lg:text-[2.75rem]">
                  {company.heroHeading || company.companyName}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
                  {company.heroSubheading || company.description || 'Verified Kashi Service partner delivering reliable products & services.'}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {showRegistration && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('registration')}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-xs sm:text-sm font-bold text-white border-0 cursor-pointer hover:bg-zinc-800 transition"
                    >
                      <ClipboardList size={15} /> {regTabLabel}
                    </button>
                  )}

                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#09090B] bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#09090B] no-underline hover:bg-[#F3EFE7] transition"
                    >
                      <MessageCircle size={16} /> WhatsApp ({company.whatsappNumber})
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setTarget({
                        serviceType: company.category?.toLowerCase() || 'other',
                        title: `${company.companyName} — Direct Service Inquiry`,
                        subtitle: `${company.category} • ${company.permanentLocation || company.state || ''}`,
                        details: `Send direct request to ${company.companyName}. Road/Village: ${company.roadAndVillage || ''}`,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-[#F8F5F0] px-4 py-3 text-xs sm:text-sm font-bold text-[#09090B] cursor-pointer hover:border-[#09090B] transition"
                  >
                    <Sparkles size={15} /> Send Service Request
                  </button>

                  {company.redirectUrl && (
                    <a
                      href={company.redirectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-xs sm:text-sm font-bold text-[#09090B] no-underline hover:border-[#09090B]"
                    >
                      External Portal <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-3xl border border-[#E6E0D5] bg-[#F3EFE7] shadow-md">
                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt={company.companyName}
                      className="h-64 sm:h-72 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-64 sm:h-72 flex-col items-center justify-center p-6 text-center text-zinc-500">
                      <Building size={42} className="text-[#09090B] mb-2" />
                      <p className="text-sm font-bold text-[#09090B] m-0">{brandTitle}</p>
                      <p className="text-xs text-zinc-500 m-0">{company.category}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="kashi-container py-8 space-y-8">
        {/* ABOUT SECTION (Shown on Home + About tab) */}
        {(activeTab === 'home' || activeTab === 'about') && (
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-6">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className={aboutImg ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <span className="inline-block rounded-full bg-[#F3EFE7] px-3 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#09090B]">
                  About Us
                </span>
                <h2 className="font-display mt-2 text-2xl font-bold text-[#09090B] m-0">
                  {company.aboutTitle || `About ${company.companyName}`}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 m-0">
                  {company.aboutDescription || company.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {highlights.map((hl) => (
                    <span
                      key={hl}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-[#F8F5F0] px-3 py-1.5 text-xs font-bold text-[#09090B]"
                    >
                      <CheckCircle2 size={13} /> {hl}
                    </span>
                  ))}
                </div>
              </div>
              {aboutImg && (
                <div className="lg:col-span-5">
                  <img
                    src={aboutImg}
                    alt={company.aboutTitle || company.companyName}
                    className="h-56 w-full rounded-2xl object-cover border border-[#E6E0D5]"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* SERVICES WITH CLOUD IMAGES (Shown on Home + Services tab) */}
        {(activeTab === 'home' || activeTab === 'services') && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#09090B] m-0">
                  Services &amp; Offerings ({services.length})
                </h2>
                <p className="text-xs text-zinc-600 m-0">
                  Select any service below to book or submit a direct inquiry.
                </p>
              </div>
              {showRegistration && (
                <button
                  type="button"
                  onClick={() => setActiveTab('registration')}
                  className="rounded-xl border border-[#09090B] bg-white px-4 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-[#F3EFE7]"
                >
                  Open {regTabLabel} →
                </button>
              )}
            </div>

            {services.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
                Services catalog is available on direct inquiry via WhatsApp or Contact tab.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="rounded-2xl border border-[#E6E0D5] bg-white overflow-hidden flex flex-col justify-between shadow-2xs"
                  >
                    <div>
                      {srv.image && (
                        <img
                          src={srv.image}
                          alt={srv.name}
                          className="h-44 w-full object-cover border-b border-zinc-100"
                        />
                      )}
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                            <CheckCircle2 size={15} /> {srv.name}
                          </h3>
                          {srv.price && (
                            <span className="mono-num shrink-0 rounded-full bg-[#09090B] px-2.5 py-0.5 text-xs font-bold text-white">
                              ₹{srv.price}
                            </span>
                          )}
                        </div>
                        {srv.description && (
                          <p className="mt-2 text-xs leading-relaxed text-zinc-600 m-0">{srv.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <button
                        type="button"
                        onClick={() =>
                          setTarget({
                            serviceType: company.category?.toLowerCase() || 'other',
                            title: `${srv.name} — ${company.companyName}`,
                            subtitle: company.category,
                            priceLabel: srv.price ? `₹${srv.price}` : 'Custom Quote',
                            details: srv.description || `Service inquiry for ${company.companyName}`,
                          })
                        }
                        className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                      >
                        Apply / Request Quote
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DEDICATED REGISTRATION TAB FORM (Shown on Home + Registration tab) */}
        {showRegistration && (activeTab === 'home' || activeTab === 'registration') && (
          <div className="rounded-2xl border border-[#09090B]/20 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 pb-4 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] px-3 py-0.5 text-[10.5px] font-bold text-white uppercase tracking-wider">
                  <ClipboardList size={11} /> {regTabLabel}
                </span>
                <h2 className="font-display mt-2 text-2xl font-bold text-[#09090B] m-0">
                  {company.registrationTitle || `${company.companyName} — ${regTabLabel}`}
                </h2>
                <p className="mt-1 text-xs text-zinc-600 m-0">
                  {company.registrationDescription || 'Submit your registration application below; our desk verifies and confirms quickly.'}
                </p>
              </div>
            </div>

            {regReceipt ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  <CheckCircle2 size={18} /> Registration Submitted Successfully!
                </div>
                <p className="mt-1 text-xs m-0">
                  Reference Number: <strong className="mono-num">{regReceipt.inquiryNumber || regReceipt.id}</strong> — Our {company.companyName} desk will contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setRegReceipt(null)}
                  className="mt-3 rounded-xl bg-[#09090B] border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Submit Another Registration
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegistrationSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  required
                  placeholder="Applicant Full Name *"
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                />
                <input
                  required
                  placeholder="Mobile / WhatsApp Number *"
                  value={regForm.phone}
                  onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                />
                <input
                  type="email"
                  placeholder="Email (Optional)"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                />
                <input
                  placeholder="Connection / Meter / Ref No. (Optional)"
                  value={regForm.referenceNo}
                  onChange={(e) => setRegForm({ ...regForm, referenceNo: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                />
                {services.length > 0 ? (
                  <select
                    value={regForm.serviceName}
                    onChange={(e) => setRegForm({ ...regForm, serviceName: e.target.value })}
                    className="rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} {s.price ? `(₹${s.price})` : ''}
                      </option>
                    ))}
                    <option value={regTabLabel}>{regTabLabel}</option>
                  </select>
                ) : (
                  <input
                    placeholder="Service / Registration Type"
                    value={regForm.serviceName}
                    onChange={(e) => setRegForm({ ...regForm, serviceName: e.target.value })}
                    className="rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                  />
                )}
                <input
                  placeholder="Full Address / Village / Pincode"
                  value={regForm.address}
                  onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                />
                <input
                  placeholder="Additional Details / Load / Requirement Notes"
                  value={regForm.notes}
                  onChange={(e) => setRegForm({ ...regForm, notes: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#09090B] border-0 px-5 py-2.5 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                >
                  <Send size={13} /> {regSubmitting ? 'Submitting...' : `Submit ${regTabLabel}`}
                </button>
                {regError && <p className="sm:col-span-full text-xs font-bold text-rose-600 m-0">{regError}</p>}
              </form>
            )}
          </div>
        )}

        {/* GALLERY PHOTOS (Shown on Home tab) */}
        {activeTab === 'home' && photos.length > 0 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-[#09090B] mb-4">
              Photo Gallery ({photos.length})
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map((url, idx) => (
                <div key={`${url}-${idx}`} className="overflow-hidden rounded-2xl border border-[#E6E0D5] bg-white">
                  <img src={url} alt={`${company.companyName} photo ${idx + 1}`} className="h-44 w-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT & LOCATION DIRECTORY (Shown on Home + Contact tab) */}
        {(activeTab === 'home' || activeTab === 'contact') && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[#E6E0D5] bg-white p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#09090B] m-0 mb-4">
                <MapPin size={18} /> Official Contact &amp; Location Directory
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5">
                  <span className="block text-[10.5px] font-bold uppercase text-zinc-500">Full Address</span>
                  <p className="mt-1 font-bold text-[#09090B] m-0">{company.address || 'Available on Request'}</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5">
                  <span className="block text-[10.5px] font-bold uppercase text-zinc-500">Road &amp; Village</span>
                  <p className="mt-1 font-bold text-[#09090B] m-0">{company.roadAndVillage || '-'}</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5">
                  <span className="block text-[10.5px] font-bold uppercase text-zinc-500">Permanent Location</span>
                  <p className="mt-1 font-bold text-[#09090B] m-0 flex items-center gap-1"><Navigation size={12} /> {company.permanentLocation || '-'}</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5">
                  <span className="block text-[10.5px] font-bold uppercase text-zinc-500">State &amp; Pincode</span>
                  <p className="mt-1 font-bold text-[#09090B] m-0">{company.state} — <span className="mono-num">{company.pincode}</span></p>
                </div>
                {company.landmark && (
                  <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5">
                    <span className="block text-[10.5px] font-bold uppercase text-zinc-500">Nearby / Landmark</span>
                    <p className="mt-1 font-bold text-[#09090B] m-0">{company.landmark}</p>
                  </div>
                )}
                <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5">
                  <span className="block text-[10.5px] font-bold uppercase text-zinc-500">WhatsApp &amp; Phone</span>
                  <p className="mt-1 font-bold text-[#09090B] m-0 flex items-center gap-1.5">
                    <Phone size={12} /> {company.whatsappNumber || company.contactPhone || 'On Request'}
                  </p>
                </div>
                {company.contactEmail && (
                  <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5">
                    <span className="block text-[10.5px] font-bold uppercase text-zinc-500">Official Email</span>
                    <p className="mt-1 font-bold text-[#09090B] m-0 flex items-center gap-1.5">
                      <Mail size={12} /> {company.contactEmail}
                    </p>
                  </div>
                )}
                <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5">
                  <span className="block text-[10.5px] font-bold uppercase text-zinc-500">Office Hours</span>
                  <p className="mt-1 font-bold text-[#09090B] m-0 flex items-center gap-1.5">
                    <Clock size={12} /> {company.officeHours || '09:00 AM - 08:00 PM'}
                  </p>
                </div>
              </div>
              {company.mapEmbedUrl && (
                <a
                  href={company.mapEmbedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#09090B] bg-[#F8F5F0] px-4 py-2 text-xs font-bold text-[#09090B] no-underline"
                >
                  Open Google Maps Location <ExternalLink size={12} />
                </a>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#E6E0D5] bg-white p-5 sm:p-6">
              <h3 className="text-base font-extrabold text-[#09090B] m-0 mb-1">
                Direct Contact Desk
              </h3>
              <p className="text-xs text-zinc-500 m-0 mb-4">
                Send a message directly to {company.companyName}.
              </p>
              {contactSent ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-900">
                  Message delivered to {company.companyName}!
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <input
                    required
                    placeholder="Your Name *"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                  />
                  <input
                    required
                    placeholder="Phone Number *"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="How can we help you?"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </section>

      <ServiceRequestModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}
