'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Edit3,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Youtube,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';
import { PriceCutDisplay } from '@/components/shell/PriceCutDisplay';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export type EventTabKey =
  | 'events-dashboard'
  | 'events-catalog'
  | 'events-packages'
  | 'events-bookings'
  | 'events-gallery';

interface Props {
  activeTab: EventTabKey;
  onSelectTab: (next: EventTabKey) => void;
  catalog: any[];
  bookings: any[];
  productions: any[];
  eventMedia: any[];
  onRefresh: () => Promise<void>;
  setMsg: (m: string) => void;
}

const inputCls =
  'w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white';
const btnPrimaryCls =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800';

const EVENT_CATEGORIES = [
  { code: 'STAGE_DECORATION', label: 'Stage Decoration & Setup' },
  { code: 'BRIDAL_ENTRY', label: 'Royal Bridal & Groom Entry' },
  { code: 'VEDIC_MANDAP', label: 'Vedic & Crystal Mandap' },
  { code: 'DJ_CONCERT', label: 'DJ & Concert Audio Rig' },
  { code: 'LIGHTING_SFX', label: 'Cold Pyro, Fog & DMX Lighting' },
  { code: 'GATE_RECEPTION', label: 'Welcome Gate & Reception' },
  { code: 'COMPLETE_COMBO', label: 'All-Inclusive Event Combo' },
];

function toYoutubeEmbed(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.includes('/shorts/')) {
        const id = u.pathname.split('/shorts/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (u.pathname.includes('/embed/')) return url.trim();
    }
  } catch {
    return null;
  }
  return null;
}

