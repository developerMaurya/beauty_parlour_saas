'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Globe,
  Upload,
  ExternalLink,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Image as ImageIcon,
  FileText,
  Phone,
  ClipboardList,
  Home,
  X,
} from 'lucide-react';
import { adminService } from '@/services/apiServices';
import type { OtherCompanyRecord, OtherCompanyServiceItem } from '@/types';

interface Props {
  companies: OtherCompanyRecord[];
  initialCompanyId?: string;
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

type BuilderSection = 'home' | 'about' | 'services' | 'registration' | 'contact';

function buildEmptyWebsiteForm() {
  return {
    id: '',
    slug: '',
    companyName: '',
    category: 'Electric & Utility Services',
    websiteTitle: '',
    heroTagline: 'Authorized Registration & Service Desk',
    heroHeading: '',
    heroSubheading: '',
    heroImage: '',
    description: '',
    aboutTitle: '',
    aboutDescription: '',
    aboutImage: '',
    aboutHighlightsText: 'Verified Partner, Fast Turnaround, Dedicated Support',
    registrationEnabled: true,
    registrationTabLabel: 'Registration',
    registrationTitle: 'Online Service & Connection Registration',
    registrationDescription: 'Submit applicant details and contact info for quick activation.',
    contactPhone: '',
    whatsappNumber: '',
    contactEmail: '',
    officeHours: '09:00 AM - 08:00 PM',
    address: '',
    roadAndVillage: '',
    permanentLocation: '',
    landmark: '',
    state: 'Uttar Pradesh',
    pincode: '',
    mapEmbedUrl: '',
    redirectUrl: '',
    photos: [] as string[],
    servicesOffered: [] as OtherCompanyServiceItem[],
    showInDefaultServices: true,
    isActive: true,
  };
}

function mapCompanyToForm(c: OtherCompanyRecord) {
  return {
    id: c.id,
    slug: c.slug || '',
    companyName: c.companyName || '',
    category: c.category || 'General Service',
    websiteTitle: c.websiteTitle || c.companyName || '',
    heroTagline: c.heroTagline || c.category || 'Verified Partner',
    heroHeading: c.heroHeading || c.companyName || '',
    heroSubheading: c.heroSubheading || c.description || '',
    heroImage: c.heroImage || c.photos?.[0] || '',
    description: c.description || '',
    aboutTitle: c.aboutTitle || `About ${c.companyName}`,
    aboutDescription: c.aboutDescription || c.description || '',
    aboutImage: c.aboutImage || c.photos?.[1] || c.photos?.[0] || '',
    aboutHighlightsText: Array.isArray(c.aboutHighlights) && c.aboutHighlights.length > 0
      ? c.aboutHighlights.join(', ')
      : 'Verified Partner, Transparent Pricing, Direct WhatsApp Desk',
    registrationEnabled: c.registrationEnabled !== false,
    registrationTabLabel: c.registrationTabLabel || 'Registration',
    registrationTitle: c.registrationTitle || `${c.companyName} Registration`,
    registrationDescription:
      c.registrationDescription || 'Fill out your details below to register or apply online.',
    contactPhone: c.contactPhone || c.whatsappNumber || '',
    whatsappNumber: c.whatsappNumber || '',
    contactEmail: c.contactEmail || '',
    officeHours: c.officeHours || '09:00 AM - 08:00 PM',
    address: c.address || '',
    roadAndVillage: c.roadAndVillage || '',
    permanentLocation: c.permanentLocation || '',
    landmark: c.landmark || '',
    state: c.state || 'Uttar Pradesh',
    pincode: c.pincode || '',
    mapEmbedUrl: c.mapEmbedUrl || '',
    redirectUrl: c.redirectUrl || '',
    photos: Array.isArray(c.photos) ? c.photos : [],
    servicesOffered: Array.isArray(c.servicesOffered) ? c.servicesOffered : [],
    showInDefaultServices: c.showInDefaultServices !== false,
    isActive: c.isActive !== false,
  };
}

export function AdminMakeWebsitePanel({ companies, initialCompanyId, onRefresh, setMsg }: Props) {
  const [selectedId, setSelectedId] = useState<string>(initialCompanyId || companies[0]?.id || 'new');
  const [form, setForm] = useState(() =>
    initialCompanyId
      ? (() => {
          const found = companies.find((c) => c.id === initialCompanyId);
          return found ? mapCompanyToForm(found) : buildEmptyWebsiteForm();
        })()
      : companies[0]
        ? mapCompanyToForm(companies[0])
        : buildEmptyWebsiteForm(),
  );
  const [section, setSection] = useState<BuilderSection>('home');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [svcDraft, setSvcDraft] = useState({ name: '', price: '', description: '', image: '' });

  useEffect(() => {
    if (initialCompanyId) {
      const found = companies.find((c) => c.id === initialCompanyId);
      if (found) {
        setSelectedId(found.id);
        setForm(mapCompanyToForm(found));
      }
    }
  }, [initialCompanyId, companies]);

  function handleSelectCompany(val: string) {
    setSelectedId(val);
    if (val === 'new') {
      setForm(buildEmptyWebsiteForm());
      return;
    }
    const found = companies.find((c) => c.id === val);
    if (found) setForm(mapCompanyToForm(found));
  }

  function applyElectricTemplate() {
    setSelectedId('new');
    setForm({
      ...buildEmptyWebsiteForm(),
      companyName: 'Kashi Electric & Power Solutions',
      slug: 'kashi-electric-service',
      category: 'Electric & Utility Services',
      websiteTitle: 'Kashi Electric Service Portal',
      heroTagline: 'Authorized Electric Registration & Industrial Wiring',
      heroHeading: 'New Electric Connection, Meter Registration & Wiring Experts',
      heroSubheading:
        'Fast domestic & commercial electric load registration, solar panel setup, smart meter maintenance, and 24x7 fault support.',
      description:
        'Complete electric registration center, 3-phase industrial wiring, load enhancement, and certified electrical repair across Varanasi.',
      aboutTitle: 'About Kashi Electric & Power Solutions',
      aboutDescription:
        'With certified electrical engineers and transparent processing, we handle new connection registrations, meter upgrades, earthing, and panel installations.',
      aboutHighlightsText:
        'New Electric Connection Registration, Load Enhancement Support, Certified Engineers, 24x7 Emergency Fault Desk',
      registrationEnabled: true,
      registrationTabLabel: 'Electric Registration',
      registrationTitle: 'New Electric Connection & Service Registration Form',
      registrationDescription:
        'Register online for new meter connection, load upgrade, commercial wiring inspection, or solar net-metering.',
      whatsappNumber: '+91 76519 72973',
      contactPhone: '+91 76519 72973',
      contactEmail: 'info@kashiservice.in',
      address: 'Nai Bazzar, Sarnath, Varanasi',
      roadAndVillage: 'Nai Bazzar, Sarnath',
      permanentLocation: 'Nai Bazzar, Sarnath, Varanasi, UP',
      pincode: '221007',
      state: 'Uttar Pradesh',
      servicesOffered: [
        {
          id: `svc-${Date.now()}-1`,
          name: 'New Electric Meter Registration',
          price: '1499',
          description: 'End-to-end domestic & shop electric registration documentation and setup.',
          image: '',
        },
        {
          id: `svc-${Date.now()}-2`,
          name: '3-Phase Industrial Wiring & Load Setup',
          price: '4999',
          description: 'Heavy duty panel board, MCB distribution, and certified safety earthing.',
          image: '',
        },
      ],
    });
    setMsg('Electric Company template loaded — upload your cloud images & click Save & Publish!');
  }

  async function uploadSingleToCloud(
    file: File,
    onDone: (url: string) => void,
    fieldKey: string,
  ) {
    setUploadingField(fieldKey);
    try {
      const res = await adminService.uploadMediaFile(file, 'kashi-company-websites');
      const url = res?.url || res?.data?.url;
      if (url) {
        onDone(url);
        setMsg('Image uploaded to cloud!');
      }
    } catch (err: any) {
      setMsg(err?.message || 'Cloud image upload failed');
    } finally {
      setUploadingField(null);
    }
  }

  async function handleMultiGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingField('gallery');
    try {
      const res = await adminService.uploadMultipleMediaFiles(files);
      const list: any[] = Array.isArray(res?.data) ? res.data : [];
      const urls = list.map((x) => x?.url).filter(Boolean);
      if (urls.length > 0) {
        setForm((p) => ({ ...p, photos: [...p.photos, ...urls] }));
        setMsg(`${urls.length} gallery image(s) uploaded to cloud!`);
      }
    } catch (err: any) {
      setMsg(err?.message || 'Gallery upload failed');
    } finally {
      setUploadingField(null);
    }
  }

