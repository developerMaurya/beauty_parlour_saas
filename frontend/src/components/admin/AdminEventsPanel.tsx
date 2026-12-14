'use client';

import React, { useState } from 'react';
import {
  Crown,
  Trash2,
  Users,
  Server,
  Calendar,
  Image as ImageIcon,
  Video,
  Youtube,
  MessageSquare,
  History,
  Upload,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export type EventsSubTab =
  | 'plans'
  | 'services'
  | 'customers'
  | 'inquiries'
  | 'history'
  | 'gallery'
  | 'videos';

interface Props {
  eventCatalog: any[];
  eventBookings: any[];
  productions: any[];
  eventMedia: any[];
  inquiries: any[];
  initialSubTab?: EventsSubTab;
  onSubTabChange?: (sub: EventsSubTab) => void;
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

function extractYoutubeEmbedUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (url.hostname.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (url.pathname.includes('/shorts/')) {
        const id = url.pathname.split('/shorts/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (url.pathname.includes('/embed/')) return raw.trim();
    }
  } catch {
    return null;
  }
  return null;
}

export function AdminEventsPanel({
  eventCatalog,
  eventBookings,
  productions,
  eventMedia,
  inquiries,
  initialSubTab = 'plans',
  onSubTabChange,
  onRefresh,
  setMsg,
}: Props) {
  const [subTab, setSubTab] = useState<EventsSubTab>(initialSubTab);
  const [planModalOpen, setPlanModalOpen] = useState(false);

  // Sync controlled prop from Left Sidebar folder clicks
  React.useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  function switchTab(next: EventsSubTab) {
    setSubTab(next);
    onSubTabChange?.(next);
  }

  const [bookForm, setBookForm] = useState({
    customerName: '',
    customerPhone: '',
    catalogItemId: '',
    eventDate: new Date().toISOString().split('T')[0],
    advancePaid: '',
    paymentMode: 'UPI',
    venue: '',
    notes: 'Bridal Entry + Stage Entry Setup',
  });
  const [planForm, setPlanForm] = useState({
    id: '',
    itemType: 'PACKAGE',
    name: '',
    categoryName: 'Bridal Entry & Stage Entry',
    rate: '',
    discount: '0',
    setupTime: '4-6 Hours',
    crewSize: '6 Crew Members',
    imageUrl: '',
    features: [] as string[],
    description: '',
  });
  const [prodForm, setProdForm] = useState({
    name: '',
    clientName: '',
    phone: '',
    venue: '',
    eventDate: new Date().toISOString().split('T')[0],
    budget: '',
  });
  const [mediaForm, setMediaForm] = useState({
    title: '',
    category: 'Bridal Entry',
    url: '',
    notes: '',
  });
  const [videoForm, setVideoForm] = useState({
    mediaType: 'YOUTUBE_VIDEO' as 'YOUTUBE_VIDEO' | 'UPLOAD_VIDEO',
    title: '',
    category: 'Bridal Entry',
    url: '',
    notes: '',
  });
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [crewInput, setCrewInput] = useState<Record<string, { name: string; role: string; phone: string }>>({});
  const [serverInput, setServerInput] = useState<Record<string, { serverName: string; unitType: string; operator: string; rate: string }>>({});

  const packagePlans = eventCatalog.filter((c) => c.itemType === 'PACKAGE');
  const stageServices = eventCatalog.filter((c) => c.itemType !== 'PACKAGE');
  const eventLeads = inquiries.filter(
    (inq) =>
      String(inq.serviceType || '').toLowerCase().includes('event') ||
      String(inq.serviceName || '').toLowerCase().includes('event') ||
      String(inq.serviceName || '').toLowerCase().includes('bridal') ||
      String(inq.serviceName || '').toLowerCase().includes('stage') ||
      String(inq.serviceName || '').toLowerCase().includes('jay'),
  );
  const historyRows = eventBookings.filter(
    (eb) => eb.status === 'SETTLED' || eb.status === 'COMPLETED' || Number(eb.balanceAmount) === 0,
  );
  const galleryPhotos = eventMedia.filter((m) => m.mediaType === 'PHOTO');
  const eventVideos = eventMedia.filter((m) => m.mediaType === 'YOUTUBE_VIDEO' || m.mediaType === 'UPLOAD_VIDEO');

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    const chosen = eventCatalog.find((i) => i.id === bookForm.catalogItemId);
    await verticalsService.bookEvent({
      ...bookForm,
      itemName: chosen?.name || 'Bridal & Stage Entry Package',
      itemType: chosen?.itemType || 'PACKAGE',
      totalAmount: Number(chosen?.finalPrice || 50000),
      advancePaid: Number(bookForm.advancePaid || 0),
    });
    setBookForm({
      customerName: '',
      customerPhone: '',
      catalogItemId: '',
      eventDate: new Date().toISOString().split('T')[0],
      advancePaid: '',
      paymentMode: 'UPI',
      venue: '',
      notes: 'Bridal Entry + Stage Entry Setup',
    });
    setMsg('Bridal & Stage Entry booking recorded!');
    onRefresh();
  }

  async function handleCreatePlanOrService(e: React.FormEvent) {
    e.preventDefault();
    const rate = Number(planForm.rate || 0);
    const discount = Number(planForm.discount || 0);
    const payload = {
      itemType: planForm.itemType,
      name: planForm.name,
      categoryName: planForm.categoryName,
      rate,
      discount,
      finalPrice: Math.max(0, rate - discount),
      setupTime: planForm.setupTime,
      crewSize: planForm.crewSize,
      imageUrl: planForm.imageUrl,
      features: planForm.features,
      description: planForm.description,
    };
    if (planForm.id) {
      await verticalsService.updateEventCatalogItem(planForm.id, payload);
      setMsg(`Updated "${planForm.name}"!`);
    } else {
      await verticalsService.createEventCatalogItem(payload);
      setMsg('Jay Gurudev Bridal / Stage Entry item saved!');
    }
    setPlanForm({
      id: '',
      itemType: subTab === 'plans' ? 'PACKAGE' : 'EVENT',
      name: '',
      categoryName: 'Bridal Entry & Stage Entry',
      rate: '',
      discount: '0',
      setupTime: '4-6 Hours',
      crewSize: '6 Crew Members',
      imageUrl: '',
      features: [],
      description: '',
    });
    setPlanModalOpen(false);
    onRefresh();
  }

  async function handleCreateProd(e: React.FormEvent) {
    e.preventDefault();
    await verticalsService.createEventProduction({ ...prodForm, budget: Number(prodForm.budget || 0) });
    setProdForm({ name: '', clientName: '', phone: '', venue: '', eventDate: new Date().toISOString().split('T')[0], budget: '' });
    setMsg('Wedding production created for crew & server deployment!');
    onRefresh();
  }

  async function addCrewMember(prod: any) {
    const inp = crewInput[prod.id];
    if (!inp?.name?.trim()) return;
    const prev = Array.isArray(prod.milestones) ? prod.milestones : [];
    await verticalsService.updateEventProduction(prod.id, {
      milestones: [...prev, { name: inp.name.trim(), role: inp.role || 'Bridal Entry Crew', phone: inp.phone || '', status: 'ASSIGNED' }],
    });
    setCrewInput({ ...crewInput, [prod.id]: { name: '', role: '', phone: '' } });
    setMsg(`Crew member "${inp.name}" assigned`);
    onRefresh();
  }

  async function addEventServer(prod: any) {
    const inp = serverInput[prod.id];
    if (!inp?.serverName?.trim()) return;
    const prev = Array.isArray(prod.vendorLedger) ? prod.vendorLedger : [];
    await verticalsService.updateEventProduction(prod.id, {
      vendorLedger: [
        ...prev,
        {
          serverName: inp.serverName.trim(),
          unitType: inp.unitType || 'Stage Cold Pyro / Sound Rig',
          operator: inp.operator || 'On-Site Tech',
          rate: Number(inp.rate || 0),
          status: 'DEPLOYED',
        },
      ],
    });
    setServerInput({ ...serverInput, [prod.id]: { serverName: '', unitType: '', operator: '', rate: '' } });
    setMsg(`Server/rig "${inp.serverName}" deployed!`);
    onRefresh();
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, targetType: 'PHOTO' | 'VIDEO') {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const res = await adminService.uploadMediaFile(file, 'jay-gurudev-events');
      if (res?.url) {
        if (targetType === 'PHOTO') {
          setMediaForm((p) => ({ ...p, url: res.url, title: p.title || file.name.replace(/\.[^.]+$/, '') }));
        } else {
          setVideoForm((p) => ({ ...p, mediaType: 'UPLOAD_VIDEO', url: res.url, title: p.title || file.name.replace(/\.[^.]+$/, '') }));
        }
        setMsg('Media uploaded! Click Save to publish.');
      }
    } catch (err: any) {
      setMsg(err?.message || 'Upload failed');
    } finally {
      setUploadingMedia(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Focused Wedding Concept Banner */}
      <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] px-3 py-0.5 text-[10.5px] font-bold text-white uppercase tracking-wider">
            Jay Gurudev Events • Shadi Bridal &amp; Stage Entry Console
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold text-[#09090B] m-0">
            Bridal Entry &amp; Royal Stage Entry Management
          </h2>
          <p className="text-xs text-zinc-600 m-0">
            Manage Bridal Entry plans, Stage Entry setups, Customers, Inquiries, History, Photo Gallery &amp; Video/YouTube showcases.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'plans', label: `Plans (${packagePlans.length})`, icon: Crown },
            { id: 'services', label: `Services & Crew (${stageServices.length})`, icon: Server },
            { id: 'customers', label: `Customers (${eventBookings.length})`, icon: Calendar },
            { id: 'inquiries', label: `Inquiries (${eventLeads.length})`, icon: MessageSquare },
            { id: 'history', label: `History (${historyRows.length})`, icon: History },
            { id: 'gallery', label: `Gallery (${galleryPhotos.length})`, icon: ImageIcon },
            { id: 'videos', label: `Videos / YouTube (${eventVideos.length})`, icon: Youtube },
          ] as const).map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer transition ${
                  active
                    ? 'border-0 bg-[#09090B] text-white'
                    : 'border border-zinc-200 bg-[#F8F5F0] text-[#09090B] hover:bg-zinc-200'
                }`}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. PLANS TAB: Bridal Entry & Stage Entry Combo Plans */}
      {subTab === 'plans' && (
        <div className="space-y-4">
          <ModernModal
            open={planModalOpen}
            onClose={() => setPlanModalOpen(false)}
            title={planForm.id ? `Edit: ${planForm.name}` : 'Create Bridal / Stage Plan or Service'}
            maxWidth="max-w-2xl"
          >
          <form onSubmit={handleCreatePlanOrService} className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit">
            <div className="grid grid-cols-2 gap-2">
              <select value={planForm.itemType} onChange={(e) => setPlanForm({ ...planForm, itemType: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs font-semibold">
                <option value="PACKAGE">Combo Plan (PACKAGE)</option>
                <option value="EVENT">Stage Service (EVENT)</option>
              </select>
              <select value={planForm.categoryName} onChange={(e) => setPlanForm({ ...planForm, categoryName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs font-semibold">
                <option value="Bridal Entry Plan">Bridal Entry Plan</option>
                <option value="Stage Entry Plan">Stage Entry Plan</option>
                <option value="Bridal & Stage Combo">Bridal + Stage Combo</option>
                <option value="Aadiyogi Theme Stage">Aadiyogi Theme Stage</option>
              </select>
            </div>
            <input required placeholder="Plan / Service Title (e.g. Royal Cold Pyro Bridal Entry)" value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" placeholder="Price ₹ *" value={planForm.rate} onChange={(e) => setPlanForm({ ...planForm, rate: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input type="number" placeholder="Discount ₹" value={planForm.discount} onChange={(e) => setPlanForm({ ...planForm, discount: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Setup Time (e.g. 4-6 Hours)" value={planForm.setupTime} onChange={(e) => setPlanForm({ ...planForm, setupTime: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Crew Size (e.g. 8 Crew + Smoke FX)" value={planForm.crewSize} onChange={(e) => setPlanForm({ ...planForm, crewSize: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <CloudinaryImagePicker
              label="Event Plan / Setup Photo (Cloudinary)"
              folder="jay-gurudev-plans"
              value={planForm.imageUrl}
              onChange={(url) => setPlanForm({ ...planForm, imageUrl: url })}
            />
            <MultiFeatureInput
              label="Multiple Plan Features & Inclusions"
              values={planForm.features}
              onChange={(next) => setPlanForm({ ...planForm, features: next })}
              placeholder="e.g. 8 Cold Pyro SFX, Floral Walkway..."
              suggestions={['Cold Pyro SFX', 'Low Dry-Ice Fog', 'Fresh Flower Decor', 'JBL Audio Setup', 'On-Site Supervisor']}
            />
            <textarea rows={2} placeholder="What is included in bridal/stage entry..." value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
                {planForm.id ? 'Update Plan' : 'Save Event Plan'}
              </button>
              {planForm.id && (
                <button
                  type="button"
                  onClick={() => setPlanForm({ id: '', itemType: 'PACKAGE', name: '', categoryName: 'Bridal Entry & Stage Entry', rate: '', discount: '0', setupTime: '4-6 Hours', crewSize: '6 Crew Members', imageUrl: '', features: [], description: '' })}
                  className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          </ModernModal>

          <div>
            <ModernDataList
              title="Wedding Bridal Entry & Stage Entry Plans"
              subtitle="Only bridal & stage entry combo packages for shadi functions"
              rows={eventCatalog}
              getRowId={(ev) => ev.id}
              searchKeys={(ev) => `${ev.name} ${ev.categoryName} ${ev.itemType}`}
              filterOptions={[
                { value: 'PACKAGE', label: 'Combo Plans' },
                { value: 'EVENT', label: 'Entry Services' },
              ]}
              getFilterValue={(ev) => ev.itemType || 'EVENT'}
              headerRight={
                <button
                  type="button"
                  onClick={() => {
                    setPlanForm({
                      id: '',
                      itemType: 'PACKAGE',
                      name: '',
                      categoryName: 'Bridal Entry & Stage Entry',
                      rate: '',
                      discount: '0',
                      setupTime: '4-6 Hours',
                      crewSize: '6 Crew Members',
                      imageUrl: '',
                      features: [],
                      description: '',
                    });
                    setPlanModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer"
                >
                  <Plus size={14} /> Add Plan / Service
                </button>
              }
              columns={[
                {
                  key: 'name',
                  label: 'Plan / Entry Concept',
                  render: (ev) => (
                    <div>
                      <span className="rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-[#09090B]">
                        {ev.categoryName || ev.itemType}
                      </span>
                      <p className="mt-1 font-bold text-[#09090B] m-0">{ev.name}</p>
                      <p className="text-[11px] text-zinc-500 m-0">{ev.crewSize} • {ev.setupTime}</p>
                    </div>
                  ),
                },
                {
                  key: 'price',
                  label: 'Rate',
                  align: 'right',
                  render: (ev) => <span className="mono-num font-extrabold text-[#09090B]">₹{Number(ev.finalPrice).toLocaleString('en-IN')}</span>,
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (ev) => (
                    <select
                      aria-label={`Change status for ${ev.name}`}
                      value={String(ev.status || 'ACTIVE').toUpperCase()}
                      onChange={async (e) => {
                        const status = e.target.value;
                        try {
                          await verticalsService.updateEventCatalogItem(ev.id, { status });
                          setMsg(`${ev.name} marked ${status}.`);
                          onRefresh();
                        } catch (error) {
                          setMsg(error instanceof Error ? error.message : `Could not update ${ev.name} status.`);
                        }
                      }}
                      className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B]"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  ),
                },
                {
                  key: 'del',
                  label: 'Actions',
                  align: 'right',
                  render: (ev) => (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPlanForm({
                            id: ev.id,
                            itemType: ev.itemType || 'PACKAGE',
                            name: ev.name || '',
                            categoryName: ev.categoryName || 'Bridal Entry & Stage Entry',
                            rate: String(Number(ev.rate || ev.finalPrice || 0)),
                            discount: String(Number(ev.discount || 0)),
                            setupTime: ev.setupTime || '4-6 Hours',
                            crewSize: ev.crewSize || '6 Crew Members',
                            imageUrl: ev.imageUrl || '',
                            features: Array.isArray(ev.features) ? ev.features : [],
                            description: ev.description || '',
                          });
                          setPlanModalOpen(true);
                        }}
                        className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await verticalsService.deleteEventCatalogItem(ev.id);
                          setMsg('Plan removed');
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
        </div>
      )}

      {/* 2. SERVICES & CREW TAB */}
      {subTab === 'services' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateProd} className="rounded-2xl border border-[#E6E0D5] bg-white p-4 grid gap-2.5 sm:grid-cols-6 items-center">
            <input required placeholder="Shadi Entry Production Name" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs sm:col-span-2" />
            <input required placeholder="Host / Bride Family" value={prodForm.clientName} onChange={(e) => setProdForm({ ...prodForm, clientName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Wedding Lawn / Venue" value={prodForm.venue} onChange={(e) => setProdForm({ ...prodForm, venue: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input type="number" placeholder="Budget ₹" value={prodForm.budget} onChange={(e) => setProdForm({ ...prodForm, budget: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="rounded-xl bg-[#09090B] border-0 py-2.5 px-3 text-xs font-bold text-white cursor-pointer">
              + Assign Crew
            </button>
          </form>

          {productions.map((prod) => {
            const crewList = Array.isArray(prod.milestones) ? prod.milestones : [];
            const serverList = Array.isArray(prod.vendorLedger) ? prod.vendorLedger : [];
            const ci = crewInput[prod.id] || { name: '', role: '', phone: '' };
            const si = serverInput[prod.id] || { serverName: '', unitType: '', operator: '', rate: '' };
            return (
              <div key={prod.id} className="rounded-2xl border border-[#E6E0D5] bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong className="text-sm text-[#09090B]">{prod.name}</strong>
                    <div className="text-xs text-zinc-500">Client: {prod.clientName} • {prod.venue} • {prod.eventDate} • Budget ₹{Number(prod.budget).toLocaleString('en-IN')}</div>
                  </div>
                  <button type="button" onClick={async () => { await verticalsService.deleteEventProduction(prod.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={15} /></button>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3">
                    <p className="text-xs font-extrabold text-[#09090B] mb-2 flex items-center gap-1.5 m-0">
                      <Users size={14} /> Bridal &amp; Stage Crew ({crewList.length})
                    </p>
                    {crewList.map((c: any, idx: number) => (
                      <div key={idx} className="flex justify-between py-1 border-b border-zinc-200 text-xs">
                        <span><strong>{c.name}</strong> ({c.role})</span>
                        <span className="font-bold text-[#09090B]">{c.phone || c.status}</span>
                      </div>
                    ))}
                    <div className="grid grid-cols-3 gap-1.5 mt-2">
                      <input placeholder="Crew Name" value={ci.name} onChange={(e) => setCrewInput({ ...crewInput, [prod.id]: { ...ci, name: e.target.value } })} className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                      <input placeholder="Bridal / Stage Duty" value={ci.role} onChange={(e) => setCrewInput({ ...crewInput, [prod.id]: { ...ci, role: e.target.value } })} className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                      <button type="button" onClick={() => addCrewMember(prod)} className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer">Assign</button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3">
                    <p className="text-xs font-extrabold text-[#09090B] mb-2 flex items-center gap-1.5 m-0">
                      <Server size={14} /> Stage FX Servers, Fog &amp; Sound ({serverList.length})
                    </p>
                    {serverList.map((s: any, idx: number) => (
                      <div key={idx} className="flex justify-between py-1 border-b border-zinc-200 text-xs">
                        <span><strong>{s.serverName}</strong> • {s.operator}</span>
                        <span className="font-bold text-[#09090B]">₹{Number(s.rate || 0)}</span>
                      </div>
                    ))}
                    <div className="grid grid-cols-3 gap-1.5 mt-2">
                      <input placeholder="FX / Pyro / Rig" value={si.serverName} onChange={(e) => setServerInput({ ...serverInput, [prod.id]: { ...si, serverName: e.target.value } })} className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                      <input placeholder="Operator" value={si.operator} onChange={(e) => setServerInput({ ...serverInput, [prod.id]: { ...si, operator: e.target.value } })} className="rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                      <button type="button" onClick={() => addEventServer(prod)} className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer">Deploy</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. CUSTOMERS & BOOKINGS TAB */}
      {subTab === 'customers' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form onSubmit={handleBook} className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">New Bridal / Stage Entry Booking</h3>
            <input required placeholder="Customer / Host Name *" value={bookForm.customerName} onChange={(e) => setBookForm({ ...bookForm, customerName: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input required placeholder="Phone *" value={bookForm.customerPhone} onChange={(e) => setBookForm({ ...bookForm, customerPhone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Wedding Lawn / Hotel Venue" value={bookForm.venue} onChange={(e) => setBookForm({ ...bookForm, venue: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <select required value={bookForm.catalogItemId} onChange={(e) => setBookForm({ ...bookForm, catalogItemId: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="">Select Bridal / Stage Entry Plan *</option>
              {eventCatalog.map((ev) => (
                <option key={ev.id} value={ev.id}>[{ev.categoryName || ev.itemType}] {ev.name} — ₹{Number(ev.finalPrice)}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input required type="date" value={bookForm.eventDate} onChange={(e) => setBookForm({ ...bookForm, eventDate: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <select value={bookForm.paymentMode} onChange={(e) => setBookForm({ ...bookForm, paymentMode: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="BANK">Bank Transfer</option>
              </select>
            </div>
            <input required type="number" placeholder="Advance Paid ₹" value={bookForm.advancePaid} onChange={(e) => setBookForm({ ...bookForm, advancePaid: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Confirm Bridal/Stage Booking
            </button>
          </form>

          <div className="lg:col-span-8">
            <ModernDataList
              title="Event Customers & Advance/Balance Tracker"
              rows={eventBookings}
              getRowId={(eb) => eb.id}
              searchKeys={(eb) => `${eb.bookingNumber} ${eb.customerName} ${eb.itemName} ${eb.venue}`}
              filterOptions={[
                { value: 'CONFIRMED', label: 'Confirmed' },
                { value: 'SETTLED', label: 'Settled' },
              ]}
              getFilterValue={(eb) => eb.status || 'CONFIRMED'}
              defaultPageSize={6}
              columns={[
                {
                  key: 'booking',
                  label: 'Host & Entry Setup',
                  render: (eb) => (
                    <div>
                      <p className="font-bold text-[#09090B] m-0">{eb.bookingNumber} • {eb.customerName} ({eb.customerPhone})</p>
                      <p className="text-[11px] text-zinc-500 m-0">{eb.itemName} • {eb.eventDate} • {eb.venue}</p>
                    </div>
                  ),
                },
                {
                  key: 'pay',
                  label: 'Advance / Balance',
                  align: 'right',
                  render: (eb) => (
                    <div className="text-right">
                      <p className="mono-num font-bold text-emerald-700 m-0">Adv ₹{Number(eb.advancePaid).toLocaleString('en-IN')}</p>
                      <p className={`mono-num text-[11px] font-extrabold m-0 ${Number(eb.balanceAmount) > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        Bal ₹{Number(eb.balanceAmount).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'act',
                  label: 'Action',
                  align: 'right',
                  render: (eb) => (
                    <div className="inline-flex items-center gap-1.5">
                      {Number(eb.balanceAmount) > 0 ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await verticalsService.updateEventBooking(eb.id, { advancePaid: Number(eb.totalAmount), status: 'SETTLED' });
                            setMsg(`Marked ${eb.bookingNumber} settled`);
                            onRefresh();
                          }}
                          className="rounded-lg border-0 bg-[#09090B] px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                        >
                          Mark Settled
                        </button>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">SETTLED</span>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await verticalsService.deleteEventBooking(eb.id);
                          setMsg(`Cancelled booking ${eb.bookingNumber}`);
                          onRefresh();
                        }}
                        className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* 4. EVENT INQUIRIES TAB */}
      {subTab === 'inquiries' && (
        <ModernDataList
          title="Jay Gurudev Bridal & Stage Entry Inquiries"
          subtitle="Incoming quote & availability requests for weddings and stage decor"
          rows={eventLeads}
          getRowId={(i) => i.id}
          searchKeys={(i) => `${i.customerName} ${i.customerPhone} ${i.serviceName} ${i.notes || ''}`}
          filterOptions={[
            { value: 'NEW', label: 'New Leads' },
            { value: 'CONTACTED', label: 'Contacted' },
            { value: 'CONVERTED', label: 'Converted' },
          ]}
          getFilterValue={(i) => (i.status || 'NEW').toUpperCase()}
          columns={[
            {
              key: 'lead',
              label: 'Client & Requirement',
              render: (i) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{i.customerName} • {i.customerPhone}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{i.serviceName} — {i.notes}</p>
                </div>
              ),
            },
            {
              key: 'st',
              label: 'Lead Status',
              render: (i) => <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold text-[#09090B]">{i.status || 'NEW'}</span>,
            },
            {
              key: 'act',
              label: 'Follow-Up',
              align: 'right',
              render: (i) => (
                <div className="inline-flex gap-1.5">
                  {(['CONTACTED', 'CONVERTED'] as const).map((next) => (
                    <button
                      key={next}
                      type="button"
                      onClick={async () => {
                        await adminService.updateInquiry(i.id, { status: next });
                        setMsg(`Lead updated to ${next}`);
                        onRefresh();
                      }}
                      className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer hover:bg-[#09090B] hover:text-white"
                    >
                      {next}
                    </button>
                  ))}
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 5. EVENT HISTORY TAB */}
      {subTab === 'history' && (
        <ModernDataList
          title="Completed Wedding Bridal & Stage Entry History"
          subtitle="Archive of executed & settled bridal/stage entry events"
          rows={historyRows}
          getRowId={(eb) => eb.id}
          searchKeys={(eb) => `${eb.bookingNumber} ${eb.customerName} ${eb.itemName} ${eb.venue}`}
          columns={[
            {
              key: 'evt',
              label: 'Completed Event',
              render: (eb) => (
                <div>
                  <p className="font-bold text-[#09090B] m-0">{eb.bookingNumber} • {eb.customerName}</p>
                  <p className="text-[11px] text-zinc-500 m-0">{eb.itemName} • {eb.venue} • {eb.eventDate}</p>
                </div>
              ),
            },
            {
              key: 'amt',
              label: 'Total Settled',
              align: 'right',
              render: (eb) => (
                <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700 mono-num">
                  <CheckCircle2 size={13} /> ₹{Number(eb.totalAmount).toLocaleString('en-IN')}
                </span>
              ),
            },
          ]}
        />
      )}

      {/* 6. PHOTO GALLERY TAB */}
      {subTab === 'gallery' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await verticalsService.addEventMedia({ ...mediaForm, mediaType: 'PHOTO' });
              setMediaForm({ title: '', category: 'Bridal Entry', url: '', notes: '' });
              setMsg('Photo added to Jay Gurudev Bridal & Stage Gallery!');
              onRefresh();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
              <ImageIcon size={15} /> Add Bridal / Stage Gallery Photo
            </h3>
            <select value={mediaForm.category} onChange={(e) => setMediaForm({ ...mediaForm, category: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
              <option value="Bridal Entry">Bridal Entry Showcase</option>
              <option value="Stage Entry">Royal Stage Entry</option>
              <option value="Cold Pyro">Cold Pyro &amp; Fireworks</option>
              <option value="Floral Mandap">Floral Arch &amp; Mandap</option>
            </select>
            <input required placeholder="Photo Caption *" value={mediaForm.title} onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3 py-2 text-[11px] font-bold text-white cursor-pointer shrink-0">
                <Upload size={12} /> {uploadingMedia ? 'Uploading...' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'PHOTO')} className="hidden" />
              </label>
              <input required placeholder="Or paste Image URL *" value={mediaForm.url} onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <input placeholder="Notes (Venue / Setup details)" value={mediaForm.notes} onChange={(e) => setMediaForm({ ...mediaForm, notes: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Publish to Gallery
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {galleryPhotos.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-2xl border border-[#E6E0D5] bg-white shadow-2xs flex flex-col justify-between">
                <div className="relative h-40 bg-zinc-100">
                  <img src={item.url} alt={item.title} className="h-full w-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#09090B]/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#09090B] m-0">{item.title}</p>
                    <p className="truncate text-[10.5px] text-zinc-500 m-0">{item.notes || 'Bridal & Stage Showcase'}</p>
                  </div>
                  {!String(item.id).startsWith('def-') && (
                    <button
                      type="button"
                      onClick={async () => {
                        await verticalsService.deleteEventMedia(item.id);
                        setMsg('Gallery photo deleted');
                        onRefresh();
                      }}
                      className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. UPLOAD VIDEO & YOUTUBE VIDEO TAB */}
      {subTab === 'videos' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await verticalsService.addEventMedia(videoForm);
              setVideoForm({ mediaType: 'YOUTUBE_VIDEO', title: '', category: 'Bridal Entry', url: '', notes: '' });
              setMsg('Video showcase saved!');
              onRefresh();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
              <Video size={15} /> Add Uploaded Video or YouTube Link
            </h3>
            <select value={videoForm.mediaType} onChange={(e) => setVideoForm({ ...videoForm, mediaType: e.target.value as any })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
              <option value="YOUTUBE_VIDEO">YouTube Video Link (Embed)</option>
              <option value="UPLOAD_VIDEO">Upload Video File / Direct MP4</option>
            </select>
            <select value={videoForm.category} onChange={(e) => setVideoForm({ ...videoForm, category: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
              <option value="Bridal Entry">Bridal Entry Reel</option>
              <option value="Stage Entry">Stage Entry Walkthrough</option>
              <option value="Cold Pyro">Varmala Pyro Highlight</option>
            </select>
            <input required placeholder="Video Title *" value={videoForm.title} onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />

            {videoForm.mediaType === 'UPLOAD_VIDEO' ? (
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3 py-2 text-[11px] font-bold text-white cursor-pointer shrink-0">
                  <Upload size={12} /> {uploadingMedia ? 'Uploading...' : 'Upload MP4'}
                  <input type="file" accept="video/*" onChange={(e) => handleFileUpload(e, 'VIDEO')} className="hidden" />
                </label>
                <input required placeholder="Or paste .mp4 Video URL *" value={videoForm.url} onChange={(e) => setVideoForm({ ...videoForm, url: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
            ) : (
              <input required placeholder="YouTube URL (e.g. https://youtu.be/...)" value={videoForm.url} onChange={(e) => setVideoForm({ ...videoForm, url: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            )}

            <input placeholder="Notes / Event City" value={videoForm.notes} onChange={(e) => setVideoForm({ ...videoForm, notes: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Save Video Reel
            </button>
          </form>

          <div className="lg:col-span-8 grid gap-4 md:grid-cols-2">
            {eventVideos.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
                No videos added yet. Paste a YouTube link or upload an MP4 video on the left to showcase Bridal Entry &amp; Stage Entry reels!
              </div>
            ) : (
              eventVideos.map((v) => {
                const embed = v.mediaType === 'YOUTUBE_VIDEO' ? extractYoutubeEmbedUrl(v.url) : null;
                return (
                  <div key={v.id} className="overflow-hidden rounded-2xl border border-[#E6E0D5] bg-white p-3 space-y-2">
                    <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                      {embed ? (
                        <iframe
                          src={embed}
                          title={v.title}
                          className="h-full w-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video src={v.url} controls className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-zinc-500">{v.mediaType === 'YOUTUBE_VIDEO' ? 'YouTube Embed' : 'Uploaded Video'} • {v.category}</span>
                        <p className="text-xs font-bold text-[#09090B] m-0">{v.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await verticalsService.deleteEventMedia(v.id);
                          setMsg('Video removed');
                          onRefresh();
                        }}
                        className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