export function AdminEventsWorkspace({
  activeTab,
  onSelectTab,
  catalog,
  bookings,
  productions,
  eventMedia,
  onRefresh,
  setMsg,
}: Props) {
  const [savingForm, setSavingForm] = useState(false);
  const [formError, setFormError] = useState('');
  const { deleteTarget, setDeleteTarget, deleteError, deleting, confirmDelete, runAction } = useCrudRunner(
    setMsg,
    onRefresh,
  );

  function promptBulkDelete<T extends { id: string }>(
    label: string,
    selectedRows: T[],
    clearSelection: () => void,
    deleteOne: (id: string) => Promise<unknown>,
  ) {
    if (selectedRows.length === 0) return;
    setDeleteTarget({
      title: `Delete ${selectedRows.length} Selected ${label}?`,
      description: `This will permanently delete ${selectedRows.length} ${label.toLowerCase()} from the database.`,
      onConfirm: async () => {
        await Promise.all(selectedRows.map((row) => deleteOne(row.id)));
        clearSelection();
        setMsg(`Deleted ${selectedRows.length} ${label.toLowerCase()}.`);
      },
    });
  }

  const eventItems = useMemo(() => catalog.filter((c) => String(c.itemType || 'EVENT').toUpperCase() !== 'PACKAGE'), [catalog]);
  const eventPackages = useMemo(() => catalog.filter((c) => String(c.itemType || '').toUpperCase() === 'PACKAGE'), [catalog]);
  const activeEventsCount = useMemo(
    () => catalog.filter((c) => String(c.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length,
    [catalog],
  );
  const inactiveEventsCount = Math.max(0, catalog.length - activeEventsCount);

  // ── 1. CREATE / EDIT EVENT OR PACKAGE STATE ────────────────────────────────
  const [viewEvent, setViewEvent] = useState<any | null>(null);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState<{
    id: string;
    itemType: 'EVENT' | 'PACKAGE';
    name: string;
    category: string;
    categoryName: string;
    description: string;
    features: string[];
    rate: string;
    discount: string;
    showPrice: boolean;
    imageUrl: string;
    status: string;
    setupTime: string;
    crewSize: string;
    advanceRequired: string;
    includedServiceIds: string[];
  }>({
    id: '',
    itemType: 'EVENT',
    name: '',
    category: 'STAGE_DECORATION',
    categoryName: 'Stage Decoration & Setup',
    description: '',
    features: [],
    rate: '',
    discount: '',
    showPrice: true,
    imageUrl: '',
    status: 'ACTIVE',
    setupTime: '4-6 Hours',
    crewSize: '6 Crew Members',
    advanceRequired: '40% Advance',
    includedServiceIds: [],
  });

  const rateNum = Math.max(0, Number(eventForm.rate || 0));
  const discountNum = Math.max(0, Math.min(rateNum || Number(eventForm.discount || 0), Number(eventForm.discount || 0)));
  const finalPricePreview = Math.max(0, rateNum - discountNum);

  function openNewEventModal(type: 'EVENT' | 'PACKAGE' = 'EVENT') {
    setFormError('');
    setEventForm({
      id: '',
      itemType: type,
      name: '',
      category: type === 'PACKAGE' ? 'COMPLETE_COMBO' : 'STAGE_DECORATION',
      categoryName: type === 'PACKAGE' ? 'All-Inclusive Event Combo' : 'Stage Decoration & Setup',
      description: '',
      features: [],
      rate: '',
      discount: '',
      showPrice: true,
      imageUrl: '',
      status: 'ACTIVE',
      setupTime: type === 'PACKAGE' ? '8-10 Hours' : '4-6 Hours',
      crewSize: type === 'PACKAGE' ? '10+ Crew Members' : '6 Crew Members',
      advanceRequired: '40% Advance',
      includedServiceIds: [],
    });
    setEventModalOpen(true);
  }

  function openEditEventModal(ev: any) {
    setFormError('');
    setEventForm({
      id: ev.id,
      itemType: String(ev.itemType || 'EVENT').toUpperCase() === 'PACKAGE' ? 'PACKAGE' : 'EVENT',
      name: ev.name || '',
      category: ev.category || 'STAGE_DECORATION',
      categoryName: ev.categoryName || 'Stage Decoration & Setup',
      description: ev.description || '',
      features: Array.isArray(ev.features) ? ev.features : [],
      rate: Number(ev.rate || 0) > 0 ? String(Number(ev.rate)) : '',
      discount: Number(ev.discount || 0) > 0 ? String(Number(ev.discount)) : '',
      showPrice: ev.showPrice !== false,
      imageUrl: ev.imageUrl || '',
      status: String(ev.status || 'ACTIVE').toUpperCase(),
      setupTime: ev.setupTime || '4-6 Hours',
      crewSize: ev.crewSize || '6 Crew Members',
      advanceRequired: ev.advanceRequired || '40% Advance',
      includedServiceIds: Array.isArray(ev.includedServiceIds)
        ? ev.includedServiceIds
        : Array.isArray(ev.includedServices)
          ? ev.includedServices.map((s: any) => s.id).filter(Boolean)
          : [],
    });
    setEventModalOpen(true);
  }

  async function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!eventForm.name.trim()) {
      setFormError('Event Name is required.');
      return;
    }
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        itemType: eventForm.itemType,
        name: eventForm.name.trim(),
        category: eventForm.category,
        categoryName: eventForm.categoryName.trim() || 'Stage Decoration & Setup',
        description: eventForm.description,
        features: eventForm.features,
        rate: rateNum,
        discount: discountNum,
        finalPrice: finalPricePreview,
        showPrice: eventForm.showPrice,
        imageUrl: eventForm.imageUrl,
        status: eventForm.status,
        setupTime: eventForm.setupTime,
        crewSize: eventForm.crewSize,
        advanceRequired: eventForm.advanceRequired,
        includedServiceIds: eventForm.includedServiceIds,
      };
      if (eventForm.id) {
        await verticalsService.updateEventCatalogItem(eventForm.id, payload);
        setMsg(`Updated "${payload.name}".`);
      } else {
        await verticalsService.createEventCatalogItem(payload);
        setMsg(`Created "${payload.name}".`);
      }
      setEventModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save event';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 2. EVENT BOOKINGS STATE ────────────────────────────────────────────────
  const [viewBooking, setViewBooking] = useState<any | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    id: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    catalogItemId: '',
    itemName: '',
    eventDate: new Date().toISOString().slice(0, 10),
    venue: '',
    totalAmount: '',
    advancePaid: '',
    paymentMode: 'CASH',
    status: 'CONFIRMED',
  });

  function openNewBookingModal(presetCatalog?: any) {
    setFormError('');
    setBookingForm({
      id: '',
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      catalogItemId: presetCatalog?.id || '',
      itemName: presetCatalog?.name || '',
      eventDate: new Date().toISOString().slice(0, 10),
      venue: '',
      totalAmount: presetCatalog ? String(Number(presetCatalog.finalPrice || presetCatalog.rate || 0)) : '',
      advancePaid: '',
      paymentMode: 'CASH',
      status: 'CONFIRMED',
    });
    setBookingModalOpen(true);
  }

  function openEditBookingModal(b: any) {
    setFormError('');
    setBookingForm({
      id: b.id,
      customerName: b.customerName || '',
      customerPhone: b.customerPhone || '',
      customerEmail: b.customerEmail || '',
      catalogItemId: b.catalogItemId || '',
      itemName: b.itemName || '',
      eventDate: b.eventDate ? String(b.eventDate).slice(0, 10) : new Date().toISOString().slice(0, 10),
      venue: b.venue || '',
      totalAmount: String(Number(b.totalAmount || 0)),
      advancePaid: String(Number(b.advancePaid || 0)),
      paymentMode: b.paymentMode || 'CASH',
      status: b.status || 'CONFIRMED',
    });
    setBookingModalOpen(true);
  }

  async function handleSaveBooking(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        customerName: bookingForm.customerName.trim(),
        customerPhone: bookingForm.customerPhone.trim(),
        customerEmail: bookingForm.customerEmail.trim(),
        catalogItemId: bookingForm.catalogItemId || undefined,
        itemName: bookingForm.itemName.trim() || 'Event Booking',
        eventDate: bookingForm.eventDate,
        venue: bookingForm.venue.trim() || 'Varanasi Venue',
        totalAmount: Number(bookingForm.totalAmount || 0),
        advancePaid: Number(bookingForm.advancePaid || 0),
        paymentMode: bookingForm.paymentMode,
        status: bookingForm.status,
      };
      if (bookingForm.id) {
        await verticalsService.updateEventBooking(bookingForm.id, payload);
        setMsg(`Updated booking for ${payload.customerName}.`);
      } else {
        await verticalsService.bookEvent(payload);
        setMsg(`Created booking for ${payload.customerName}.`);
      }
      setBookingModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      const m = err?.message || 'Unable to save booking';
      setFormError(m);
      setMsg(m);
    } finally {
      setSavingForm(false);
    }
  }

  // ── 3. EVENT GALLERY STATE ─────────────────────────────────────────────────
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaForm, setMediaForm] = useState({
    mediaType: 'PHOTO' as 'PHOTO' | 'YOUTUBE',
    title: '',
    category: 'Stage Entry',
    url: '',
    notes: '',
  });

  async function handleMediaUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    setUploadingMedia(true);
    try {
      const res: any = await adminService.uploadMediaFile(file, 'jay-gurudev-events');
      const uploadedUrl = res?.url || res?.data?.url || '';
      if (!uploadedUrl) throw new Error('Cloud upload did not return a URL');
      setMediaForm((prev) => ({
        ...prev,
        url: uploadedUrl,
        title: prev.title || file.name.replace(/\.[^.]+$/, ''),
      }));
      setMsg('Photo uploaded to Cloud.');
    } catch (err: any) {
      setFormError(err?.message || 'Cloud upload failed');
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  }

  async function handleSaveMedia(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      await verticalsService.addEventMedia(mediaForm);
      setMsg(`Added "${mediaForm.title}" to Event Gallery.`);
      setMediaModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to add gallery item');
    } finally {
      setSavingForm(false);
    }
  }

  function renderCatalogTable(rows: any[], type: 'EVENT' | 'PACKAGE') {
    const title = type === 'PACKAGE' ? 'Event Combo Packages' : 'Events, Stages & Setups';
    return (
      <ModernDataList
        title={title}
        rows={rows}
        getRowId={(ev) => ev.id}
        onViewRow={(ev) => setViewEvent(ev)}
        onBulkDelete={(selected, clear) => promptBulkDelete(title, selected, clear, verticalsService.deleteEventCatalogItem)}
        searchKeys={(ev) =>
          `${ev.name} ${ev.categoryName || ''} ${ev.description || ''} ${(ev.features || []).join(' ')}`
        }
        filterOptions={[
          { value: 'ACTIVE', label: 'Active' },
          { value: 'INACTIVE', label: 'Inactive' },
        ]}
        getFilterValue={(ev) => String(ev.status || 'ACTIVE').toUpperCase()}
        headerRight={
          <button type="button" onClick={() => openNewEventModal(type)} className={btnPrimaryCls}>
            <Plus size={14} /> {type === 'PACKAGE' ? 'Create Event Package' : 'Create Event'}
          </button>
        }
        columns={[
          {
            key: 'image',
            label: 'Image',
            render: (ev) =>
              ev.imageUrl ? (
                <img src={ev.imageUrl} alt={ev.name} className="h-12 w-14 rounded-xl border border-zinc-200 object-cover shrink-0" />
              ) : (
                <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-indigo-50 text-indigo-700">
                  {type === 'PACKAGE' ? <Layers size={18} /> : <Sparkles size={18} />}
                </div>
              ),
          },
          {
            key: 'name',
            label: 'Event Name & Category',
            sortValue: (ev) => ev.name,
            render: (ev) => (
              <div className="min-w-[230px] sm:min-w-[300px] max-w-[420px]">
                <div className="font-extrabold text-[13.5px] leading-snug text-[#09090B]">{ev.name}</div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                    {ev.categoryName || ev.category || 'Event'}
                  </span>
                  {Array.isArray(ev.features) && ev.features.length > 0 && (
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
                      {ev.features.length} feature{ev.features.length === 1 ? '' : 's'}
                    </span>
                  )}
                </div>
              </div>
            ),
          },
          {
            key: 'price',
            label: 'Rate • Discount • Final Pay',
            align: 'right',
            sortValue: (ev) => Number(ev.finalPrice || ev.rate || 0),
            render: (ev) => {
              const rate = Number(ev.rate || 0);
              const finalP = Number(ev.finalPrice || 0);
              if (ev.showPrice === false || (rate <= 0 && finalP <= 0)) {
                return <span className="text-[11px] font-bold text-zinc-500">Custom Quote</span>;
              }
              return (
                <PriceCutDisplay
                  price={rate}
                  discountPrice={finalP > 0 && finalP < rate ? finalP : 0}
                  align="right"
                  size="sm"
                />
              );
            },
          },
          {
            key: 'status',
            label: 'Status',
            render: (ev) => (
              <select
                value={String(ev.status || 'ACTIVE').toUpperCase()}
                onChange={(e) => {
                  const nextStatus = e.target.value;
                  void runAction(async () => {
                    await verticalsService.updateEventCatalogItem(ev.id, { status: nextStatus });
                    return `"${ev.name}" marked ${nextStatus}.`;
                  });
                }}
                className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            ),
          },
          {
            key: 'actions',
            label: 'Manage',
            align: 'right',
            render: (ev) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditEventModal(ev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                >
                  <Edit3 size={11} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({
                      title: `Delete "${ev.name}"?`,
                      description: 'Are you sure you want to delete this event item from Jay Gurudev Events?',
                      onConfirm: async () => {
                        await verticalsService.deleteEventCatalogItem(ev.id);
                        setMsg(`Deleted "${ev.name}".`);
                      },
                    })
                  }
                  className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                  title="Delete Event"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ),
          },
        ]}
      />
    );
  }

  const totalBookingValue = bookings.reduce((s, b) => s + Number(b.totalAmount || 0), 0);
  const totalBookingPaid = bookings.reduce((s, b) => s + Number(b.advancePaid || 0), 0);
  const totalBookingDue = bookings.reduce((s, b) => s + Number(b.balanceAmount || 0), 0);

  return (
    <div className="space-y-4">
      {/* 1. EVENTS DASHBOARD */}
      {activeTab === 'events-dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Total Events', value: eventItems.length, sub: `${activeEventsCount} Active • ${inactiveEventsCount} Inactive`, tab: 'events-catalog' as EventTabKey },
              { label: 'Event Packages', value: eventPackages.length, sub: 'Combo setups', tab: 'events-packages' as EventTabKey },
              { label: 'Total Bookings', value: bookings.length, sub: `${productions.length} productions`, tab: 'events-bookings' as EventTabKey },
              { label: 'Advance Collected', value: `₹${totalBookingPaid.toLocaleString('en-IN')}`, sub: `Total ₹${totalBookingValue.toLocaleString('en-IN')}`, tab: 'events-bookings' as EventTabKey },
              { label: 'Pending Balance', value: `₹${totalBookingDue.toLocaleString('en-IN')}`, sub: 'Due at venue', tab: 'events-bookings' as EventTabKey },
              { label: 'Event Gallery', value: eventMedia.length, sub: 'Photos & YouTube', tab: 'events-gallery' as EventTabKey },
            ].map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => onSelectTab(k.tab)}
                className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-left cursor-pointer hover:border-indigo-400 transition"
              >
                <span className="text-[10px] font-bold uppercase text-slate-500">{k.label}</span>
                <p className="mono-num mt-1 text-lg font-extrabold text-[#0F172A] m-0">{k.value}</p>
                <span className="mt-0.5 block text-[10.5px] text-slate-500">{k.sub}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => openNewEventModal('EVENT')} className={btnPrimaryCls}>
              <Plus size={14} /> Create Event
            </button>
            <button type="button" onClick={() => openNewEventModal('PACKAGE')} className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 cursor-pointer hover:bg-indigo-100">
              <Layers size={14} /> Create Combo Package
            </button>
            <button type="button" onClick={() => openNewBookingModal()} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100">
              <Calendar size={14} /> + New Booking
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] m-0">Events &amp; Packages Showcase</h3>
                <button type="button" onClick={() => onSelectTab('events-catalog')} className="border-0 bg-transparent text-xs font-bold text-indigo-600 cursor-pointer">
                  Manage All ({catalog.length}) →
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {catalog.length === 0 ? (
                  <p className="text-xs text-slate-500">No events created yet.</p>
                ) : (
                  catalog.slice(0, 6).map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {ev.imageUrl && (
                          <img src={ev.imageUrl} alt={ev.name} className="h-10 w-12 rounded-lg object-cover border border-zinc-200 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-[#09090B] truncate">{ev.name}</div>
                          <div className="text-[10.5px] text-slate-500 truncate">{ev.categoryName || ev.itemType}</div>
                        </div>
                      </div>
                      <PriceCutDisplay
                        price={ev.rate}
                        discountPrice={Number(ev.finalPrice) > 0 && Number(ev.finalPrice) < Number(ev.rate) ? ev.finalPrice : 0}
                        align="right"
                        size="xs"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] m-0">Recent Event Bookings</h3>
                <button type="button" onClick={() => onSelectTab('events-bookings')} className="border-0 bg-transparent text-xs font-bold text-indigo-600 cursor-pointer">
                  View All ({bookings.length}) →
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {bookings.length === 0 ? (
                  <p className="text-xs text-slate-500">No bookings yet.</p>
                ) : (
                  bookings.slice(0, 6).map((b) => (
                    <div key={b.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-[#09090B] truncate">{b.customerName} • {b.itemName}</div>
                        <div className="text-[10.5px] text-slate-500 truncate">{b.eventDate} • {b.venue}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="mono-num font-bold text-emerald-700">Paid ₹{Number(b.advancePaid || 0).toLocaleString('en-IN')}</div>
                        {Number(b.balanceAmount || 0) > 0 && (
                          <div className="mono-num text-[10px] font-bold text-rose-600">Due ₹{Number(b.balanceAmount).toLocaleString('en-IN')}</div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. EVENTS CATALOG LIST (FULL CRUD) */}
      {activeTab === 'events-catalog' && renderCatalogTable(eventItems, 'EVENT')}

      {/* 3. EVENT PACKAGES LIST */}
      {activeTab === 'events-packages' && renderCatalogTable(eventPackages, 'PACKAGE')}

      {/* 4. EVENT BOOKINGS & PAYMENTS */}
      {activeTab === 'events-bookings' && (
        <ModernDataList
          title="Event Bookings & Payments"
          rows={bookings}
          getRowId={(b) => b.id}
          onViewRow={(b) => setViewBooking(b)}
          onBulkDelete={(selected, clear) => promptBulkDelete('Event Bookings', selected, clear, verticalsService.deleteEventBooking)}
          searchKeys={(b) => `${b.bookingNumber || ''} ${b.customerName} ${b.customerPhone} ${b.itemName} ${b.venue || ''}`}
          filterOptions={[
            { value: 'CONFIRMED', label: 'Confirmed' },
            { value: 'IN_PROGRESS', label: 'In Progress' },
            { value: 'COMPLETED', label: 'Completed' },
            { value: 'CANCELLED', label: 'Cancelled' },
          ]}
          getFilterValue={(b) => String(b.status || 'CONFIRMED').toUpperCase()}
          headerRight={
            <button type="button" onClick={() => openNewBookingModal()} className={btnPrimaryCls}>
              <Plus size={14} /> Add Event Booking
            </button>
          }
          columns={[
            {
              key: 'customer',
              label: 'Client & Event',
              sortValue: (b) => b.customerName,
              render: (b) => (
                <div className="min-w-[220px]">
                  <div className="font-bold text-[#09090B]">{b.customerName} ({b.customerPhone})</div>
                  <div className="text-[11px] font-semibold text-indigo-700 mt-0.5">{b.itemName}</div>
                </div>
              ),
            },
            {
              key: 'date',
              label: 'Date & Venue',
              sortValue: (b) => b.eventDate || '',
              render: (b) => (
                <div className="text-xs">
                  <div className="font-bold text-[#09090B]">{b.eventDate || 'TBD'}</div>
                  <div className="text-[11px] text-zinc-500">{b.venue || 'Varanasi'}</div>
                </div>
              ),
            },
            {
              key: 'amt',
              label: 'Advance / Due',
              align: 'right',
              sortValue: (b) => Number(b.totalAmount || 0),
              render: (b) => (
                <div className="text-right">
                  <div className="mono-num font-bold text-[#09090B]">
                    ₹{Number(b.advancePaid || 0).toLocaleString('en-IN')} / ₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}
                  </div>
                  {Number(b.balanceAmount || 0) > 0 && (
                    <div className="mono-num text-[10.5px] font-bold text-rose-600">Due: ₹{Number(b.balanceAmount).toLocaleString('en-IN')}</div>
                  )}
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (b) => (
                <select
                  value={String(b.status || 'CONFIRMED').toUpperCase()}
                  onChange={(e) => {
                    const nextStatus = e.target.value;
                    void runAction(async () => {
                      await verticalsService.updateEventBooking(b.id, { status: nextStatus });
                      return `Booking marked ${nextStatus}.`;
                    });
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                >
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (b) => (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditBookingModal(b)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                  >
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Booking "${b.customerName}"?`,
                        description: 'Remove this event booking permanently?',
                        onConfirm: async () => {
                          await verticalsService.deleteEventBooking(b.id);
                          setMsg(`Deleted booking for ${b.customerName}`);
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

      {/* 5. EVENT GALLERY */}
      {activeTab === 'events-gallery' && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#0F172A] m-0">Jay Gurudev Event Gallery</h3>
              <p className="text-xs text-zinc-500 m-0">Upload stage &amp; bridal entry photos to Cloud or attach YouTube showcase links.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormError('');
                setMediaForm({ mediaType: 'PHOTO', title: '', category: 'Stage Entry', url: '', notes: '' });
                setMediaModalOpen(true);
              }}
              className={btnPrimaryCls}
            >
              <Plus size={14} /> Add Photo / YouTube
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {eventMedia.map((m) => {
              const embed = m.mediaType === 'YOUTUBE' ? toYoutubeEmbed(m.url) : null;
              return (
                <div key={m.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 flex flex-col justify-between">
                  <div className="aspect-video w-full bg-black overflow-hidden">
                    {embed ? (
                      <iframe src={embed} title={m.title} className="w-full h-full border-0" allowFullScreen />
                    ) : (
                      <img src={m.url} alt={m.title} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="p-3 flex items-center justify-between gap-2 bg-white">
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-[#09090B] truncate">{m.title}</div>
                      <div className="text-[10.5px] text-zinc-500">{m.category || 'Stage Setup'}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          title: `Delete "${m.title}"?`,
                          description: 'Remove this photo/video from Event Gallery?',
                          onConfirm: async () => {
                            await verticalsService.deleteEventMedia(m.id);
                            setMsg(`Removed "${m.title}".`);
                          },
                        })
                      }
                      className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── MODALS ─────────────────────────────────────────────────────────── */}
      {/* Create / Edit Event or Package Modal */}
      <ModernModal
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={eventForm.id ? `Edit ${eventForm.itemType === 'PACKAGE' ? 'Package' : 'Event'}: ${eventForm.name}` : `Create ${eventForm.itemType === 'PACKAGE' ? 'Event Package' : 'New Event'}`}
        subtitle="Set Event Name, Cloud Image, Description, Multiple Features, Base Price, Discount & Final Payable Amount"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveEvent} className="space-y-3">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Event / Package Name *</label>
            <input
              required
              placeholder="e.g. Royal Aadiyogi Theme Wedding Stage & Cold Pyro Entry"
              value={eventForm.name}
              onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Type</label>
              <select
                value={eventForm.itemType}
                onChange={(e) => setEventForm({ ...eventForm, itemType: e.target.value === 'PACKAGE' ? 'PACKAGE' : 'EVENT' })}
                className={inputCls}
              >
                <option value="EVENT">Event / Individual Setup</option>
                <option value="PACKAGE">Combo Event Package</option>
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Category Preset</label>
              <select
                value={eventForm.category}
                onChange={(e) => {
                  const found = EVENT_CATEGORIES.find((c) => c.code === e.target.value);
                  setEventForm({
                    ...eventForm,
                    category: e.target.value,
                    categoryName: found ? found.label : eventForm.categoryName,
                  });
                }}
                className={inputCls}
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Category Display Label</label>
              <input
                placeholder="Stage Decoration & Setup"
                value={eventForm.categoryName}
                onChange={(e) => setEventForm({ ...eventForm, categoryName: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          {/* Pricing, Discount & Final Pay */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2.5">
            <div className="grid gap-2 sm:grid-cols-3">
              <div>
                <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Price / Rate (₹) *</label>
                <input
                  type="number"
                  min={0}
                  placeholder="e.g. 45000"
                  value={eventForm.rate}
                  onChange={(e) => setEventForm({ ...eventForm, rate: e.target.value })}
                  className={`${inputCls} bg-white`}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Discount / Chhoot (₹)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="e.g. 5000"
                  value={eventForm.discount}
                  onChange={(e) => setEventForm({ ...eventForm, discount: e.target.value })}
                  className={`${inputCls} bg-white`}
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold text-emerald-800 mb-0.5">Final Price to Pay (₹)</label>
                <input
                  readOnly
                  value={rateNum > 0 ? `₹${finalPricePreview.toLocaleString('en-IN')}` : 'Custom Quote'}
                  className={`${inputCls} bg-white font-extrabold text-emerald-700`}
                />
              </div>
            </div>

            {rateNum > 0 && (
              <div className="rounded-lg bg-[#09090B] px-3 py-2 text-white text-[11px] flex flex-wrap items-center justify-between gap-2">
                <span>
                  Base Rate: <strong className="mono-num line-through text-zinc-400">₹{rateNum.toLocaleString('en-IN')}</strong>
                </span>
                {discountNum > 0 && (
                  <span className="text-emerald-300 font-bold">
                    Discount: -₹{discountNum.toLocaleString('en-IN')} ({Math.round((discountNum / rateNum) * 100)}% OFF)
                  </span>
                )}
                <span className="text-amber-300 font-extrabold">
                  Final Pay: ₹{finalPricePreview.toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>

          {eventForm.itemType === 'PACKAGE' && eventItems.length > 0 && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-indigo-950">
                  Included Events ({eventForm.includedServiceIds.length})
                </span>
                <select
                  value=""
                  onChange={(e) => {
                    const id = e.target.value;
                    if (!id) return;
                    setEventForm((prev) => ({
                      ...prev,
                      includedServiceIds: prev.includedServiceIds.includes(id)
                        ? prev.includedServiceIds
                        : [...prev.includedServiceIds, id],
                    }));
                  }}
                  className={`${inputCls} w-auto bg-white py-1`}
                >
                  <option value="">+ Add Event to Package...</option>
                  {eventItems.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.name} {Number(it.finalPrice || it.rate || 0) > 0 ? `(₹${Number(it.finalPrice || it.rate).toLocaleString('en-IN')})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              {eventForm.includedServiceIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {eventForm.includedServiceIds.map((sid) => {
                    const srv = eventItems.find((x) => x.id === sid);
                    return (
                      <span key={sid} className="inline-flex items-center gap-1 rounded-lg bg-white border border-indigo-200 px-2.5 py-1 text-[11px] font-bold text-[#09090B]">
                        {srv?.name || sid}
                        <button
                          type="button"
                          onClick={() =>
                            setEventForm((prev) => ({
                              ...prev,
                              includedServiceIds: prev.includedServiceIds.filter((x) => x !== sid),
                            }))
                          }
                          className="border-0 bg-transparent text-rose-600 font-bold cursor-pointer p-0"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Event Description</label>
            <textarea
              rows={2}
              placeholder="Complete event decoration details, stage size, lighting & guest experience..."
              value={eventForm.description}
              onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
              className={inputCls}
            />
          </div>

          <MultiFeatureInput
            label="Multiple Features (Add 1 by 1)"
            values={eventForm.features}
            onChange={(next) => setEventForm({ ...eventForm, features: next })}
            placeholder="Add event feature (e.g. 15-Ft Floral Arch, 8 Cold Pyro Shots)..."
            suggestions={[
              '3D Floral Stage Backdrop',
              'Cold Pyro & Fog SFX',
              'JBL Line-Array DJ Setup',
              'DMX Moving Head Lighting',
              'Dedicated 6-Crew Team',
            ]}
          />

          <CloudinaryImagePicker
            label="Event Cover Photo (Cloud Upload / URL)"
            folder="jay-gurudev-events"
            value={eventForm.imageUrl}
            onChange={(url) => setEventForm({ ...eventForm, imageUrl: url })}
          />

          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Setup Time</label>
              <input value={eventForm.setupTime} onChange={(e) => setEventForm({ ...eventForm, setupTime: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Crew Size</label>
              <input value={eventForm.crewSize} onChange={(e) => setEventForm({ ...eventForm, crewSize: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Status</label>
              <select value={eventForm.status} onChange={(e) => setEventForm({ ...eventForm, status: e.target.value })} className={inputCls}>
                <option value="ACTIVE">ACTIVE (Visible on Website)</option>
                <option value="INACTIVE">INACTIVE (Hidden)</option>
              </select>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#09090B]">
            <input
              type="checkbox"
              checked={eventForm.showPrice}
              onChange={(e) => setEventForm({ ...eventForm, showPrice: e.target.checked })}
            />
            Display price on public Events website
          </label>

          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5 disabled:opacity-50`}>
            {savingForm ? 'Saving...' : eventForm.id ? 'Update Event' : 'Save & Publish Event'}
          </button>
        </form>
      </ModernModal>

      {/* Event Full Details View Modal */}
      <ModernModal
        open={Boolean(viewEvent)}
        onClose={() => setViewEvent(null)}
        title={viewEvent?.name || 'Event Details'}
        subtitle={`${viewEvent?.categoryName || 'Event'} • ${viewEvent?.setupTime || '4-6 Hours'}`}
        maxWidth="max-w-xl"
      >
        {viewEvent && (
          <div className="space-y-4 text-xs">
            {viewEvent.imageUrl && (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
                <img src={viewEvent.imageUrl} alt={viewEvent.name} className="h-full w-full object-cover" />
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="text-[10px] font-bold uppercase text-zinc-500">Base Rate</div>
                <div className="mono-num mt-1 text-base font-extrabold text-zinc-700">
                  ₹{Number(viewEvent.rate || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-[10px] font-bold uppercase text-emerald-700">Discount (Chhoot)</div>
                <div className="mono-num mt-1 text-base font-extrabold text-emerald-700">
                  -₹{Number(viewEvent.discount || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-[#09090B] p-3 text-white">
                <div className="text-[10px] font-bold uppercase text-amber-300">Final Payable</div>
                <div className="mono-num mt-1 text-base font-extrabold text-white">
                  ₹{Number(viewEvent.finalPrice || viewEvent.rate || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-zinc-100 border border-zinc-200 px-3 py-1 font-bold text-[#09090B]">
                Setup: {viewEvent.setupTime || '4-6 Hours'}
              </span>
              <span className="rounded-full bg-zinc-100 border border-zinc-200 px-3 py-1 font-bold text-[#09090B]">
                <Users size={11} className="inline mr-1" /> {viewEvent.crewSize || '6 Crew Members'}
              </span>
              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 font-bold text-indigo-800">
                Status: {String(viewEvent.status || 'ACTIVE').toUpperCase()}
              </span>
            </div>

            {viewEvent.description && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="text-[10.5px] font-bold uppercase text-zinc-500 mb-1">Event Description</div>
                <p className="m-0 text-zinc-700 leading-relaxed">{viewEvent.description}</p>
              </div>
            )}

            {Array.isArray(viewEvent.features) && viewEvent.features.length > 0 && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="text-[10.5px] font-bold uppercase text-zinc-500 mb-2">Included Features</div>
                <div className="flex flex-wrap gap-1.5">
                  {viewEvent.features.map((ft: string, idx: number) => (
                    <span key={idx} className="rounded-lg bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                      ✓ {ft}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(viewEvent.includedServices) && viewEvent.includedServices.length > 0 && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-1.5">
                <div className="text-[10.5px] font-bold uppercase text-indigo-900">Bundled Events</div>
                {viewEvent.includedServices.map((srv: any) => (
                  <div key={srv.id} className="flex items-center justify-between rounded-lg bg-white border border-indigo-200/70 px-3 py-1.5">
                    <span className="font-bold text-[#09090B]">{srv.name}</span>
                    <span className="mono-num font-bold text-indigo-700">₹{Number(srv.finalPrice || srv.rate || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const target = viewEvent;
                  setViewEvent(null);
                  openNewBookingModal(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
              >
                <Calendar size={13} /> Book This Event
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewEvent;
                  setViewEvent(null);
                  openEditEventModal(target);
                }}
                className={btnPrimaryCls}
              >
                <Edit3 size={13} /> Edit Event
              </button>
            </div>
          </div>
        )}
      </ModernModal>

      {/* Add / Edit Event Booking Modal */}
      <ModernModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={bookingForm.id ? `Edit Booking: ${bookingForm.customerName}` : 'Add Event Booking'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveBooking} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Client Name *" value={bookingForm.customerName} onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone *" value={bookingForm.customerPhone} onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })} className={inputCls} />
          </div>
          <select
            value={bookingForm.catalogItemId}
            onChange={(e) => {
              const found = catalog.find((c) => c.id === e.target.value);
              setBookingForm({
                ...bookingForm,
                catalogItemId: e.target.value,
                itemName: found ? found.name : bookingForm.itemName,
                totalAmount: found && !bookingForm.id ? String(Number(found.finalPrice || found.rate || 0)) : bookingForm.totalAmount,
              });
            }}
            className={inputCls}
          >
            <option value="">Select Event / Package (Optional)</option>
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — ₹{Number(c.finalPrice || c.rate || 0).toLocaleString('en-IN')}
              </option>
            ))}
          </select>
          <input required placeholder="Event / Package Title *" value={bookingForm.itemName} onChange={(e) => setBookingForm({ ...bookingForm, itemName: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input required type="date" value={bookingForm.eventDate} onChange={(e) => setBookingForm({ ...bookingForm, eventDate: e.target.value })} className={inputCls} />
            <input placeholder="Venue / Address" value={bookingForm.venue} onChange={(e) => setBookingForm({ ...bookingForm, venue: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="number" min={0} placeholder="Total Amount ₹" value={bookingForm.totalAmount} onChange={(e) => setBookingForm({ ...bookingForm, totalAmount: e.target.value })} className={inputCls} />
            <input type="number" min={0} placeholder="Advance Paid ₹" value={bookingForm.advancePaid} onChange={(e) => setBookingForm({ ...bookingForm, advancePaid: e.target.value })} className={inputCls} />
            <select value={bookingForm.paymentMode} onChange={(e) => setBookingForm({ ...bookingForm, paymentMode: e.target.value })} className={inputCls}>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="BANK">Bank</option>
            </select>
          </div>
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5 disabled:opacity-50`}>
            {savingForm ? 'Saving...' : 'Save Event Booking'}
          </button>
        </form>
      </ModernModal>

      {/* Event Booking View Modal */}
      <ModernModal
        open={Boolean(viewBooking)}
        onClose={() => setViewBooking(null)}
        title={`Booking ${viewBooking?.bookingNumber || ''} — ${viewBooking?.customerName || ''}`}
        subtitle={`${viewBooking?.eventDate || ''} • ${viewBooking?.venue || ''}`}
      >
        {viewBooking && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-1">
              <div className="font-bold text-[#09090B]">{viewBooking.itemName}</div>
              <div className="text-zinc-600"><MapPin size={11} className="inline mr-1" />{viewBooking.venue || 'Varanasi'}</div>
              <div className="text-zinc-600">Phone: {viewBooking.customerPhone}</div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-zinc-100 p-2.5">
                <div className="text-[10px] font-bold uppercase text-zinc-500">Total</div>
                <div className="mono-num font-bold text-[#09090B]">₹{Number(viewBooking.totalAmount || 0).toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-2.5">
                <div className="text-[10px] font-bold uppercase text-emerald-700">Paid</div>
                <div className="mono-num font-bold text-emerald-700">₹{Number(viewBooking.advancePaid || 0).toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl bg-rose-50 p-2.5">
                <div className="text-[10px] font-bold uppercase text-rose-700">Due</div>
                <div className="mono-num font-bold text-rose-700">₹{Number(viewBooking.balanceAmount || 0).toLocaleString('en-IN')}</div>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const b = viewBooking;
                  setViewBooking(null);
                  openEditBookingModal(b);
                }}
                className={btnPrimaryCls}
              >
                <Edit3 size={13} /> Edit / Collect Payment
              </button>
            </div>
          </div>
        )}
      </ModernModal>

      {/* Event Gallery Upload Modal */}
      <ModernModal
        open={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        title="Add Photo or YouTube Video to Event Gallery"
      >
        <form onSubmit={handleSaveMedia} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'PHOTO', label: 'Cloud Photo', icon: ImageIcon },
              { id: 'YOUTUBE', label: 'YouTube Video', icon: Youtube },
            ] as const).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMediaForm({ ...mediaForm, mediaType: t.id })}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border cursor-pointer ${
                    mediaForm.mediaType === t.id ? 'bg-[#09090B] text-white border-[#09090B]' : 'bg-white text-zinc-700 border-zinc-300'
                  }`}
                >
                  <Icon size={13} /> {t.label}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Title *" value={mediaForm.title} onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })} className={inputCls} />
            <input placeholder="Category (e.g. Stage Entry)" value={mediaForm.category} onChange={(e) => setMediaForm({ ...mediaForm, category: e.target.value })} className={inputCls} />
          </div>
          {mediaForm.mediaType === 'PHOTO' && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#09090B]">Upload Photo to Cloud:</span>
              <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                {uploadingMedia ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                <span>{uploadingMedia ? 'Uploading...' : 'Choose File'}</span>
                <input type="file" accept="image/*" className="hidden" disabled={uploadingMedia} onChange={handleMediaUpload} />
              </label>
            </div>
          )}
          <input
            required
            placeholder={mediaForm.mediaType === 'YOUTUBE' ? 'YouTube URL (https://youtu.be/...)' : 'Photo URL...'}
            value={mediaForm.url}
            onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })}
            className={inputCls}
          />
          <button type="submit" disabled={uploadingMedia || savingForm || !mediaForm.url} className={`${btnPrimaryCls} w-full py-2.5 disabled:opacity-50`}>
            {savingForm ? 'Saving...' : 'Save to Event Gallery'}
          </button>
        </form>
      </ModernModal>

      <AdminConfirmModal
        target={deleteTarget}
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
