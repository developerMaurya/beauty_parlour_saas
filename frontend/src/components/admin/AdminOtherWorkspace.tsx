'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Edit3, ExternalLink, Eye, Plus, Trash2, UserPlus, Youtube } from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';

export type OtherTabKey = 'other-inquiries' | 'other-customers' | 'other-websites';

type DynamicSiteService = {
  title: string;
  price?: string;
  description?: string;
};

type DynamicSite = {
  id: string;
  businessName: string;
  slug: string;
  status: 'ACTIVE' | 'INACTIVE';
  primaryColor: string;
  fontFamily: string;
  logoUrl: string;
  heroImageUrl: string;
  aboutImageUrl: string;
  galleryImages: string[];
  services?: DynamicSiteService[];
  phone: string;
  email: string;
  address: string;
  homeContent: string;
  aboutContent: string;
  contactContent: string;
  youtubeLinks: string[];
};

interface Props {
  activeTab: OtherTabKey;
  inquiries: any[];
  customers: any[];
  onRefresh: () => Promise<void>;
  setMsg: (m: string) => void;
}

const SERVICE_OPTIONS = [
  'Parlour',
  'Events',
  'Plotting',
  'Office Rent',
  'Software',
  'Building',
  'Car Booking',
  'Electronics',
  'Solar',
  'Camera / Videography',
  'Tent',
  'Other',
];

const inputCls =
  'w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white';
const btnPrimaryCls =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800';

