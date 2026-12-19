'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Building,
  Plus,
  Trash2,
  Edit3,
  Upload,
  ExternalLink,
  MapPin,
  MessageCircle,
  CheckCircle2,
  X,
  Globe,
} from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import type { OtherCompanyRecord, OtherCompanyServiceItem } from '@/types';

interface Props {
  companies: OtherCompanyRecord[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
  onMakeWebsite?: (companyId: string) => void;
}

const EMPTY_FORM = {
  id: '',
  companyName: '',
  category: 'Hardware & Building Materials',
  description: '',
  address: '',
  pincode: '',
  state: 'Uttar Pradesh',
  permanentLocation: '',
  roadAndVillage: '',
  landmark: '',
  redirectUrl: '',
  whatsappNumber: '',
  contactPhone: '',
  photos: [] as string[],
  servicesOffered: [] as OtherCompanyServiceItem[],
  showInDefaultServices: true,
  isActive: true,
};

export function AdminOtherCompaniesPanel({ companies, onRefresh, setMsg, onMakeWebsite }: Props) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [svcDraft, setSvcDraft] = useState({ name: '', price: '', description: '', image: '' });

  const isEditing = Boolean(form.id);

  async function handleMultiPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingPhotos(true);
    try {
      const res = await adminService.uploadMultipleMediaFiles(files);
      const uploadedList: any[] = Array.isArray(res?.data) ? res.data : [];
      const urls = uploadedList.map((u) => u?.url).filter(Boolean);
      if (urls.length > 0) {
        setForm((prev) => ({ ...prev, photos: [...prev.photos, ...urls] }));
        setMsg(`${urls.length} photo(s) uploaded to cloud!`);
      }
    } catch (err: any) {
      setMsg(err?.message || 'Cloud multi-photo upload failed');
    } finally {
      setUploadingPhotos(false);
    }
  }

  function addServiceDraft() {
    if (!svcDraft.name.trim()) return;
    const item: OtherCompanyServiceItem = {
      id: `svc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: svcDraft.name.trim(),
      price: svcDraft.price.trim(),
      description: svcDraft.description.trim(),
      image: svcDraft.image.trim(),
    };
    setForm((prev) => ({ ...prev, servicesOffered: [...prev.servicesOffered, item] }));
    setSvcDraft({ name: '', price: '', description: '', image: '' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        companyName: form.companyName,
        category: form.category,
        description: form.description,
        address: form.address,
        pincode: form.pincode,
        state: form.state,
        permanentLocation: form.permanentLocation,
        roadAndVillage: form.roadAndVillage,
        landmark: form.landmark,
        redirectUrl: form.redirectUrl,
        whatsappNumber: form.whatsappNumber,
        contactPhone: form.contactPhone || form.whatsappNumber,
        photos: form.photos,
        servicesOffered: form.servicesOffered,
        showInDefaultServices: form.showInDefaultServices,
        isActive: form.isActive,
      };
      if (isEditing) {
        await adminService.updateOtherCompany(form.id, payload);
        setMsg(`Updated "${form.companyName}" & refreshed homepage services!`);
      } else {
        await adminService.createOtherCompany(payload);
        setMsg(`Created "${form.companyName}" & published live!`);
      }
      setForm(EMPTY_FORM);
      onRefresh();
    } finally {
      setSaving(false);
    }
  }

  function startEdit(c: OtherCompanyRecord) {
    setForm({
      id: c.id,
      companyName: c.companyName || '',
      category: c.category || 'General Service',
      description: c.description || '',
      address: c.address || '',
      pincode: c.pincode || '',
      state: c.state || 'Uttar Pradesh',
      permanentLocation: c.permanentLocation || '',
      roadAndVillage: c.roadAndVillage || '',
      landmark: c.landmark || '',
      redirectUrl: c.redirectUrl || '',
      whatsappNumber: c.whatsappNumber || '',
      contactPhone: c.contactPhone || '',
      photos: Array.isArray(c.photos) ? c.photos : [],
      servicesOffered: Array.isArray(c.servicesOffered) ? c.servicesOffered : [],
      showInDefaultServices: c.showInDefaultServices !== false,
      isActive: c.isActive !== false,
    });
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] px-3 py-0.5 text-[10.5px] font-bold text-white uppercase tracking-wider">
              Other Companies • Dynamic Partner Services
            </span>
            <h2 className="mt-1 text-base font-extrabold text-[#09090B] m-0">
              {isEditing ? `Editing Company: ${form.companyName}` : 'Add Other Company & Dynamic Service Listing'}
            </h2>
            <p className="text-xs text-zinc-500 m-0">
              Companies added here appear dynamically on Homepage (&quot;Our Services&quot; default grid or &quot;Other Companies&quot; tab) with their own dedicated showcase page.
            </p>
          </div>
          {isEditing && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_FORM)}
              className="rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-[#09090B] cursor-pointer"
            >
              + Create New Instead
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic Identity + Category + WhatsApp */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Company Name *</label>
              <input
                required
                placeholder="e.g. Kashi Hardware & Marbles"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Category *</label>
              <input
                required
                list="company-cat-presets"
                placeholder="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
              <datalist id="company-cat-presets">
                <option value="Catering & Tent" />
                <option value="Hardware & Building Materials" />
                <option value="Fashion & Tailoring Boutique" />
                <option value="Healthcare & Diagnostics" />
                <option value="Coaching & Academy" />
                <option value="Tours & Travels" />
                <option value="Printing & Signage" />
              </datalist>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">WhatsApp Number *</label>
              <input
                required
                placeholder="+91 98XXXXXXXX"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Redirect URL (Optional)</label>
              <input
                placeholder="https://example.com or leave blank"
                value={form.redirectUrl}
                onChange={(e) => setForm({ ...form, redirectUrl: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Description *</label>
            <textarea
              required
              rows={2}
              placeholder="Write full company introduction, specialty, and service highlights..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
            />
          </div>

          {/* Location Fields: Address, Pincode, State, Permanent Location, Road & Village, Nearby Landmark (Optional) */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Full Address *</label>
              <input
                required
                placeholder="Shop / Building / Plot No."
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Road &amp; Village *</label>
              <input
                required
                placeholder="e.g. Nai Bazzar, Sarnath, Varanasi"
                value={form.roadAndVillage}
                onChange={(e) => setForm({ ...form, roadAndVillage: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Permanent Location *</label>
              <input
                required
                placeholder="e.g. Varanasi District, UP"
                value={form.permanentLocation}
                onChange={(e) => setForm({ ...form, permanentLocation: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Nearby / Landmark (Optional)</label>
              <input
                placeholder="Near Ring Road Crossing / Temple"
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Pincode *</label>
              <input
                required
                placeholder="221005"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">State *</label>
              <input
                required
                placeholder="Uttar Pradesh"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Multi-Photo Cloud Upload & Services Offered Builder */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Multiple Photos to Cloud */}
            <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#09090B]">
                  Upload Multiple Service Photos to Cloud ({form.photos.length})
                </span>
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                  <Upload size={12} /> {uploadingPhotos ? 'Uploading...' : 'Select Multiple Photos'}
                  <input type="file" accept="image/*" multiple onChange={handleMultiPhotoUpload} className="hidden" />
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  placeholder="Or paste photo URL & click Add"
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  className="flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!photoUrlInput.trim()) return;
                    setForm((p) => ({ ...p, photos: [...p.photos, photoUrlInput.trim()] }));
                    setPhotoUrlInput('');
                  }}
                  className="rounded-lg border border-[#09090B] bg-white px-3 py-1.5 text-xs font-bold text-[#09090B] cursor-pointer"
                >
                  + Add URL
                </button>
              </div>
              {form.photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {form.photos.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative h-16 overflow-hidden rounded-lg border border-zinc-300 bg-white">
                      <img src={url} alt={`Photo ${idx + 1}`} className="h-full w-full object-cover" />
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

            {/* Company Services List Builder */}
            <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-4 space-y-2.5">
              <span className="text-xs font-extrabold text-[#09090B] block">
                Company Services Catalog ({form.servicesOffered.length} added)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  placeholder="Service Name *"
                  value={svcDraft.name}
                  onChange={(e) => setSvcDraft({ ...svcDraft, name: e.target.value })}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  placeholder="Price (₹)"
                  value={svcDraft.price}
                  onChange={(e) => setSvcDraft({ ...svcDraft, price: e.target.value })}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addServiceDraft}
                  className="rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  + Add Service
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  placeholder="Short service description (optional)"
                  value={svcDraft.description}
                  onChange={(e) => setSvcDraft({ ...svcDraft, description: e.target.value })}
                  className="flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <label className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#09090B] cursor-pointer">
                  <Upload size={11} /> {svcDraft.image ? 'Img Ready' : 'Cloud Img'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await adminService.uploadMediaFile(f, 'kashi-services');
                      const url = res?.url || res?.data?.url;
                      if (url) setSvcDraft((p) => ({ ...p, image: url }));
                    }}
                  />
                </label>
              </div>
              {form.servicesOffered.length > 0 && (
                <div className="max-h-24 overflow-y-auto space-y-1">
                  {form.servicesOffered.map((sv) => (
                    <div key={sv.id} className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs">
                      <span><strong>{sv.name}</strong> {sv.price ? `• ₹${sv.price}` : ''}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            servicesOffered: p.servicesOffered.filter((x) => x.id !== sv.id),
                          }))
                        }
                        className="border-0 bg-transparent text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-3">
            <div className="flex flex-wrap gap-5 text-xs font-bold text-[#09090B]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showInDefaultServices}
                  onChange={(e) => setForm({ ...form, showInDefaultServices: e.target.checked })}
                  className="accent-[#09090B]"
                />
                Show inside Homepage Default Services (&quot;Our Services&quot;) dynamically
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#09090B]"
                />
                Active / Published Live
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-6 py-2.5 text-xs font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
            >
              <CheckCircle2 size={14} /> {saving ? 'Saving...' : isEditing ? 'Update Company Listing' : 'Publish Other Company Live'}
            </button>
          </div>
        </form>
      </div>

      {/* Saved Dynamic Companies List */}
      <ModernDataList
        title="Published Partner Companies & Dynamic Services"
        subtitle="Click Open Page to preview any company's dedicated showcase page"
        rows={companies}
        getRowId={(c) => c.id}
        searchKeys={(c) => `${c.companyName} ${c.category} ${c.roadAndVillage || ''} ${c.pincode || ''}`}
        columns={[
          {
            key: 'comp',
            label: 'Company & Category',
            render: (c) => (
              <div className="flex items-center gap-3">
                {c.photos?.[0] ? (
                  <img src={c.photos[0]} alt={c.companyName} className="h-10 w-10 rounded-lg object-cover border border-zinc-200" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#09090B] text-white">
                    <Building size={16} />
                  </div>
                )}
                <div>
                  <p className="font-bold text-[#09090B] m-0">{c.companyName}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{c.category} • {c.servicesOffered?.length || 0} Services • {c.photos?.length || 0} Photos</p>
                </div>
              </div>
            ),
          },
          {
            key: 'loc',
            label: 'Location & WhatsApp',
            render: (c) => (
              <div className="text-[11px] text-zinc-600">
                <p className="m-0 flex items-center gap-1"><MapPin size={11} /> {c.roadAndVillage || c.address}, {c.state} ({c.pincode})</p>
                <p className="m-0 flex items-center gap-1 font-bold text-[#09090B]"><MessageCircle size={11} /> {c.whatsappNumber}</p>
              </div>
            ),
          },
          {
            key: 'vis',
            label: 'Homepage Feed',
            render: (c) => (
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.showInDefaultServices ? 'bg-[#09090B] text-white' : 'bg-zinc-200 text-zinc-700'}`}>
                {c.showInDefaultServices ? 'Default + Other Tab' : 'Other Tab Only'}
              </span>
            ),
          },
          {
            key: 'act',
            label: 'Actions',
            align: 'right',
            render: (c) => (
              <div className="inline-flex items-center gap-1.5">
                {onMakeWebsite && (
                  <button
                    type="button"
                    onClick={() => onMakeWebsite(c.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] px-2.5 py-1 text-[11px] font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
                  >
                    <Globe size={11} /> Make Website
                  </button>
                )}
                <Link
                  href={`/company/${c.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] no-underline hover:bg-zinc-100"
                >
                  Open Page <ExternalLink size={11} />
                </Link>
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <Edit3 size={12} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.deleteOtherCompany(c.id);
                    setMsg(`Removed "${c.companyName}"`);
                    onRefresh();
                  }}
                  className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
