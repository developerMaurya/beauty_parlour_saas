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
  Sparkles,
  Tag,
  Edit3,
  UserPlus,
} from 'lucide-react';
import { adminService, verticalsOpsService, verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export type EventsSubTab =
  | 'plans'
  | 'services'
  | 'offers'
  | 'servers'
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
  staffList?: any[];
  customers?: any[];
  offers?: any[];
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
  staffList = [],
  customers = [],
  offers = [],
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

  const eventStaff = React.useMemo(() => {
    const matched = staffList.filter((s) => {
      const vb = String(s.verticalBusiness || s.department || '').toUpperCase();
      return !vb || vb.includes('EVENT') || vb.includes('STAGE') || vb.includes('DECOR');
    });
    return matched.length > 0 ? matched : staffList;
  }, [staffList]);

  const eventOffers = React.useMemo(
    () =>
      offers.filter(
        (o) =>
          String(o.customerType || '').toUpperCase() === 'EVENTS' ||
          String(o.name || '').toLowerCase().includes('event') ||
          String(o.name || '').toLowerCase().includes('bridal') ||
          String(o.name || '').toLowerCase().includes('stage') ||
          String(o.description || '').toLowerCase().includes('event'),
      ),
    [offers],
  );

  const [bookForm, setBookForm] = useState({
    customerId: '',
    customerName: '',
    customerPhone: '',
    saveCustomer: true,
    catalogItemId: '',
    totalAmount: '',
    offerId: '',
    eventDate: new Date().toISOString().split('T')[0],
    advancePaid: '',
    paymentMode: 'UPI',
    venue: '',
    notes: 'Bridal Entry + Stage Entry Setup',
  });
  const [bookingCrew, setBookingCrew] = useState<Array<{ staffId?: string; name: string; role: string; amountPaid: number }>>([]);
  const [bookingInvestments, setBookingInvestments] = useState<Array<{ category: string; description: string; amount: number }>>([]);
  const [draftCrew, setDraftCrew] = useState({ staffId: '', name: '', role: 'Stage & Cold Pyro Crew', amountPaid: '1200' });
  const [draftInvest, setDraftInvest] = useState({ category: 'Travel / Ghumnai Tour', description: '', amount: '' });

  const [opsModalBooking, setOpsModalBooking] = useState<any | null>(null);
  const [opsTotalAmount, setOpsTotalAmount] = useState('0');
  const [opsAdvancePaid, setOpsAdvancePaid] = useState('0');
  const [opsCrewList, setOpsCrewList] = useState<Array<{ staffId?: string; name: string; role: string; amountPaid: number }>>([]);
  const [opsInvestList, setOpsInvestList] = useState<Array<{ category: string; description: string; amount: number }>>([]);
  const [opsStatus, setOpsStatus] = useState('CONFIRMED');
  const [opsNotes, setOpsNotes] = useState('');

  const [offerForm, setOfferForm] = useState({
    name: '',
    description: '',
    discountType: 'percentage',
    discountValue: '15',
    minimumAmount: '25000',
  });
  const [quickEmpModal, setQuickEmpModal] = useState(false);
  const [quickEmp, setQuickEmp] = useState({ name: '', phone: '', designation: 'Event Rigging & Pyro Crew', salary: '15000' });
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
  const [quickServer, setQuickServer] = useState({
    productionId: '',
    serverName: '',
    unitType: 'Cold Pyro & DMX Server',
    operator: '',
    rate: '',
  });

  const packagePlans = eventCatalog.filter((c) => c.itemType === 'PACKAGE');
  const stageServices = eventCatalog.filter((c) => c.itemType !== 'PACKAGE');
  const allDeployedServers = productions.flatMap((prod) => {
    const serverList = Array.isArray(prod.vendorLedger) ? prod.vendorLedger : [];
    return serverList.map((srv: any, index: number) => ({
      ...srv,
      _key: `${prod.id}-${index}`,
      productionId: prod.id,
      productionName: prod.name,
      venue: prod.venue,
      eventDate: prod.eventDate,
      index,
      _rawProd: prod,
    }));
  });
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
    const baseAmount = Number(bookForm.totalAmount || chosen?.finalPrice || 50000);
    const chosenOffer = eventOffers.find((o) => o.id === bookForm.offerId);
    let finalAmount = baseAmount;
    if (chosenOffer && baseAmount >= Number(chosenOffer.minimumAmount || 0)) {
      const disc =
        String(chosenOffer.discountType || '').toLowerCase() === 'flat'
          ? Number(chosenOffer.discountValue || 0)
          : (baseAmount * Number(chosenOffer.discountValue || 0)) / 100;
      finalAmount = Math.max(0, Math.round(baseAmount - disc));
    }

    if (bookForm.saveCustomer && !bookForm.customerId && bookForm.customerName.trim() && bookForm.customerPhone.trim()) {
      await adminService
        .createCustomer({
          name: bookForm.customerName.trim(),
          phone: bookForm.customerPhone.trim(),
          notes: `Jay Gurudev Event Client (${bookForm.venue || 'Varanasi'})`,
        })
        .catch(() => undefined);
    }

    const crewCost = bookingCrew.reduce((s, c) => s + Number(c.amountPaid || 0), 0);
    const investCost = bookingInvestments.reduce((s, m) => s + Number(m.amount || 0), 0);
    const expensesTotal = crewCost + investCost;

    await verticalsService.bookEvent({
      customerName: bookForm.customerName,
      customerPhone: bookForm.customerPhone,
      catalogItemId: bookForm.catalogItemId || undefined,
      itemName: chosen?.name || 'Bridal & Stage Entry Package',
      itemType: chosen?.itemType || 'PACKAGE',
      eventDate: bookForm.eventDate,
      venue: bookForm.venue,
      totalAmount: finalAmount,
      advancePaid: Number(bookForm.advancePaid || 0),
      paymentMode: bookForm.paymentMode,
      notes: [chosenOffer ? `Offer: ${chosenOffer.name}` : '', bookForm.notes].filter(Boolean).join(' • '),
      crewAssignments: bookingCrew,
      materialUsage: bookingInvestments,
      expensesTotal,
    });
    setBookForm({
      customerId: '',
      customerName: '',
      customerPhone: '',
      saveCustomer: true,
      catalogItemId: '',
      totalAmount: '',
      offerId: '',
      eventDate: new Date().toISOString().split('T')[0],
      advancePaid: '',
      paymentMode: 'UPI',
      venue: '',
      notes: 'Bridal Entry + Stage Entry Setup',
    });
    setBookingCrew([]);
    setBookingInvestments([]);
    setMsg(`Event booked! Final ₹${finalAmount.toLocaleString('en-IN')} • Net Profit ₹${(finalAmount - expensesTotal).toLocaleString('en-IN')}`);
    onRefresh();
  }

  function openOpsModal(eb: any) {
    setOpsModalBooking(eb);
    setOpsTotalAmount(String(Number(eb.totalAmount || 0)));
    setOpsAdvancePaid(String(Number(eb.advancePaid || 0)));
    setOpsCrewList(
      Array.isArray(eb.crewAssignments)
        ? eb.crewAssignments.map((c: any) => ({
            staffId: c.staffId || '',
            name: c.name || '',
            role: c.role || 'Stage Crew',
            amountPaid: Number(c.amountPaid || c.wage || 0),
          }))
        : [],
    );
    setOpsInvestList(
      Array.isArray(eb.materialUsage)
        ? eb.materialUsage.map((m: any) => ({
            category: m.category || 'Material / Travel',
            description: m.description || m.name || '',
            amount: Number(m.amount || m.cost || 0),
          }))
        : [],
    );
    setOpsStatus(eb.status || 'CONFIRMED');
    setOpsNotes(eb.notes || '');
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
            { id: 'services', label: `Stage Services (${stageServices.length})`, icon: Sparkles },
            { id: 'offers', label: `Offers (${eventOffers.length})`, icon: Tag },
            { id: 'servers', label: `Servers & Crew (${allDeployedServers.length})`, icon: Server },
            { id: 'customers', label: `Bookings & P&L (${eventBookings.length})`, icon: Calendar },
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

      {/* 2. STAGE SERVICES CATALOG TAB */}
      {subTab === 'services' && (
        <div className="space-y-4">
          <ModernDataList
            title="Jay Gurudev Stage, Mandap & Entry Services"
            subtitle="Manage individual event services, sound rigs, lighting & stage decor items"
            rows={stageServices}
            getRowId={(ev) => ev.id}
            searchKeys={(ev) => `${ev.name} ${ev.categoryName} ${ev.description || ''}`}
            headerRight={
              <button
                type="button"
                onClick={() => {
                  setPlanForm({
                    id: '',
                    itemType: 'EVENT',
                    name: '',
                    categoryName: 'Stage Entry Plan',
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
                <Plus size={14} /> Add Stage Service
              </button>
            }
            columns={[
              {
                key: 'srv',
                label: 'Stage / Entry Service',
                render: (ev) => (
                  <div>
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      {ev.categoryName || 'Stage Service'}
                    </span>
                    <p className="mt-1 font-bold text-[#09090B] m-0">{ev.name}</p>
                    <p className="text-[11px] text-zinc-500 m-0">{ev.crewSize} • {ev.setupTime}</p>
                  </div>
                ),
              },
              {
                key: 'rate',
                label: 'Rate',
                align: 'right',
                render: (ev) => <span className="mono-num font-extrabold text-[#09090B]">₹{Number(ev.finalPrice).toLocaleString('en-IN')}</span>,
              },
              {
                key: 'act',
                label: 'Manage',
                align: 'right',
                render: (ev) => (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPlanForm({
                          id: ev.id,
                          itemType: ev.itemType || 'EVENT',
                          name: ev.name || '',
                          categoryName: ev.categoryName || 'Stage Entry Plan',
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
                        setMsg('Stage service removed');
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
      )}

      {/* 3. SERVERS, FX RIGS & PRODUCTION CREW TAB */}
      {subTab === 'servers' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
              <p className="m-0 text-[11px] font-bold uppercase text-zinc-500">Active Productions</p>
              <p className="mono-num m-0 mt-1 text-2xl font-extrabold text-[#09090B]">{productions.length}</p>
            </div>
            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
              <p className="m-0 text-[11px] font-bold uppercase text-zinc-500">Deployed Event Servers / Rigs</p>
              <p className="mono-num m-0 mt-1 text-2xl font-extrabold text-indigo-700">{allDeployedServers.length}</p>
            </div>
            <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
              <p className="m-0 text-[11px] font-bold uppercase text-zinc-500">Assigned Crew Members</p>
              <p className="mono-num m-0 mt-1 text-2xl font-extrabold text-emerald-700">
                {productions.reduce((acc, p) => acc + (Array.isArray(p.milestones) ? p.milestones.length : 0), 0)}
              </p>
            </div>
          </div>

          {productions.length > 0 && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const targetProd = productions.find((p) => p.id === (quickServer.productionId || productions[0]?.id));
                if (!targetProd || !quickServer.serverName.trim()) return;
                const prev = Array.isArray(targetProd.vendorLedger) ? targetProd.vendorLedger : [];
                await verticalsService.updateEventProduction(targetProd.id, {
                  vendorLedger: [
                    ...prev,
                    {
                      serverName: quickServer.serverName.trim(),
                      unitType: quickServer.unitType || 'Cold Pyro & DMX Server',
                      operator: quickServer.operator || 'On-Site Tech',
                      rate: Number(quickServer.rate || 0),
                      status: 'DEPLOYED',
                    },
                  ],
                });
                setQuickServer({ productionId: targetProd.id, serverName: '', unitType: 'Cold Pyro & DMX Server', operator: '', rate: '' });
                setMsg(`Event server "${quickServer.serverName}" deployed to ${targetProd.name}!`);
                onRefresh();
              }}
              className="rounded-2xl border border-[#E6E0D5] bg-white p-4 grid gap-2.5 sm:grid-cols-6 items-center"
            >
              <select
                value={quickServer.productionId || productions[0]?.id || ''}
                onChange={(e) => setQuickServer({ ...quickServer, productionId: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold"
              >
                {productions.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <input
                required
                placeholder="Server / Rig Name (e.g. DMX Audio Rig #1)"
                value={quickServer.serverName}
                onChange={(e) => setQuickServer({ ...quickServer, serverName: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs sm:col-span-2"
              />
              <select
                value={quickServer.unitType}
                onChange={(e) => setQuickServer({ ...quickServer, unitType: e.target.value })}
                className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold"
              >
                <option value="Cold Pyro & DMX Server">Cold Pyro &amp; DMX Server</option>
                <option value="JBL Audio & DJ Console">JBL Audio &amp; DJ Console</option>
                <option value="Dry Ice Fogger Rig">Dry Ice Fogger Rig</option>
                <option value="LED Wall Controller">LED Wall Controller</option>
                <option value="Silent DG Power Unit">Silent DG Power Unit</option>
              </select>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  placeholder="Operator"
                  value={quickServer.operator}
                  onChange={(e) => setQuickServer({ ...quickServer, operator: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Rate ₹"
                  value={quickServer.rate}
                  onChange={(e) => setQuickServer({ ...quickServer, rate: e.target.value })}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs"
                />
              </div>
              <button type="submit" className="rounded-xl bg-[#09090B] border-0 py-2.5 px-3 text-xs font-bold text-white cursor-pointer">
                + Deploy Server
              </button>
            </form>
          )}

          <ModernDataList
            title="Deployed Event Servers, Sound & Pyro Rigs"
            subtitle="All technical servers, sound consoles, LED wall controllers and FX rigs across productions"
            rows={allDeployedServers}
            getRowId={(s) => s._key}
            searchKeys={(s) => `${s.serverName} ${s.unitType} ${s.operator} ${s.productionName} ${s.venue || ''}`}
            columns={[
              {
                key: 'srv',
                label: 'Server / Rig',
                render: (s) => (
                  <div>
                    <p className="m-0 font-bold text-[#09090B]">{s.serverName}</p>
                    <p className="m-0 text-[11px] text-zinc-500">{s.unitType || 'Stage FX Rig'} • Operator: {s.operator || 'Assigned'}</p>
                  </div>
                ),
              },
              {
                key: 'prod',
                label: 'Production & Venue',
                render: (s) => (
                  <div>
                    <p className="m-0 text-xs font-semibold text-[#09090B]">{s.productionName}</p>
                    <p className="m-0 text-[11px] text-zinc-500">{s.venue || 'Main Lawn'} • {s.eventDate}</p>
                  </div>
                ),
              },
              {
                key: 'rate',
                label: 'Rate',
                align: 'right',
                render: (s) => <span className="mono-num font-bold text-[#09090B]">₹{Number(s.rate || 0).toLocaleString('en-IN')}</span>,
              },
              {
                key: 'act',
                label: 'Manage',
                align: 'right',
                render: (s) => (
                  <button
                    type="button"
                    onClick={async () => {
                      const prev = Array.isArray(s._rawProd.vendorLedger) ? s._rawProd.vendorLedger : [];
                      await verticalsService.updateEventProduction(s.productionId, {
                        vendorLedger: prev.filter((_: any, idx: number) => idx !== s.index),
                      });
                      setMsg(`Removed server "${s.serverName}"`);
                      onRefresh();
                    }}
                    className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                ),
              },
            ]}
          />

          <form onSubmit={handleCreateProd} className="rounded-2xl border border-[#E6E0D5] bg-white p-4 grid gap-2.5 sm:grid-cols-6 items-center">
            <input required placeholder="New Production Name *" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs sm:col-span-2" />
            <input required placeholder="Host / Bride Family *" value={prodForm.clientName} onChange={(e) => setProdForm({ ...prodForm, clientName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Wedding Lawn / Venue" value={prodForm.venue} onChange={(e) => setProdForm({ ...prodForm, venue: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input type="number" placeholder="Budget ₹" value={prodForm.budget} onChange={(e) => setProdForm({ ...prodForm, budget: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="rounded-xl bg-[#09090B] border-0 py-2.5 px-3 text-xs font-bold text-white cursor-pointer">
              + New Production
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

      {/* 2B. OFFERS & DISCOUNTS TAB */}
      {subTab === 'offers' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createOffer({
                name: offerForm.name,
                description: offerForm.description || 'Jay Gurudev Event & Wedding Special Offer',
                discountType: offerForm.discountType,
                discountValue: Number(offerForm.discountValue || 10),
                minimumAmount: Number(offerForm.minimumAmount || 0),
                customerType: 'EVENTS',
              });
              setOfferForm({ name: '', description: '', discountType: 'percentage', discountValue: '15', minimumAmount: '25000' });
              setMsg('Event offer created!');
              onRefresh();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
              <Tag size={15} /> Create Jay Gurudev Event Offer
            </h3>
            <input required placeholder="Offer Title (e.g. Lagan Early Bird 15% Off) *" value={offerForm.name} onChange={(e) => setOfferForm({ ...offerForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <select value={offerForm.discountType} onChange={(e) => setOfferForm({ ...offerForm, discountType: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Discount (₹)</option>
              </select>
              <input required type="number" placeholder="Discount Value" value={offerForm.discountValue} onChange={(e) => setOfferForm({ ...offerForm, discountValue: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <input type="number" placeholder="Minimum Booking Amount ₹" value={offerForm.minimumAmount} onChange={(e) => setOfferForm({ ...offerForm, minimumAmount: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <textarea rows={2} placeholder="Offer Terms (e.g. Valid on Aadiyogi Stage & Cold Pyro combo)" value={offerForm.description} onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Publish Event Offer
            </button>
          </form>

          <div className="lg:col-span-8">
            <ModernDataList
              title={`Active Event Offers & Seasonal Discounts (${eventOffers.length})`}
              subtitle="Apply these offers directly when creating wedding & stage bookings"
              rows={eventOffers}
              getRowId={(o) => o.id}
              searchKeys={(o) => `${o.name} ${o.description || ''}`}
              columns={[
                {
                  key: 'name',
                  label: 'Offer Name',
                  render: (o) => (
                    <div>
                      <p className="font-bold text-[#09090B] m-0">{o.name}</p>
                      <p className="text-[11px] text-zinc-500 m-0">{o.description}</p>
                    </div>
                  ),
                },
                {
                  key: 'disc',
                  label: 'Discount',
                  render: (o) => (
                    <span className="mono-num font-extrabold text-amber-700">
                      {o.discountType === 'flat' ? `₹${Number(o.discountValue).toLocaleString('en-IN')} OFF` : `${Number(o.discountValue)}% OFF`}
                      <span className="block text-[10px] font-normal text-zinc-500">Min ₹{Number(o.minimumAmount || 0).toLocaleString('en-IN')}</span>
                    </span>
                  ),
                },
                {
                  key: 'st',
                  label: 'Status',
                  render: (o) => (
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${(o.status || 'active') === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700'}`}>
                      {o.status || 'active'}
                    </span>
                  ),
                },
                {
                  key: 'act',
                  label: 'Manage',
                  align: 'right',
                  render: (o) => (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          const nextStatus = (o.status || 'active') === 'active' ? 'inactive' : 'active';
                          await adminService.updateOffer(o.id, { status: nextStatus });
                          setMsg(`Offer marked ${nextStatus}`);
                          onRefresh();
                        }}
                        className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"
                      >
                        Toggle
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.deleteOffer(o.id);
                          setMsg('Offer removed');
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

      {/* 3. CUSTOMERS & BOOKINGS + CREW/INVESTMENT ACCOUNTING TAB */}
      {subTab === 'customers' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form onSubmit={handleBook} className="lg:col-span-5 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0">New Event Booking + Crew &amp; P&amp;L</h3>
              <button
                type="button"
                onClick={() => setQuickEmpModal(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-[#F8F5F0] px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"
              >
                <UserPlus size={12} /> + Quick Employee
              </button>
            </div>

            {customers.length > 0 && (
              <select
                value={bookForm.customerId}
                onChange={(e) => {
                  const cid = e.target.value;
                  const c = customers.find((x) => x.id === cid);
                  setBookForm({
                    ...bookForm,
                    customerId: cid,
                    customerName: c?.name || bookForm.customerName,
                    customerPhone: c?.phone || bookForm.customerPhone,
                  });
                }}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold"
              >
                <option value="">Pick Saved Customer (or enter new below)</option>
                {customers.slice(0, 60).map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            )}

            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Customer / Host Name *" value={bookForm.customerName} onChange={(e) => setBookForm({ ...bookForm, customerName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required placeholder="Customer Phone *" value={bookForm.customerPhone} onChange={(e) => setBookForm({ ...bookForm, customerPhone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            {!bookForm.customerId && (
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-600 cursor-pointer">
                <input type="checkbox" checked={bookForm.saveCustomer} onChange={(e) => setBookForm({ ...bookForm, saveCustomer: e.target.checked })} />
                Auto-save new Customer into Customers Directory
              </label>
            )}

            <input placeholder="Wedding Lawn / Hotel Venue" value={bookForm.venue} onChange={(e) => setBookForm({ ...bookForm, venue: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />

            <div className="grid grid-cols-2 gap-2">
              <select
                required
                value={bookForm.catalogItemId}
                onChange={(e) => {
                  const chosen = eventCatalog.find((x) => x.id === e.target.value);
                  setBookForm({
                    ...bookForm,
                    catalogItemId: e.target.value,
                    totalAmount: chosen ? String(Number(chosen.finalPrice || 0)) : bookForm.totalAmount,
                  });
                }}
                className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              >
                <option value="">Select Plan / Stage Setup *</option>
                {eventCatalog.map((ev) => (
                  <option key={ev.id} value={ev.id}>[{ev.categoryName || ev.itemType}] {ev.name} — ₹{Number(ev.finalPrice)}</option>
                ))}
              </select>
              <select value={bookForm.offerId} onChange={(e) => setBookForm({ ...bookForm, offerId: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                <option value="">No Offer Applied</option>
                {eventOffers.filter((o) => (o.status || 'active') === 'active').map((o) => (
                  <option key={o.id} value={o.id}>{o.name} ({o.discountType === 'flat' ? `₹${o.discountValue}` : `${o.discountValue}%`})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input required type="date" value={bookForm.eventDate} onChange={(e) => setBookForm({ ...bookForm, eventDate: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              <input required type="number" placeholder="Total Bill ₹ *" value={bookForm.totalAmount} onChange={(e) => setBookForm({ ...bookForm, totalAmount: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              <input required type="number" placeholder="Advance Paid ₹" value={bookForm.advancePaid} onChange={(e) => setBookForm({ ...bookForm, advancePaid: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
            </div>

            {/* Event Date Employees & Wages Paid */}
            <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#09090B] m-0">
                Assign Event Employees &amp; Pay ({bookingCrew.length})
              </p>
              {bookingCrew.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs bg-white rounded-lg px-2.5 py-1.5 border border-zinc-200">
                  <span><strong>{c.name}</strong> ({c.role})</span>
                  <span className="inline-flex items-center gap-2 mono-num font-bold text-[#09090B]">
                    ₹{Number(c.amountPaid).toLocaleString('en-IN')}
                    <button type="button" onClick={() => setBookingCrew(bookingCrew.filter((_, i) => i !== idx))} className="border-0 bg-transparent text-rose-600 cursor-pointer p-0"><Trash2 size={11} /></button>
                  </span>
                </div>
              ))}
              <div className="grid grid-cols-12 gap-1.5">
                <select
                  value={draftCrew.staffId}
                  onChange={(e) => {
                    const st = staffList.find((x) => x.id === e.target.value);
                    setDraftCrew({ ...draftCrew, staffId: e.target.value, name: st?.name || draftCrew.name, role: st?.designation || draftCrew.role });
                  }}
                  className="col-span-5 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]"
                >
                  <option value="">Pick Employee...</option>
                  {eventStaff.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.designation || s.verticalBusiness || 'Staff'})</option>
                  ))}
                </select>
                <input placeholder="Work / Role" value={draftCrew.role} onChange={(e) => setDraftCrew({ ...draftCrew, role: e.target.value })} className="col-span-3 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                <input type="number" placeholder="Paid ₹" value={draftCrew.amountPaid} onChange={(e) => setDraftCrew({ ...draftCrew, amountPaid: e.target.value })} className="col-span-2 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                <button
                  type="button"
                  onClick={() => {
                    if (!draftCrew.name.trim()) return;
                    setBookingCrew([...bookingCrew, { staffId: draftCrew.staffId || undefined, name: draftCrew.name.trim(), role: draftCrew.role || 'Event Crew', amountPaid: Number(draftCrew.amountPaid || 0) }]);
                    setDraftCrew({ staffId: '', name: '', role: 'Stage & Cold Pyro Crew', amountPaid: '1200' });
                  }}
                  className="col-span-2 rounded-lg bg-[#09090B] border-0 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                >
                  + Add
                </button>
              </div>
              {!draftCrew.staffId && (
                <input placeholder="Or type external crew member name..." value={draftCrew.name} onChange={(e) => setDraftCrew({ ...draftCrew, name: e.target.value })} className="w-full rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
              )}
            </div>

            {/* Event Investment & Travel / Ghumnai Expenses */}
            <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#09090B] m-0">
                Investment, Material &amp; Travel / Ghumnai Costs ({bookingInvestments.length})
              </p>
              {bookingInvestments.map((m, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs bg-white rounded-lg px-2.5 py-1.5 border border-zinc-200">
                  <span><strong>{m.category}</strong>: {m.description}</span>
                  <span className="inline-flex items-center gap-2 mono-num font-bold text-rose-700">
                    ₹{Number(m.amount).toLocaleString('en-IN')}
                    <button type="button" onClick={() => setBookingInvestments(bookingInvestments.filter((_, i) => i !== idx))} className="border-0 bg-transparent text-rose-600 cursor-pointer p-0"><Trash2 size={11} /></button>
                  </span>
                </div>
              ))}
              <div className="grid grid-cols-12 gap-1.5">
                <select value={draftInvest.category} onChange={(e) => setDraftInvest({ ...draftInvest, category: e.target.value })} className="col-span-4 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]">
                  <option value="Travel / Ghumnai Tour">Travel / Ghumnai</option>
                  <option value="Material & Decor">Material / Decor</option>
                  <option value="Pyro / Fog Refill">Pyro / Fog Refill</option>
                  <option value="Food & Stay">Food &amp; Stay</option>
                </select>
                <input placeholder="Details (e.g. Fuel/Toll)" value={draftInvest.description} onChange={(e) => setDraftInvest({ ...draftInvest, description: e.target.value })} className="col-span-4 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                <input type="number" placeholder="₹" value={draftInvest.amount} onChange={(e) => setDraftInvest({ ...draftInvest, amount: e.target.value })} className="col-span-2 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                <button
                  type="button"
                  onClick={() => {
                    if (!draftInvest.amount) return;
                    setBookingInvestments([...bookingInvestments, { category: draftInvest.category, description: draftInvest.description || draftInvest.category, amount: Number(draftInvest.amount || 0) }]);
                    setDraftInvest({ ...draftInvest, description: '', amount: '' });
                  }}
                  className="col-span-2 rounded-lg bg-[#09090B] border-0 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                >
                  + Add
                </button>
              </div>
            </div>

            {(() => {
              const bill = Number(bookForm.totalAmount || 0);
              const crewTot = bookingCrew.reduce((s, c) => s + Number(c.amountPaid || 0), 0);
              const invTot = bookingInvestments.reduce((s, m) => s + Number(m.amount || 0), 0);
              const estProfit = bill - crewTot - invTot;
              return (
                <div className="rounded-xl bg-[#09090B] text-white p-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div><span className="text-zinc-400 block">Crew Paid</span><strong className="mono-num">₹{crewTot.toLocaleString('en-IN')}</strong></div>
                  <div><span className="text-zinc-400 block">Invest + Travel</span><strong className="mono-num">₹{invTot.toLocaleString('en-IN')}</strong></div>
                  <div><span className="text-zinc-400 block">Est. Net Profit</span><strong className={`mono-num ${estProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>₹{estProfit.toLocaleString('en-IN')}</strong></div>
                </div>
              );
            })()}

            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Confirm Event Booking &amp; Save Accounting
            </button>
          </form>

          <div className="lg:col-span-7">
            <ModernDataList
              title="Event Bookings, Crew Wages & Profit Ledger"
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
                  label: 'Host, Date & Crew',
                  render: (eb) => {
                    const crewArr = Array.isArray(eb.crewAssignments) ? eb.crewAssignments : [];
                    return (
                      <div>
                        <p className="font-bold text-[#09090B] m-0">{eb.bookingNumber} • {eb.customerName} ({eb.customerPhone})</p>
                        <p className="text-[11px] text-zinc-500 m-0">{eb.itemName} • {eb.eventDate} • {eb.venue}</p>
                        {crewArr.length > 0 && (
                          <p className="text-[10.5px] font-semibold text-indigo-700 m-0 mt-0.5">
                            Crew ({crewArr.length}): {crewArr.map((c: any) => `${c.name} (₹${c.amountPaid || 0})`).join(', ')}
                          </p>
                        )}
                      </div>
                    );
                  },
                },
                {
                  key: 'pay',
                  label: 'Bill / Expense / Profit',
                  align: 'right',
                  render: (eb) => {
                    const exp = Number(eb.expensesTotal || 0);
                    const net = Number(eb.netProfit ?? Number(eb.totalAmount || 0) - exp);
                    return (
                      <div className="text-right">
                        <p className="mono-num font-bold text-[#09090B] m-0">₹{Number(eb.totalAmount).toLocaleString('en-IN')} <span className="text-[10px] text-zinc-500">(Bal ₹{Number(eb.balanceAmount).toLocaleString('en-IN')})</span></p>
                        <p className="mono-num text-[10.5px] font-semibold text-rose-600 m-0">Exp ₹{exp.toLocaleString('en-IN')}</p>
                        <p className="mono-num text-[10.5px] font-extrabold text-emerald-700 m-0">Net Profit ₹{net.toLocaleString('en-IN')}</p>
                      </div>
                    );
                  },
                },
                {
                  key: 'act',
                  label: 'Manage',
                  align: 'right',
                  render: (eb) => (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openOpsModal(eb)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-[#F8F5F0] px-2 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"
                      >
                        <Edit3 size={11} /> Crew &amp; P&amp;L
                      </button>
                      {Number(eb.balanceAmount) > 0 ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await verticalsService.updateEventBooking(eb.id, { advancePaid: Number(eb.totalAmount), status: 'SETTLED' });
                            setMsg(`Marked ${eb.bookingNumber} settled`);
                            onRefresh();
                          }}
                          className="rounded-lg border-0 bg-[#09090B] px-2 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                        >
                          Settle
                        </button>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">SETTLED</span>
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
      {/* Modal: Edit Crew Assignment, Investment & Travel (Ghumnai) Accounting */}
      <ModernModal
        open={Boolean(opsModalBooking)}
        onClose={() => setOpsModalBooking(null)}
        title={`Crew & Expense P&L — ${opsModalBooking?.bookingNumber || ''}`}
        subtitle={`${opsModalBooking?.customerName || ''} • ${opsModalBooking?.eventDate || ''} • ${opsModalBooking?.venue || ''}`}
        maxWidth="max-w-2xl"
      >
        {opsModalBooking && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const crewTot = opsCrewList.reduce((s, c) => s + Number(c.amountPaid || 0), 0);
              const invTot = opsInvestList.reduce((s, m) => s + Number(m.amount || 0), 0);
              await verticalsOpsService.updateEventBookingOps(opsModalBooking.id, {
                totalAmount: Number(opsTotalAmount || 0),
                advancePaid: Number(opsAdvancePaid || 0),
                crewAssignments: opsCrewList,
                materialUsage: opsInvestList,
                expensesTotal: crewTot + invTot,
                status: opsStatus,
                notes: opsNotes,
              });
              setOpsModalBooking(null);
              setMsg(`Updated crew wages & net profit for ${opsModalBooking.bookingNumber}!`);
              onRefresh();
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold text-zinc-500 mb-0.5">Total Event Bill ₹</label>
                <input type="number" value={opsTotalAmount} onChange={(e) => setOpsTotalAmount(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-bold" />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-zinc-500 mb-0.5">Advance / Paid ₹</label>
                <input type="number" value={opsAdvancePaid} onChange={(e) => setOpsAdvancePaid(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-bold" />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-zinc-500 mb-0.5">Status</label>
                <select value={opsStatus} onChange={(e) => setOpsStatus(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-bold">
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="SETTLED">SETTLED</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#09090B]">Event Employees on {opsModalBooking.eventDate} ({opsCrewList.length})</span>
                <button
                  type="button"
                  onClick={() => setOpsCrewList([...opsCrewList, { name: eventStaff[0]?.name || 'Stage Crew', role: eventStaff[0]?.designation || 'Setup & Pyro', amountPaid: 1000 }])}
                  className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                >
                  + Add Employee Row
                </button>
              </div>
              {opsCrewList.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                  <select
                    value={row.staffId || ''}
                    onChange={(e) => {
                      const st = staffList.find((x) => x.id === e.target.value);
                      const next = [...opsCrewList];
                      next[idx] = { ...next[idx], staffId: e.target.value, name: st?.name || next[idx].name, role: st?.designation || next[idx].role };
                      setOpsCrewList(next);
                    }}
                    className="col-span-4 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]"
                  >
                    <option value="">{row.name || 'Pick Employee'}</option>
                    {eventStaff.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <input placeholder="Work / Role" value={row.role} onChange={(e) => { const next = [...opsCrewList]; next[idx].role = e.target.value; setOpsCrewList(next); }} className="col-span-4 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                  <input type="number" placeholder="Paid ₹" value={row.amountPaid} onChange={(e) => { const next = [...opsCrewList]; next[idx].amountPaid = Number(e.target.value || 0); setOpsCrewList(next); }} className="col-span-3 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px] font-bold" />
                  <button type="button" onClick={() => setOpsCrewList(opsCrewList.filter((_, i) => i !== idx))} className="col-span-1 border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#09090B]">Investment, Material &amp; Travel / Ghumnai ({opsInvestList.length})</span>
                <button
                  type="button"
                  onClick={() => setOpsInvestList([...opsInvestList, { category: 'Travel / Ghumnai Tour', description: '', amount: 0 }])}
                  className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                >
                  + Add Expense Row
                </button>
              </div>
              {opsInvestList.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                  <select value={row.category} onChange={(e) => { const next = [...opsInvestList]; next[idx].category = e.target.value; setOpsInvestList(next); }} className="col-span-4 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]">
                    <option value="Travel / Ghumnai Tour">Travel / Ghumnai</option>
                    <option value="Material & Decor">Material &amp; Decor</option>
                    <option value="Pyro / Fog Refill">Pyro / Fog Refill</option>
                    <option value="Food & Stay">Food &amp; Stay</option>
                  </select>
                  <input placeholder="Details" value={row.description} onChange={(e) => { const next = [...opsInvestList]; next[idx].description = e.target.value; setOpsInvestList(next); }} className="col-span-4 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px]" />
                  <input type="number" placeholder="Cost ₹" value={row.amount} onChange={(e) => { const next = [...opsInvestList]; next[idx].amount = Number(e.target.value || 0); setOpsInvestList(next); }} className="col-span-3 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px] font-bold" />
                  <button type="button" onClick={() => setOpsInvestList(opsInvestList.filter((_, i) => i !== idx))} className="col-span-1 border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>

            {(() => {
              const tot = Number(opsTotalAmount || 0);
              const crewSum = opsCrewList.reduce((s, c) => s + Number(c.amountPaid || 0), 0);
              const invSum = opsInvestList.reduce((s, m) => s + Number(m.amount || 0), 0);
              const net = tot - crewSum - invSum;
              return (
                <div className="rounded-xl bg-[#09090B] text-white p-3.5 grid grid-cols-4 gap-2 text-center text-xs">
                  <div><span className="text-[10px] text-zinc-400 block">Bill Total</span><strong className="mono-num">₹{tot.toLocaleString('en-IN')}</strong></div>
                  <div><span className="text-[10px] text-zinc-400 block">Crew Paid</span><strong className="mono-num">₹{crewSum.toLocaleString('en-IN')}</strong></div>
                  <div><span className="text-[10px] text-zinc-400 block">Invest/Travel</span><strong className="mono-num">₹{invSum.toLocaleString('en-IN')}</strong></div>
                  <div><span className="text-[10px] text-zinc-400 block">Net Profit</span><strong className={`mono-num ${net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>₹{net.toLocaleString('en-IN')}</strong></div>
                </div>
              );
            })()}

            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Save Crew Wages, Expenses &amp; Net Profit
            </button>
          </form>
        )}
      </ModernModal>

      {/* Quick Create Event Employee Modal */}
      <ModernModal open={quickEmpModal} onClose={() => setQuickEmpModal(false)} title="Quick Add Event Employee / Crew" maxWidth="max-w-md">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminService.createStaff({
              name: quickEmp.name,
              phone: quickEmp.phone,
              designation: quickEmp.designation,
              verticalBusiness: 'EVENTS',
              salary: Number(quickEmp.salary || 15000),
              status: 'ACTIVE',
            });
            setQuickEmpModal(false);
            setQuickEmp({ name: '', phone: '', designation: 'Event Rigging & Pyro Crew', salary: '15000' });
            setMsg('Event Employee added to Events HR & Crew!');
            onRefresh();
          }}
          className="space-y-3"
        >
          <input required placeholder="Employee Full Name *" value={quickEmp.name} onChange={(e) => setQuickEmp({ ...quickEmp, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <input required placeholder="Phone *" value={quickEmp.phone} onChange={(e) => setQuickEmp({ ...quickEmp, phone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <input placeholder="Role / Work (e.g. Pyro Technician, Stage Erector)" value={quickEmp.designation} onChange={(e) => setQuickEmp({ ...quickEmp, designation: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <input type="number" placeholder="Base Salary ₹" value={quickEmp.salary} onChange={(e) => setQuickEmp({ ...quickEmp, salary: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
            Save Event Employee
          </button>
        </form>
      </ModernModal>
    </div>
  );
}