export function AdminOtherWorkspace({
  activeTab,
  inquiries,
  customers,
  onRefresh,
  setMsg,
}: Props) {
  const [savingForm, setSavingForm] = useState(false);
  const [formError, setFormError] = useState('');
  const [serviceFilter, setServiceFilter] = useState('ALL');
  const { deleteTarget, setDeleteTarget, deleteError, deleting, confirmDelete } = useCrudRunner(
    setMsg,
    onRefresh,
  );

  // Filter inquiries relevant to Other Services (car, electronics, solar, camera, video, tent, other)
  const otherInquiries = useMemo(() => {
    const base = inquiries.filter((i) =>
      /car|electr|solar|cam|video|photo|tent|other/i.test(
        `${i.serviceType || ''} ${i.serviceName || ''}`,
      ),
    );
    if (serviceFilter === 'ALL') return base;
    return base.filter((i) =>
      `${i.serviceType || ''} ${i.serviceName || ''}`
        .toLowerCase()
        .includes(serviceFilter.toLowerCase().split(' ')[0]),
    );
  }, [inquiries, serviceFilter]);

  const otherCustomers = useMemo(() => {
    if (serviceFilter === 'ALL') return customers;
    return customers.filter((c) =>
      String(c.notes || '').toLowerCase().includes(serviceFilter.toLowerCase().split(' ')[0]),
    );
  }, [customers, serviceFilter]);

  // ── Inquiry Modal ──────────────────────────────────────────────────────────
  const [inqModalOpen, setInqModalOpen] = useState(false);
  const [inqForm, setInqForm] = useState({
    id: '',
    customerName: '',
    customerPhone: '',
    serviceCategory: 'Car Booking',
    serviceName: '',
    preferredDate: '',
    status: 'NEW',
    notes: '',
  });

  function openNewInq() {
    setFormError('');
    setInqForm({
      id: '',
      customerName: '',
      customerPhone: '',
      serviceCategory: 'Car Booking',
      serviceName: '',
      preferredDate: '',
      status: 'NEW',
      notes: '',
    });
    setInqModalOpen(true);
  }

  function openEditInq(iq: any) {
    setFormError('');
    setInqForm({
      id: iq.id,
      customerName: iq.customerName || '',
      customerPhone: iq.customerPhone || '',
      serviceCategory:
        SERVICE_OPTIONS.find((s) =>
          `${iq.serviceType || ''} ${iq.serviceName || ''}`.toLowerCase().includes(s.toLowerCase().split(' ')[0]),
        ) || 'Other',
      serviceName: iq.serviceName || '',
      preferredDate: iq.preferredDate || '',
      status: String(iq.status || 'NEW').toUpperCase(),
      notes: iq.notes || '',
    });
    setInqModalOpen(true);
  }

  async function handleSaveInquiry(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        customerName: inqForm.customerName.trim(),
        customerPhone: inqForm.customerPhone.trim(),
        serviceType: inqForm.serviceCategory,
        serviceName: inqForm.serviceName.trim() || inqForm.serviceCategory,
        preferredDate: inqForm.preferredDate,
        status: inqForm.status,
        notes: inqForm.notes.trim(),
      };
      if (inqForm.id) {
        await adminService.updateParlourInquiry(inqForm.id, payload);
        setMsg(`Updated inquiry for "${payload.customerName}".`);
      } else {
        await adminService.createParlourInquiry(payload);
        setMsg(`Created ${payload.serviceType} inquiry.`);
      }
      setInqModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save inquiry');
    } finally {
      setSavingForm(false);
    }
  }

  // ── Customer Modal ─────────────────────────────────────────────────────────
  const [custModalOpen, setCustModalOpen] = useState(false);

  // ── Dynamic Website Builder State (Connected to /sites DB API) ─────────────
  const [sites, setSites] = useState<DynamicSite[]>([]);
  const [siteModalOpen, setSiteModalOpen] = useState(false);
  const [previewSite, setPreviewSite] = useState<DynamicSite | null>(null);
  const [newYt, setNewYt] = useState('');
  const [galleryPickerUrl, setGalleryPickerUrl] = useState('');
  const [newServiceItem, setNewServiceItem] = useState<DynamicSiteService>({ title: '', price: '', description: '' });
  const [siteForm, setSiteForm] = useState<DynamicSite>({
    id: '',
    businessName: '',
    slug: '',
    status: 'ACTIVE',
    primaryColor: '#4F46E5',
    fontFamily: 'Inter',
    logoUrl: '',
    heroImageUrl: '',
    aboutImageUrl: '',
    galleryImages: [],
    services: [],
    phone: '',
    email: '',
    address: '',
    homeContent: '',
    aboutContent: '',
    contactContent: '',
    youtubeLinks: [],
  });

  async function loadSites() {
    try {
      const res = await verticalsService.getDynamicSites();
      if (Array.isArray(res?.data)) setSites(res.data);
    } catch {
      // handled silently
    }
  }

  useEffect(() => {
    void loadSites();
  }, []);

  function persistSites(next: DynamicSite[]) {
    setSites(next);
  }

  function slugify(val: string) {
    return val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  const slugTaken = sites.some(
    (s) => s.slug.toLowerCase() === siteForm.slug.trim().toLowerCase() && s.id !== siteForm.id,
  );

  function openNewSite() {
    setFormError('');
    setNewYt('');
    setGalleryPickerUrl('');
    setSiteForm({
      id: '',
      businessName: '',
      slug: '',
      status: 'ACTIVE',
      primaryColor: '#4F46E5',
      fontFamily: 'Inter',
      logoUrl: '',
      heroImageUrl: '',
      aboutImageUrl: '',
      galleryImages: [],
      phone: '',
      email: '',
      address: '',
      homeContent: '',
      aboutContent: '',
      contactContent: '',
      youtubeLinks: [],
    });
    setSiteModalOpen(true);
  }

  async function handleSaveSite(e: React.FormEvent) {
    e.preventDefault();
    const cleanSlug = slugify(siteForm.slug || siteForm.businessName);
    if (!siteForm.businessName.trim() || !cleanSlug) {
      setFormError('Business Name and URL slug are required.');
      return;
    }
    if (sites.some((s) => s.slug === cleanSlug && s.id !== siteForm.id)) {
      setFormError(`Endpoint "/sites/${cleanSlug}" is already taken.`);
      return;
    }
    setSavingForm(true);
    setFormError('');
    try {
      const entry: DynamicSite = {
        ...siteForm,
        id: siteForm.id || `site-${Date.now()}`,
        slug: cleanSlug,
      };
      await verticalsService.saveDynamicSite(entry);
      await loadSites();
      setSiteModalOpen(false);
      setMsg(`Saved website "${entry.businessName}" (/sites/${entry.slug}) to DB.`);
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save website');
    } finally {
      setSavingForm(false);
    }
  }
  const [custForm, setCustForm] = useState({
    id: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    serviceFor: 'Car Booking',
    notes: '',
  });

  function openNewCust() {
    setFormError('');
    setCustForm({
      id: '',
      name: '',
      phone: '',
      email: '',
      address: '',
      serviceFor: 'Car Booking',
      notes: '',
    });
    setCustModalOpen(true);
  }

  function openEditCust(c: any) {
    setFormError('');
    const rawNotes = String(c.notes || '');
    const matched =
      SERVICE_OPTIONS.find((s) => rawNotes.toLowerCase().includes(s.toLowerCase().split(' ')[0])) ||
      'Other';
    setCustForm({
      id: c.id,
      name: c.name || '',
      phone: c.phone || '',
      email: c.email || '',
      address: typeof c.address === 'string' ? c.address : '',
      serviceFor: matched,
      notes: rawNotes,
    });
    setCustModalOpen(true);
  }

  async function handleSaveCustomer(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const cleanNotes = custForm.notes.includes(`[${custForm.serviceFor}]`)
        ? custForm.notes
        : `[${custForm.serviceFor}] ${custForm.notes}`.trim();
      const payload = {
        name: custForm.name.trim(),
        phone: custForm.phone.trim(),
        email: custForm.email.trim(),
        address: custForm.address.trim(),
        notes: cleanNotes,
      };
      if (custForm.id) {
        await adminService.updateParlourCustomer(custForm.id, payload);
        setMsg(`Updated customer "${payload.name}".`);
      } else {
        await adminService.createParlourCustomer(payload);
        setMsg(`Created customer "${payload.name}" for ${custForm.serviceFor}.`);
      }
      setCustModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save customer');
    } finally {
      setSavingForm(false);
    }
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* Shared Service Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white p-2.5">
        {['ALL', ...SERVICE_OPTIONS].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setServiceFilter(s)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
              serviceFilter === s
                ? 'bg-[#09090B] text-white border-[#09090B]'
                : 'bg-zinc-50 text-zinc-700 border-zinc-200'
            }`}
          >
            {s === 'ALL' ? 'All Services' : s}
          </button>
        ))}
      </div>

      {/* 1. OTHER INQUIRIES */}
      {activeTab === 'other-inquiries' && (
        <ModernDataList
          title="Other Services Inquiries (Car, Electronics, Solar, Camera, Tent)"
          rows={otherInquiries}
          getRowId={(iq) => iq.id}
          searchKeys={(iq) => `${iq.customerName || ''} ${iq.customerPhone || ''} ${iq.serviceType || ''} ${iq.serviceName || ''}`}
          headerRight={
            <button type="button" onClick={openNewInq} className={btnPrimaryCls}>
              <Plus size={14} /> Add Inquiry
            </button>
          }
          columns={[
            {
              key: 'client',
              label: 'Client & Service',
              render: (iq) => (
                <div>
                  <div className="font-bold text-[#09090B]">{iq.customerName}</div>
                  <div className="text-[11px] text-zinc-500">
                    {iq.customerPhone} • <strong>{iq.serviceType || iq.serviceName}</strong>
                  </div>
                </div>
              ),
            },
            {
              key: 'detail',
              label: 'Requirement',
              render: (iq) => <span className="text-xs text-zinc-700">{iq.serviceName || iq.notes || '—'}</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (iq) => (
                <span className="rounded bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10.5px] font-bold text-indigo-800">
                  {iq.status || 'NEW'}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (iq) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => openEditInq(iq)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /> Edit</button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete inquiry "${iq.customerName}"?`,
                        description: 'Remove this inquiry permanently?',
                        onConfirm: async () => {
                          await adminService.deleteParlourInquiry(iq.id);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 2. OTHER CUSTOMERS */}
      {activeTab === 'other-customers' && (
        <ModernDataList
          title="Other Services Customers"
          rows={otherCustomers}
          getRowId={(c) => c.id}
          searchKeys={(c) => `${c.name || ''} ${c.phone || ''} ${c.notes || ''}`}
          headerRight={
            <button type="button" onClick={openNewCust} className={btnPrimaryCls}>
              <UserPlus size={14} /> Create Customer
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Customer',
              render: (c) => (
                <div>
                  <div className="font-bold text-[#09090B]">{c.name}</div>
                  <div className="text-[11px] text-zinc-500">{c.phone}</div>
                </div>
              ),
            },
            {
              key: 'service',
              label: 'Role / Vertical',
              render: (c) => {
                const raw = String(c.notes || '');
                const tag = SERVICE_OPTIONS.find((s) =>
                  raw.toLowerCase().includes(s.toLowerCase().split(' ')[0]),
                );
                return (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {tag ? (
                      <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10.5px] font-bold text-indigo-800">
                        {tag}
                      </span>
                    ) : null}
                    <span className="text-xs text-zinc-600">{raw.replace(/\[[^\]]+\]\s*/, '') || '—'}</span>
                  </div>
                );
              },
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (c) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => openEditCust(c)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /> Edit</button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete customer "${c.name}"?`,
                        description: 'Remove this customer permanently?',
                        onConfirm: async () => {
                          await adminService.deleteParlourCustomer(c.id);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 3. DYNAMIC WEBSITE BUILDER */}
      {activeTab === 'other-websites' && (
        <ModernDataList
          title="Dynamic Shop / Business Websites"
          rows={sites}
          getRowId={(s) => s.id}
          searchKeys={(s) => `${s.businessName} ${s.slug} ${s.phone}`}
          headerRight={
            <button type="button" onClick={openNewSite} className={btnPrimaryCls}>
              <Plus size={14} /> Create Website
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Business & Endpoint',
              render: (s) => (
                <div className="flex items-center gap-2">
                  {s.logoUrl ? <img src={s.logoUrl} alt="" className="h-7 w-7 rounded object-cover border border-zinc-200" /> : null}
                  <div>
                    <div className="font-bold text-[#09090B]">{s.businessName}</div>
                    <div className="text-[11px] text-indigo-600 font-semibold">/sites/{s.slug}</div>
                  </div>
                </div>
              ),
            },
            {
              key: 'style',
              label: 'Theme',
              render: (s) => (
                <div className="inline-flex items-center gap-1.5 text-xs">
                  <span className="h-3.5 w-3.5 rounded-full border border-zinc-300" style={{ background: s.primaryColor }} />
                  <span>{s.fontFamily}</span>
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (s) => (
                <button
                  type="button"
                  onClick={() =>
                    persistSites(
                      sites.map((x) =>
                        x.id === s.id ? { ...x, status: x.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : x,
                      ),
                    )
                  }
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold border cursor-pointer ${
                    s.status === 'ACTIVE'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-zinc-100 border-zinc-300 text-zinc-600'
                  }`}
                >
                  {s.status}
                </button>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (s) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => setPreviewSite(s)} className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-bold text-indigo-800 cursor-pointer inline-flex items-center gap-1"><Eye size={11} /> Preview</button>
                  <a href={`/sites/${s.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-800 no-underline inline-flex items-center gap-1"><ExternalLink size={11} /> Open</a>
                  <button type="button" onClick={() => { setFormError(''); setSiteForm(s); setSiteModalOpen(true); }} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /></button>
                  <button type="button" onClick={() => persistSites(sites.filter((x) => x.id !== s.id))} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* Website Builder Form Modal */}
      <ModernModal open={siteModalOpen} onClose={() => setSiteModalOpen(false)} title={siteForm.id ? 'Edit Dynamic Website' : 'Create Dynamic Website'} maxWidth="max-w-3xl">
        <form onSubmit={handleSaveSite} className="max-h-[75vh] overflow-y-auto pr-1 space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Business / Shop Name *</label>
              <input
                required
                placeholder="e.g. Kashi Solar & AC"
                value={siteForm.businessName}
                onChange={(e) =>
                  setSiteForm((prev) => ({
                    ...prev,
                    businessName: e.target.value,
                    slug: prev.id ? prev.slug : slugify(e.target.value),
                  }))
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">
                URL Endpoint Slug *{' '}
                {siteForm.slug ? (
                  <span className={slugTaken ? 'text-rose-600' : 'text-emerald-700'}>
                    ({slugTaken ? 'Taken' : 'Available'})
                  </span>
                ) : null}
              </label>
              <input
                required
                placeholder="kashi-solar-ac"
                value={siteForm.slug}
                onChange={(e) => setSiteForm({ ...siteForm, slug: slugify(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Brand Color</label>
              <input type="color" value={siteForm.primaryColor} onChange={(e) => setSiteForm({ ...siteForm, primaryColor: e.target.value })} className="w-full h-9 rounded-xl border border-zinc-300 cursor-pointer" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Font Style</label>
              <select value={siteForm.fontFamily} onChange={(e) => setSiteForm({ ...siteForm, fontFamily: e.target.value })} className={inputCls}>
                <option value="Inter">Inter (Modern)</option>
                <option value="Poppins">Poppins (Clean)</option>
                <option value="Playfair Display">Playfair Display (Luxury)</option>
                <option value="Montserrat">Montserrat (Bold)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Status</label>
              <select value={siteForm.status} onChange={(e) => setSiteForm({ ...siteForm, status: e.target.value as 'ACTIVE' | 'INACTIVE' })} className={inputCls}>
                <option value="ACTIVE">ACTIVE (Live)</option>
                <option value="INACTIVE">INACTIVE (Draft)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <CloudinaryImagePicker label="Logo Image" folder="dynamic-sites" value={siteForm.logoUrl} onChange={(url) => setSiteForm({ ...siteForm, logoUrl: url })} />
            <CloudinaryImagePicker label="Home Hero Banner" folder="dynamic-sites" value={siteForm.heroImageUrl} onChange={(url) => setSiteForm({ ...siteForm, heroImageUrl: url })} />
          </div>

          <textarea rows={2} placeholder="Home Page Matter / Tagline..." value={siteForm.homeContent} onChange={(e) => setSiteForm({ ...siteForm, homeContent: e.target.value })} className={inputCls} />

          {/* Multiple Services for this Website */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-2">
            <div className="font-bold text-indigo-900">Services / Products ({(siteForm.services || []).length} added)</div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
              <input placeholder="Service Name *" value={newServiceItem.title} onChange={(e) => setNewServiceItem({ ...newServiceItem, title: e.target.value })} className={`${inputCls} sm:col-span-4 bg-white`} />
              <input placeholder="Price (Optional)" value={newServiceItem.price || ''} onChange={(e) => setNewServiceItem({ ...newServiceItem, price: e.target.value })} className={`${inputCls} sm:col-span-3 bg-white`} />
              <input placeholder="Short description" value={newServiceItem.description || ''} onChange={(e) => setNewServiceItem({ ...newServiceItem, description: e.target.value })} className={`${inputCls} sm:col-span-4 bg-white`} />
              <button
                type="button"
                onClick={() => {
                  if (!newServiceItem.title.trim()) return;
                  setSiteForm((p) => ({
                    ...p,
                    services: [...(p.services || []), { ...newServiceItem, title: newServiceItem.title.trim() }],
                  }));
                  setNewServiceItem({ title: '', price: '', description: '' });
                }}
                className="sm:col-span-1 rounded-xl bg-indigo-600 border-0 py-2 text-white font-bold cursor-pointer"
              >
                +
              </button>
            </div>
            {(siteForm.services || []).map((sv, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5">
                <span className="truncate"><strong>{sv.title}</strong>{sv.price ? ` • ${sv.price}` : ''}{sv.description ? ` — ${sv.description}` : ''}</span>
                <button type="button" onClick={() => setSiteForm((p) => ({ ...p, services: (p.services || []).filter((_, i) => i !== idx) }))} className="border-0 bg-transparent text-rose-600 font-bold cursor-pointer">×</button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <CloudinaryImagePicker label="About Section Image" folder="dynamic-sites" value={siteForm.aboutImageUrl} onChange={(url) => setSiteForm({ ...siteForm, aboutImageUrl: url })} />
            <textarea rows={3} placeholder="About Us Matter..." value={siteForm.aboutContent} onChange={(e) => setSiteForm({ ...siteForm, aboutContent: e.target.value })} className={inputCls} />
          </div>

          {/* Multiple Gallery Images */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="font-bold text-[#09090B]">Gallery Photos (Multiple) — {(siteForm.galleryImages || []).length} added</div>
            <CloudinaryImagePicker
              label="Upload Gallery Photo"
              folder="dynamic-sites-gallery"
              value={galleryPickerUrl}
              onChange={(url) => {
                if (!url) return;
                setSiteForm((prev) => ({
                  ...prev,
                  galleryImages: [...(prev.galleryImages || []), url],
                }));
                setGalleryPickerUrl('');
              }}
            />
            {(siteForm.galleryImages || []).length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
                {(siteForm.galleryImages || []).map((img, i) => (
                  <div key={i} className="relative rounded-lg overflow-hidden border border-zinc-200 bg-white">
                    <img src={img} alt="" className="w-full h-14 object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setSiteForm((prev) => ({
                          ...prev,
                          galleryImages: (prev.galleryImages || []).filter((_, idx) => idx !== i),
                        }))
                      }
                      className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-rose-600 text-white border-0 text-[10px] font-bold cursor-pointer leading-none"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input placeholder="Phone / WhatsApp" value={siteForm.phone} onChange={(e) => setSiteForm({ ...siteForm, phone: e.target.value })} className={inputCls} />
            <input placeholder="Email" value={siteForm.email} onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })} className={inputCls} />
            <input placeholder="Full Address" value={siteForm.address} onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })} className={inputCls} />
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="font-bold inline-flex items-center gap-1.5"><Youtube size={13} className="text-rose-600" /> YouTube Video Links</div>
            <div className="flex gap-2">
              <input placeholder="Paste YouTube URL..." value={newYt} onChange={(e) => setNewYt(e.target.value)} className={`${inputCls} bg-white`} />
              <button type="button" onClick={() => { if (!newYt.trim()) return; setSiteForm((p) => ({ ...p, youtubeLinks: [...p.youtubeLinks, newYt.trim()] })); setNewYt(''); }} className={btnPrimaryCls}>+ Add</button>
            </div>
            {siteForm.youtubeLinks.map((y, i) => (
              <div key={i} className="flex items-center justify-between bg-white border border-zinc-200 rounded-lg px-2 py-1">
                <a href={y} target="_blank" rel="noopener noreferrer" className="text-indigo-600 truncate">{y} <ExternalLink size={10} className="inline" /></a>
                <button type="button" onClick={() => setSiteForm((p) => ({ ...p, youtubeLinks: p.youtubeLinks.filter((_, idx) => idx !== i) }))} className="border-0 bg-transparent text-rose-600 cursor-pointer font-bold">×</button>
              </div>
            ))}
          </div>

          <button type="submit" disabled={slugTaken} className={`${btnPrimaryCls} w-full py-2.5`}>Save Dynamic Website</button>
        </form>
      </ModernModal>

      {/* Website Live Preview Modal */}
      <ModernModal open={Boolean(previewSite)} onClose={() => setPreviewSite(null)} title={`Preview: /sites/${previewSite?.slug || ''}`} maxWidth="max-w-2xl">
        {previewSite && (
          <div className="rounded-xl border border-zinc-200 overflow-hidden text-xs" style={{ fontFamily: previewSite.fontFamily }}>
            <div className="p-4 text-white flex items-center gap-3" style={{ background: previewSite.primaryColor }}>
              {previewSite.logoUrl ? <img src={previewSite.logoUrl} alt="" className="h-10 w-10 rounded-lg bg-white p-0.5 object-cover" /> : null}
              <div>
                <div className="text-base font-extrabold">{previewSite.businessName}</div>
                <div className="text-[11px] opacity-90">{previewSite.status} • /sites/{previewSite.slug}</div>
              </div>
            </div>
            {previewSite.heroImageUrl ? <img src={previewSite.heroImageUrl} alt="" className="w-full h-44 object-cover" /> : null}
            <div className="p-4 space-y-3 bg-white">
              {previewSite.homeContent ? <p className="m-0 text-sm font-semibold text-zinc-800">{previewSite.homeContent}</p> : null}
              {previewSite.aboutContent ? (
                <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-3">
                  <div className="text-[10px] font-bold uppercase text-zinc-500 mb-1">About Us</div>
                  <p className="m-0 text-zinc-700">{previewSite.aboutContent}</p>
                </div>
              ) : null}
              <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-3 space-y-1">
                <div className="text-[10px] font-bold uppercase text-zinc-500">Contact</div>
                <div>{previewSite.phone} {previewSite.email ? `• ${previewSite.email}` : ''}</div>
                <div className="text-zinc-600">{previewSite.address}</div>
              </div>
            </div>
          </div>
        )}
      </ModernModal>

      {/* Inquiry Modal */}
      <ModernModal open={inqModalOpen} onClose={() => setInqModalOpen(false)} title={inqForm.id ? 'Edit Inquiry' : 'Add Service Inquiry'}>
        <form onSubmit={handleSaveInquiry} className="space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <select value={inqForm.serviceCategory} onChange={(e) => setInqForm({ ...inqForm, serviceCategory: e.target.value })} className={inputCls}>
            {SERVICE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input required placeholder="Customer Name *" value={inqForm.customerName} onChange={(e) => setInqForm({ ...inqForm, customerName: e.target.value })} className={inputCls} />
          <input required placeholder="Phone / WhatsApp *" value={inqForm.customerPhone} onChange={(e) => setInqForm({ ...inqForm, customerPhone: e.target.value })} className={inputCls} />
          <input placeholder="Specific Requirement (e.g. Dzire Booking / 5kW Solar)" value={inqForm.serviceName} onChange={(e) => setInqForm({ ...inqForm, serviceName: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={inqForm.preferredDate} onChange={(e) => setInqForm({ ...inqForm, preferredDate: e.target.value })} className={inputCls} />
            <select value={inqForm.status} onChange={(e) => setInqForm({ ...inqForm, status: e.target.value })} className={inputCls}>
              <option value="NEW">NEW</option>
              <option value="CONTACTED">CONTACTED</option>
              <option value="CONVERTED">CONVERTED</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>
          <input placeholder="Notes (Optional)" value={inqForm.notes} onChange={(e) => setInqForm({ ...inqForm, notes: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Inquiry'}</button>
        </form>
      </ModernModal>

      {/* Customer Modal */}
      <ModernModal open={custModalOpen} onClose={() => setCustModalOpen(false)} title={custForm.id ? 'Edit Customer' : 'Create Customer'}>
        <form onSubmit={handleSaveCustomer} className="space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Customer Role / Vertical *</label>
            <select value={custForm.serviceFor} onChange={(e) => setCustForm({ ...custForm, serviceFor: e.target.value })} className={inputCls}>
              {SERVICE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <input required placeholder="Full Name *" value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} className={inputCls} />
          <input required placeholder="Phone / WhatsApp *" value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} className={inputCls} />
          <input placeholder="Address (Optional)" value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })} className={inputCls} />
          <input placeholder="Notes (Optional)" value={custForm.notes} onChange={(e) => setCustForm({ ...custForm, notes: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Customer'}</button>
        </form>
      </ModernModal>

      <AdminConfirmModal target={deleteTarget} loading={deleting} error={deleteError} onConfirm={confirmDelete} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