  function addServiceToWebsite() {
    if (!svcDraft.name.trim()) return;
    const item: OtherCompanyServiceItem = {
      id: `svc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: svcDraft.name.trim(),
      price: svcDraft.price.trim(),
      description: svcDraft.description.trim(),
      image: svcDraft.image.trim(),
    };
    setForm((p) => ({ ...p, servicesOffered: [...p.servicesOffered, item] }));
    setSvcDraft({ name: '', price: '', description: '', image: '' });
  }

  async function handleSaveWebsite(e: React.FormEvent) {
    e.preventDefault();
    if (!form.companyName.trim()) {
      setMsg('Company Name is required to build a website.');
      return;
    }
    setSaving(true);
    try {
      const cleanSlug = (form.slug || form.companyName)
        .replace(/^\/?company\//i, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const payload = {
        companyName: form.companyName.trim(),
        slug: cleanSlug,
        category: form.category.trim(),
        websiteTitle: form.websiteTitle.trim() || form.companyName.trim(),
        heroTagline: form.heroTagline.trim(),
        heroHeading: form.heroHeading.trim() || form.companyName.trim(),
        heroSubheading: form.heroSubheading.trim() || form.description.trim(),
        heroImage: form.heroImage.trim(),
        description: form.description.trim() || form.heroSubheading.trim(),
        aboutTitle: form.aboutTitle.trim() || `About ${form.companyName.trim()}`,
        aboutDescription: form.aboutDescription.trim() || form.description.trim(),
        aboutImage: form.aboutImage.trim(),
        aboutHighlights: form.aboutHighlightsText
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean),
        registrationEnabled: form.registrationEnabled,
        registrationTabLabel: form.registrationTabLabel.trim() || 'Registration',
        registrationTitle: form.registrationTitle.trim(),
        registrationDescription: form.registrationDescription.trim(),
        contactPhone: form.contactPhone.trim() || form.whatsappNumber.trim(),
        whatsappNumber: form.whatsappNumber.trim() || form.contactPhone.trim(),
        contactEmail: form.contactEmail.trim(),
        officeHours: form.officeHours.trim(),
        address: form.address.trim(),
        roadAndVillage: form.roadAndVillage.trim(),
        permanentLocation: form.permanentLocation.trim(),
        landmark: form.landmark.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        mapEmbedUrl: form.mapEmbedUrl.trim(),
        redirectUrl: form.redirectUrl.trim(),
        photos: form.photos,
        servicesOffered: form.servicesOffered,
        showInDefaultServices: form.showInDefaultServices,
        isActive: form.isActive,
      };

      let saved: any;
      if (form.id) {
        const res = await adminService.updateOtherCompany(form.id, payload);
        saved = res?.data;
        setMsg(`Website updated live for "${form.companyName}"!`);
      } else {
        const res = await adminService.createOtherCompany(payload);
        saved = res?.data;
        if (saved?.id) {
          setSelectedId(saved.id);
          setForm(mapCompanyToForm(saved));
        }
        setMsg(`New website published at /company/${saved?.slug || cleanSlug}!`);
      }
      onRefresh();
    } catch (err: any) {
      setMsg(err?.message || 'Failed to publish company website');
    } finally {
      setSaving(false);
    }
  }

  const computedSlug =
    (form.slug || form.companyName || 'my-company')
      .replace(/^\/?company\//i, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'my-company';

  return (
    <div className="space-y-5">
      {/* Top Selector & Quick Templates */}
      <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] px-3 py-0.5 text-[10.5px] font-bold text-white uppercase tracking-wider">
              <Globe size={11} /> Make Website • Dynamic Company Builder
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold text-[#09090B] m-0">
              {form.id ? `Website Builder: ${form.companyName}` : 'Build New Company Website'}
            </h2>
            <p className="text-xs text-zinc-500 m-0">
              Configure Home, About, Services (with Cloud Images), Custom Registration Tab (e.g. Electric Registration), Contact &amp; Endpoint URL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedId}
              onChange={(e) => handleSelectCompany(e.target.value)}
              className="rounded-xl border border-zinc-300 bg-[#F8F5F0] px-3 py-2 text-xs font-bold text-[#09090B]"
            >
              <option value="new">+ Create Brand New Company Website</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  Edit Website: {c.companyName} (/company/{c.slug})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={applyElectricTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#09090B] bg-[#F8F5F0] px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-[#F3EFE7]"
            >
              <Sparkles size={13} /> Sample Electric Co. + Registration
            </button>

            {form.id && (
              <Link
                href={`/company/${computedSlug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white no-underline hover:bg-zinc-800"
              >
                Open Live Website <ExternalLink size={12} />
              </Link>
            )}
          </div>
        </div>

        {/* Live Endpoint Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-[#F8F5F0] px-3.5 py-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              <strong>Website Route:</strong>{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-bold text-[#09090B]">/company/{computedSlug}</code>
            </span>
            <span>
              <strong>API Endpoint:</strong>{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-bold text-[#09090B]">
                /api/v1/public/other-companies/{computedSlug}
              </code>
            </span>
            <span>
              <strong>Registration POST Endpoint:</strong>{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-bold text-[#09090B]">
                /api/v1/public/other-companies/{computedSlug}/register
              </code>
            </span>
          </div>
        </div>

        {/* Website Builder Section Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: 'home' as BuilderSection, label: '1. Home & Endpoint', icon: Home },
            { id: 'about' as BuilderSection, label: '2. About Page', icon: FileText },
            { id: 'services' as BuilderSection, label: `3. Services + Cloud Images (${form.servicesOffered.length})`, icon: ImageIcon },
            { id: 'registration' as BuilderSection, label: '4. Registration Tab', icon: ClipboardList },
            { id: 'contact' as BuilderSection, label: '5. Contact & Gallery', icon: Phone },
          ].map((t) => {
            const Icon = t.icon;
            const active = section === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSection(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border cursor-pointer transition ${
                  active
                    ? 'border-[#09090B] bg-[#09090B] text-white'
                    : 'border-zinc-200 bg-[#F8F5F0] text-[#09090B] hover:border-zinc-400'
                }`}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSaveWebsite} className="mt-5 space-y-4">
          {/* TAB 1: HOME & ENDPOINT */}
          {section === 'home' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Company Name *</label>
                  <input
                    required
                    placeholder="e.g. Kashi Electric Service"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Category *</label>
                  <input
                    required
                    placeholder="Electric & Utility Services"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Website Brand Title</label>
                  <input
                    placeholder="Shown in top navbar of website"
                    value={form.websiteTitle}
                    onChange={(e) => setForm({ ...form, websiteTitle: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Custom Endpoint Slug</label>
                  <input
                    placeholder="kashi-electric-service"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Hero Badge / Tagline</label>
                  <input
                    placeholder="Authorized Registration & Service Desk"
                    value={form.heroTagline}
                    onChange={(e) => setForm({ ...form, heroTagline: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">External Redirect URL (Optional)</label>
                  <input
                    placeholder="https://external-portal.com (optional)"
                    value={form.redirectUrl}
                    onChange={(e) => setForm({ ...form, redirectUrl: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Home Hero Main Heading</label>
                <input
                  placeholder="Headline shown prominently on the company website homepage"
                  value={form.heroHeading}
                  onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Home Description / Hero Subheading *</label>
                <textarea
                  rows={2}
                  placeholder="Shown on Homepage service card & company website hero..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value, heroSubheading: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>

              {/* Hero Cover Image Cloud Upload */}
              <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {form.heroImage ? (
                    <img src={form.heroImage} alt="Hero Cover" className="h-14 w-24 rounded-lg object-cover border border-zinc-300" />
                  ) : (
                    <div className="flex h-14 w-24 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white text-[10px] text-zinc-500">
                      No Hero Banner
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-extrabold text-[#09090B]">Home Page Hero Banner (Cloud Upload)</div>
                    <input
                      placeholder="Paste URL or upload image to cloud"
                      value={form.heroImage}
                      onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
                      className="mt-1 w-64 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px]"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-2 text-xs font-bold text-white cursor-pointer">
                  <Upload size={13} /> {uploadingField === 'heroImage' ? 'Uploading...' : 'Upload Hero Banner'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadSingleToCloud(f, (url) => setForm((p) => ({ ...p, heroImage: url })), 'heroImage');
                    }}
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: ABOUT PAGE */}
          {section === 'about' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#09090B]">About Page Title</label>
                <input
                  placeholder="About Our Company"
                  value={form.aboutTitle}
                  onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#09090B]">About Page Story &amp; Details</label>
                <textarea
                  rows={4}
                  placeholder="Write complete About information, team expertise, certifications, and service assurance..."
                  value={form.aboutDescription}
                  onChange={(e) => setForm({ ...form, aboutDescription: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Key Highlights (comma separated)</label>
                <input
                  placeholder="Verified Team, Fast Registration, 24x7 Support"
                  value={form.aboutHighlightsText}
                  onChange={(e) => setForm({ ...form, aboutHighlightsText: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {form.aboutImage ? (
                    <img src={form.aboutImage} alt="About" className="h-14 w-20 rounded-lg object-cover border border-zinc-300" />
                  ) : (
                    <div className="flex h-14 w-20 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white text-[10px] text-zinc-500">
                      About Img
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-extrabold text-[#09090B]">About Section Image (Cloud Upload)</div>
                    <input
                      placeholder="Paste URL or upload image"
                      value={form.aboutImage}
                      onChange={(e) => setForm({ ...form, aboutImage: e.target.value })}
                      className="mt-1 w-64 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px]"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-2 text-xs font-bold text-white cursor-pointer">
                  <Upload size={13} /> {uploadingField === 'aboutImage' ? 'Uploading...' : 'Upload About Image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadSingleToCloud(f, (url) => setForm((p) => ({ ...p, aboutImage: url })), 'aboutImage');
                    }}
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: SERVICES WITH CLOUD IMAGE + DESCRIPTION */}
          {section === 'services' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-4 space-y-3">
                <div className="text-xs font-extrabold text-[#09090B]">
                  Add Service with Cloud Image &amp; Description
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    placeholder="Service Name * (e.g. Electric Meter Registration)"
                    value={svcDraft.name}
                    onChange={(e) => setSvcDraft({ ...svcDraft, name: e.target.value })}
                    className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    placeholder="Price / Fee (₹)"
                    value={svcDraft.price}
                    onChange={(e) => setSvcDraft({ ...svcDraft, price: e.target.value })}
                    className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <label className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#09090B] bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer">
                      <Upload size={13} /> {uploadingField === 'svcDraft' ? 'Uploading...' : svcDraft.image ? 'Change Image' : 'Upload Service Img'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadSingleToCloud(f, (url) => setSvcDraft((p) => ({ ...p, image: url })), 'svcDraft');
                        }}
                      />
                    </label>
                    {svcDraft.image && (
                      <img src={svcDraft.image} alt="Preview" className="h-9 w-9 rounded-lg object-cover border border-zinc-300" />
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    placeholder="Service description shown on website card..."
                    value={svcDraft.description}
                    onChange={(e) => setSvcDraft({ ...svcDraft, description: e.target.value })}
                    className="flex-1 min-w-[220px] rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addServiceToWebsite}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Plus size={14} /> Add Service to Website
                  </button>
                </div>
              </div>

              {form.servicesOffered.length === 0 ? (
                <p className="text-xs text-zinc-500 m-0">No services added yet. Add services with cloud images above.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {form.servicesOffered.map((sv) => (
                    <div key={sv.id} className="rounded-xl border border-zinc-200 bg-white p-3 flex flex-col justify-between gap-2">
                      <div>
                        {sv.image && (
                          <img src={sv.image} alt={sv.name} className="mb-2 h-28 w-full rounded-lg object-cover border border-zinc-100" />
                        )}
                        <div className="flex items-start justify-between gap-2">
                          <strong className="text-xs text-[#09090B]">{sv.name}</strong>
                          {sv.price && <span className="mono-num rounded bg-[#09090B] px-2 py-0.5 text-[10px] font-bold text-white">₹{sv.price}</span>}
                        </div>
                        {sv.description && <p className="mt-1 text-[11px] text-zinc-600 m-0">{sv.description}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            servicesOffered: p.servicesOffered.filter((x) => x.id !== sv.id),
                          }))
                        }
                        className="inline-flex items-center gap-1 self-end border-0 bg-transparent text-[11px] font-bold text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CUSTOM REGISTRATION TAB */}
          {section === 'registration' && (
            <div className="space-y-4">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#09090B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.registrationEnabled}
                  onChange={(e) => setForm({ ...form, registrationEnabled: e.target.checked })}
                  className="accent-[#09090B]"
                />
                Enable Registration Tab &amp; Online Application Form on this Company Website
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">
                    Registration Tab Name (e.g. Electric Registration)
                  </label>
                  <input
                    placeholder="Electric Registration"
                    value={form.registrationTabLabel}
                    onChange={(e) => setForm({ ...form, registrationTabLabel: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Registration Form Heading</label>
                  <input
                    placeholder="Apply for Electric Connection / Registration"
                    value={form.registrationTitle}
                    onChange={(e) => setForm({ ...form, registrationTitle: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Registration Description / Instructions</label>
                <textarea
                  rows={3}
                  placeholder="Describe documents required or what happens after registration submission..."
                  value={form.registrationDescription}
                  onChange={(e) => setForm({ ...form, registrationDescription: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {/* TAB 5: CONTACT & CLOUD PHOTO GALLERY */}
          {section === 'contact' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">WhatsApp Number</label>
                  <input
                    placeholder="+91 98XXXXXXXX"
                    value={form.whatsappNumber}
                    onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Contact Phone</label>
                  <input
                    placeholder="+91 98XXXXXXXX"
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Contact Email</label>
                  <input
                    type="email"
                    placeholder="support@company.com"
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Office Hours</label>
                  <input
                    placeholder="09:00 AM - 08:00 PM"
                    value={form.officeHours}
                    onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Address</label>
                  <input
                    placeholder="Building / Plot / Shop No."
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Road &amp; Village</label>
                  <input
                    placeholder="Road / Village"
                    value={form.roadAndVillage}
                    onChange={(e) => setForm({ ...form, roadAndVillage: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Permanent Location</label>
                  <input
                    placeholder="City / District"
                    value={form.permanentLocation}
                    onChange={(e) => setForm({ ...form, permanentLocation: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Nearby Landmark (Optional)</label>
                  <input
                    placeholder="Landmark"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">State</label>
                  <input
                    placeholder="Uttar Pradesh"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Pincode</label>
                  <input
                    placeholder="221005"
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Google Map Link (Optional)</label>
                  <input
                    placeholder="https://maps.google.com/?q=..."
                    value={form.mapEmbedUrl}
                    onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Gallery Upload */}
              <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#09090B]">
                    Website Multi-Photo Gallery (Cloud Upload — {form.photos.length} photos)
                  </span>
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                    <Upload size={12} /> {uploadingField === 'gallery' ? 'Uploading...' : 'Upload Multiple Photos'}
                    <input type="file" accept="image/*" multiple onChange={handleMultiGalleryUpload} className="hidden" />
                  </label>
                </div>
                {form.photos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {form.photos.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative h-16 overflow-hidden rounded-lg border border-zinc-300 bg-white">
                        <img src={url} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, photos: p.photos.filter((_, i) => i !== idx) }))
                          }
                          className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/80 text-white border-0 cursor-pointer"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Save & Publish Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-4">
            <div className="flex flex-wrap gap-5 text-xs font-bold text-[#09090B]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showInDefaultServices}
                  onChange={(e) => setForm({ ...form, showInDefaultServices: e.target.checked })}
                  className="accent-[#09090B]"
                />
                Show on Homepage Default Services Card Grid
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#09090B]"
                />
                Active / Live Public Website
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-6 py-2.5 text-xs font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
            >
              <CheckCircle2 size={14} /> {saving ? 'Publishing...' : form.id ? 'Save & Update Live Website' : 'Create & Publish Company Website'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
