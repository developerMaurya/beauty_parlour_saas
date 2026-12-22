'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  Edit3,
  ExternalLink,
  FolderTree,
  Home,
  MapPin,
  Plus,
  Trash2,
  UserPlus,
  Youtube,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export type PlottingTabKey =
  | 'plotting-dashboard'
  | 'plotting-plots'
  | 'plotting-bookings'
  | 'plotting-masters'
  | 'plotting-customers'
  | 'plotting-inquiries';

interface PlottingMasters {
  categories: string[];
  locations: string[];
  districts: string[];
  states: string[];
  areaTypes: string[];
  amenities: string[];
}

interface Props {
  activeTab: PlottingTabKey;
  onSelectTab: (next: PlottingTabKey) => void;
  colonies: any[];
  bookings: any[];
  masters: PlottingMasters;
  customers: any[];
  inquiries: any[];
  onRefresh: () => Promise<void>;
  setMsg: (m: string) => void;
}

const inputCls =
  'w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white';
const btnPrimaryCls =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800';

type NearbyItem = { name: string; distance: string; mediaUrl?: string };

export function AdminPlottingWorkspace({
  activeTab,
  onSelectTab,
  colonies,
  bookings,
  masters,
  customers,
  inquiries,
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
      description: `This will permanently delete ${selectedRows.length} ${label.toLowerCase()}.`,
      onConfirm: async () => {
        await Promise.all(selectedRows.map((row) => deleteOne(row.id)));
        clearSelection();
        setMsg(`Deleted ${selectedRows.length} ${label.toLowerCase()}.`);
      },
    });
  }

  const allPlots = useMemo(
    () =>
      colonies.flatMap((col) =>
        (Array.isArray(col.plots) ? col.plots : []).map((p: any) => ({
          ...p,
          colonyName: p.colonyName || col.name,
          colonyLocation: col.location,
        })),
      ),
    [colonies],
  );

  const plottingInquiries = useMemo(
    () => inquiries.filter((i) => /plot|land|makan|property|duplex/i.test(String(i.serviceType || '') + ' ' + String(i.serviceName || ''))),
    [inquiries],
  );

  // ── 1. MASTER ENTRIES (CATEGORY / LOCATION / DISTRICT / STATE / AREA / AMENITIES) ──
  const [newMasterValue, setNewMasterValue] = useState({
    categories: '',
    locations: '',
    districts: '',
    states: '',
    areaTypes: '',
    amenities: '',
  });

  async function addMasterItem(key: keyof PlottingMasters) {
    const val = newMasterValue[key].trim();
    if (!val) return;
    const current = Array.isArray(masters[key]) ? masters[key] : [];
    if (current.some((x) => x.toLowerCase() === val.toLowerCase())) {
      setMsg(`"${val}" already exists.`);
      return;
    }
    const next = { ...masters, [key]: [...current, val] };
    await verticalsService.savePlottingMasters(next);
    setNewMasterValue((prev) => ({ ...prev, [key]: '' }));
    setMsg(`Added "${val}" to ${key}.`);
    await onRefresh();
  }

  async function removeMasterItem(key: keyof PlottingMasters, val: string) {
    const next = { ...masters, [key]: (masters[key] || []).filter((x) => x !== val) };
    await verticalsService.savePlottingMasters(next);
    setMsg(`Removed "${val}".`);
    await onRefresh();
  }

  // ── 2. COLONY / PROJECT CRUD ───────────────────────────────────────────────
  const [colonyModalOpen, setColonyModalOpen] = useState(false);
  const [colonyForm, setColonyForm] = useState({
    id: '',
    name: '',
    location: '',
    pricePerSqYd: '',
    reraRegistration: '',
    approvedBy: '',
  });

  function openNewColonyModal() {
    setFormError('');
    setColonyForm({ id: '', name: '', location: masters.locations[0] || '', pricePerSqYd: '', reraRegistration: '', approvedBy: '' });
    setColonyModalOpen(true);
  }

  function openEditColonyModal(c: any) {
    setFormError('');
    setColonyForm({
      id: c.id,
      name: c.name || '',
      location: c.location || '',
      pricePerSqYd: String(Number(c.pricePerSqYd || 0) || ''),
      reraRegistration: c.reraRegistration || '',
      approvedBy: c.approvedBy || '',
    });
    setColonyModalOpen(true);
  }

  async function handleSaveColony(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        name: colonyForm.name.trim(),
        location: colonyForm.location.trim(),
        pricePerSqYd: Number(colonyForm.pricePerSqYd || 0),
        reraRegistration: colonyForm.reraRegistration.trim(),
        approvedBy: colonyForm.approvedBy.trim(),
      };
      if (colonyForm.id) {
        await verticalsService.updateColony(colonyForm.id, payload);
        setMsg(`Updated colony "${payload.name}".`);
      } else {
        await verticalsService.createColony(payload);
        setMsg(`Created colony "${payload.name}".`);
      }
      setColonyModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save colony');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 3. PLOT / MAKAN CRUD (RICH DYNAMIC FORM) ───────────────────────────────
  const [viewPlot, setViewPlot] = useState<any | null>(null);
  const [viewBooking, setViewBooking] = useState<any | null>(null);
  const [plotModalOpen, setPlotModalOpen] = useState(false);
  const [plotForm, setPlotForm] = useState({
    id: '',
    colonyId: '',
    number: '',
    category: 'Plot',
    location: '',
    district: 'Varanasi',
    state: 'Uttar Pradesh',
    areaType: 'Colony',
    fullAddress: '',
    biswa: '1',
    areaSqFt: '',
    dimensions: '',
    facing: 'East',
    roadWidth: '',
    ringRoadDistance: '',
    selectedAmenities: [] as string[],
    // Makan / House extra fields
    floors: '1',
    bathrooms: '2',
    rooms: '3',
    hasParking: true,
    loanAvailable: false,
    imageUrl: '',
    extraImages: [] as string[],
    youtubeLinks: [] as string[],
    features: [] as string[],
    nearbyServices: [] as NearbyItem[],
    status: 'AVAILABLE',
  });
  const [newNearby, setNewNearby] = useState<NearbyItem>({ name: '', distance: '', mediaUrl: '' });
  const [uploadingNearby, setUploadingNearby] = useState(false);
  const [newVideoLink, setNewVideoLink] = useState('');

  const isHouseCategory = /makan|house|duplex|villa|flat/i.test(plotForm.category);

  function openNewPlotModal() {
    setFormError('');
    setPlotForm({
      id: '',
      colonyId: colonies[0]?.id || '',
      number: '',
      category: masters.categories[0] || 'Plot',
      location: '',
      district: '',
      state: '',
      areaType: '',
      fullAddress: '',
      biswa: '1',
      areaSqFt: '',
      dimensions: '',
      facing: 'East',
      roadWidth: '25 Ft',
      ringRoadDistance: '',
      selectedAmenities: [],
      floors: '1',
      bathrooms: '2',
      rooms: '3',
      hasParking: true,
      loanAvailable: false,
      imageUrl: '',
      extraImages: [],
      youtubeLinks: [],
      features: [],
      nearbyServices: [],
      status: 'AVAILABLE',
    });
    setPlotModalOpen(true);
  }

  function openEditPlotModal(p: any) {
    setFormError('');
    const existingAmenities: string[] = Array.isArray(p.amenities) ? p.amenities : [];
    const masterAmenitySet = new Set((masters.amenities || []).map((a) => a.toLowerCase()));
    setPlotForm({
      id: p.id,
      colonyId: p.colonyId || colonies[0]?.id || '',
      number: p.number || '',
      category: p.category || masters.categories[0] || 'Plot',
      location: p.location || '',
      district: p.district || masters.districts[0] || 'Varanasi',
      state: p.state || masters.states[0] || 'Uttar Pradesh',
      areaType: p.areaType || (masters.areaTypes || [])[0] || 'Colony',
      fullAddress: p.fullAddress || p.description || '',
      biswa: String(p.biswa || 1),
      areaSqFt: String(p.areaSqFt || ''),
      dimensions: p.dimensions || '',
      facing: p.facing || 'East',
      roadWidth: p.roadWidth || '',
      ringRoadDistance: p.ringRoadDistance || '',
      selectedAmenities: existingAmenities.filter((a) => masterAmenitySet.has(a.toLowerCase())),
      floors: String(p.floors || '1'),
      bathrooms: String(p.bathrooms || '2'),
      rooms: String(p.rooms || '3'),
      hasParking: Boolean(p.hasParking ?? true),
      loanAvailable: Boolean(p.loanAvailable ?? false),
      imageUrl: p.imageUrl || '',
      extraImages: Array.isArray(p.gallery) ? p.gallery : [],
      youtubeLinks: Array.isArray(p.youtubeLinks) ? p.youtubeLinks : [],
      features: existingAmenities.filter((a) => !masterAmenitySet.has(a.toLowerCase())),
      nearbyServices: Array.isArray(p.nearbyServices) ? p.nearbyServices : [],
      status: String(p.status || 'AVAILABLE').toUpperCase(),
    });
    setPlotModalOpen(true);
  }

  async function handleUploadNearbyPhoto(file: File) {
    setUploadingNearby(true);
    try {
      const res = await adminService.uploadMediaFile(file, 'plotting-nearby');
      const url = res?.url || res?.secureUrl || '';
      if (url) {
        setNewNearby((prev) => ({ ...prev, mediaUrl: url }));
        setMsg('Nearby photo uploaded to cloud.');
      }
    } catch (err: any) {
      setMsg(err?.message || 'Photo upload failed.');
    } finally {
      setUploadingNearby(false);
    }
  }

  async function handleSavePlot(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const amenitiesCombined = [
        ...plotForm.selectedAmenities,
        ...plotForm.features,
        isHouseCategory && plotForm.hasParking ? 'Car Parking' : '',
        isHouseCategory && plotForm.loanAvailable ? 'Loan Available' : '',
      ].filter(Boolean);

      const locationLine = [plotForm.location, plotForm.district, plotForm.state].filter(Boolean).join(', ');
      const metaSummary = [
        plotForm.category ? `Category: ${plotForm.category}` : '',
        plotForm.areaType ? `Area: ${plotForm.areaType}` : '',
        plotForm.fullAddress ? `Address: ${plotForm.fullAddress}` : '',
        locationLine,
        plotForm.ringRoadDistance ? `Ring Road: ${plotForm.ringRoadDistance}` : '',
        isHouseCategory
          ? `Makan: ${plotForm.floors} Floor, ${plotForm.rooms} Rooms, ${plotForm.bathrooms} Bath`
          : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const autoNum =
        plotForm.number.trim() ||
        `${plotForm.category.replace(/\s+/g, '-').toUpperCase()}-${Date.now().toString().slice(-4)}`;

      const payload: Record<string, any> = {
        ...(plotForm.colonyId ? { colonyId: plotForm.colonyId } : {}),
        category: plotForm.category,
        number: autoNum,
        location: locationLine || plotForm.fullAddress.trim() || '',
        biswa: Number(plotForm.biswa || 1),
        areaSqFt: Number(plotForm.areaSqFt || 0),
        dimensions: plotForm.dimensions.trim(),
        facing: plotForm.facing,
        roadWidth: plotForm.roadWidth.trim(),
        amenities: Array.from(new Set(amenitiesCombined)),
        images: plotForm.imageUrl ? [plotForm.imageUrl, ...plotForm.extraImages] : plotForm.extraImages,
        description: metaSummary,
        status: plotForm.status,
      };

      if (plotForm.id) {
        await verticalsService.updatePlot(plotForm.id, payload);
        setMsg(`Updated "${payload.number}".`);
      } else {
        await verticalsService.createPlot(payload);
        setMsg(`Created "${payload.number}".`);
      }
      setPlotModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save plot / makan');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 4. BOOKING, BAYANA, REGISTRY & GAWAHI CRUD ─────────────────────────────
  type PlotPaymentEntry = {
    id: string;
    date: string;
    amount: number;
    mode: 'CASH' | 'UPI' | 'CHEQUE' | 'NET_BANKING';
    reference?: string;
    note?: string;
  };
  type PlotCommissionPayment = {
    id: string;
    amount: number;
    date: string;
    note?: string;
  };
  type PlotCommissionEntry = {
    id: string;
    name: string;
    role: string;
    amount: number; // total agreed commission
    date: string;
    note?: string;
    payments?: PlotCommissionPayment[];
  };
  const PAYMENTS_MARKER = '::PAYMENTS::';
  const COMMISSIONS_MARKER = '::COMMISSIONS::';

  function parseBookingMeta(raw: string): {
    text: string;
    payments: PlotPaymentEntry[];
    commissions: PlotCommissionEntry[];
  } {
    if (!raw || typeof raw !== 'string') return { text: '', payments: [], commissions: [] };
    let text = raw;
    let payments: PlotPaymentEntry[] = [];
    let commissions: PlotCommissionEntry[] = [];

    const cIdx = text.indexOf(COMMISSIONS_MARKER);
    if (cIdx !== -1) {
      const cRaw = text.slice(cIdx + COMMISSIONS_MARKER.length).trim();
      text = text.slice(0, cIdx).trim();
      try {
        const parsedC = JSON.parse(cRaw);
        if (Array.isArray(parsedC)) commissions = parsedC;
      } catch {
        commissions = [];
      }
    }

    const pIdx = text.indexOf(PAYMENTS_MARKER);
    if (pIdx !== -1) {
      const pRaw = text.slice(pIdx + PAYMENTS_MARKER.length).trim();
      text = text.slice(0, pIdx).replace(/\|\s*$/, '').trim();
      try {
        const parsedP = JSON.parse(pRaw);
        if (Array.isArray(parsedP)) payments = parsedP;
      } catch {
        payments = [];
      }
    }

    return { text, payments, commissions };
  }

  function serializeBookingMeta(
    baseNotes: string,
    payments: PlotPaymentEntry[],
    commissions: PlotCommissionEntry[],
  ): string {
    let out = baseNotes.trim();
    if (payments.length > 0) out = `${out} ${PAYMENTS_MARKER}${JSON.stringify(payments)}`.trim();
    if (commissions.length > 0) out = `${out} ${COMMISSIONS_MARKER}${JSON.stringify(commissions)}`.trim();
    return out;
  }

  const [commModalBooking, setCommModalBooking] = useState<any | null>(null);
  const [commList, setCommList] = useState<PlotCommissionEntry[]>([]);
  const [payMoreCommId, setPayMoreCommId] = useState<string | null>(null);
  const [payMoreForm, setPayMoreForm] = useState({
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });
  const [newComm, setNewComm] = useState({
    name: '',
    role: 'Agent / Broker',
    amount: '',
    paidNow: '',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });

  function getCommPaidTotal(c: PlotCommissionEntry): number {
    if (Array.isArray(c.payments) && c.payments.length > 0) {
      return c.payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    }
    return 0;
  }

  function openCommissionModal(b: any) {
    const { commissions } = parseBookingMeta(b.notes || '');
    setCommModalBooking(b);
    setCommList(commissions);
    setPayMoreCommId(null);
    setNewComm({
      name: '',
      role: 'Agent / Broker',
      amount: '',
      paidNow: '',
      date: new Date().toISOString().slice(0, 10),
      note: '',
    });
  }

  async function saveCommissions(nextList: PlotCommissionEntry[]) {
    if (!commModalBooking) return;
    setSavingForm(true);
    try {
      const { text, payments } = parseBookingMeta(commModalBooking.notes || '');
      const notes = serializeBookingMeta(text, payments, nextList);
      await verticalsService.updatePlotBooking(commModalBooking.id, { notes });
      setCommList(nextList);
      setCommModalBooking({ ...commModalBooking, notes });
      setMsg('Commission distribution updated.');
      await onRefresh();
    } catch (err: any) {
      setMsg(err?.message || 'Unable to save commissions');
    } finally {
      setSavingForm(false);
    }
  }

  function handleAddCommission(e: React.FormEvent) {
    e.preventDefault();
    const totalAmt = Number(newComm.amount || 0);
    if (!newComm.name.trim() || totalAmt <= 0) return;
    const paidAmt = newComm.paidNow.trim() === '' ? totalAmt : Number(newComm.paidNow || 0);
    const entryDate = newComm.date || new Date().toISOString().slice(0, 10);
    const entry: PlotCommissionEntry = {
      id: `comm-${Date.now()}`,
      name: newComm.name.trim(),
      role: newComm.role.trim() || 'Other',
      amount: totalAmt,
      date: entryDate,
      note: newComm.note.trim(),
      payments:
        paidAmt > 0
          ? [{ id: `cp-${Date.now()}`, amount: paidAmt, date: entryDate, note: newComm.note.trim() || 'Initial Payment' }]
          : [],
    };
    const next = [...commList, entry];
    setNewComm({
      name: '',
      role: 'Agent / Broker',
      amount: '',
      paidNow: '',
      date: new Date().toISOString().slice(0, 10),
      note: '',
    });
    void saveCommissions(next);
  }

  function handleAddCommInstallment(commId: string) {
    const amt = Number(payMoreForm.amount || 0);
    if (amt <= 0) return;
    const next = commList.map((c) => {
      if (c.id !== commId) return c;
      const existing = Array.isArray(c.payments) ? c.payments : [];
      return {
        ...c,
        payments: [
          ...existing,
          {
            id: `cp-${Date.now()}`,
            amount: amt,
            date: payMoreForm.date || new Date().toISOString().slice(0, 10),
            note: payMoreForm.note.trim(),
          },
        ],
      };
    });
    setPayMoreCommId(null);
    setPayMoreForm({ amount: '', date: new Date().toISOString().slice(0, 10), note: '' });
    void saveCommissions(next);
  }

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    id: '',
    plotId: '',
    customerId: '',
    buyerName: '',
    buyerPhone: '',
    buyerEmail: '',
    totalPrice: '',
    tokenPaid: '',
    bookingDate: new Date().toISOString().slice(0, 10),
    registryDate: '',
    witnesses: '',
    docStatus: 'PENDING',
    status: 'BAYANA',
    agentName: '',
    notes: '',
    payments: [] as PlotPaymentEntry[],
  });
  const [newPayment, setNewPayment] = useState({
    date: new Date().toISOString().slice(0, 10),
    amount: '',
    mode: 'CASH' as PlotPaymentEntry['mode'],
    reference: '',
    note: '',
  });

  function openNewBookingModal(presetPlot?: any) {
    setFormError('');
    setNewPayment({
      date: new Date().toISOString().slice(0, 10),
      amount: '',
      mode: 'CASH',
      reference: '',
      note: '',
    });
    setBookingForm({
      id: '',
      plotId: presetPlot?.id || allPlots[0]?.id || '',
      customerId: '',
      buyerName: '',
      buyerPhone: '',
      buyerEmail: '',
      totalPrice: presetPlot ? String(Number(presetPlot.price || 0)) : '',
      tokenPaid: presetPlot ? String(Number(presetPlot.tokenAmount || 0)) : '',
      bookingDate: new Date().toISOString().slice(0, 10),
      registryDate: '',
      witnesses: '',
      docStatus: 'PENDING',
      status: 'BAYANA',
      agentName: '',
      notes: '',
      payments: [],
    });
    setBookingModalOpen(true);
  }

  function openEditBookingModal(b: any) {
    setFormError('');
    const { text, payments } = parseBookingMeta(b.notes || '');
    setNewPayment({
      date: new Date().toISOString().slice(0, 10),
      amount: '',
      mode: 'CASH',
      reference: '',
      note: '',
    });
    setBookingForm({
      id: b.id,
      plotId: b.plotId || '',
      customerId: '',
      buyerName: b.buyerName || '',
      buyerPhone: b.buyerPhone || '',
      buyerEmail: b.buyerEmail || '',
      totalPrice: String(Number(b.totalPrice || 0)),
      tokenPaid: String(Number(b.tokenPaid || 0)),
      bookingDate: b.bookingDate || new Date().toISOString().slice(0, 10),
      registryDate: b.registryDate || '',
      witnesses: b.witnesses || '',
      docStatus: b.docStatus || 'PENDING',
      status: b.status || 'BOOKED',
      agentName: b.agentName || '',
      notes: text,
      payments,
    });
    setBookingModalOpen(true);
  }

  function handleAddPaymentEntry() {
    const amt = Number(newPayment.amount || 0);
    if (amt <= 0) return;
    const entry: PlotPaymentEntry = {
      id: `pay-${Date.now()}`,
      date: newPayment.date || new Date().toISOString().slice(0, 10),
      amount: amt,
      mode: newPayment.mode,
      reference: newPayment.reference.trim(),
      note: newPayment.note.trim(),
    };
    setBookingForm((prev) => {
      const nextPayments = [...prev.payments, entry];
      const nextTotal = nextPayments.reduce((s, x) => s + Number(x.amount || 0), 0);
      return {
        ...prev,
        payments: nextPayments,
        tokenPaid: String(Math.max(Number(prev.tokenPaid || 0) + amt, nextTotal)),
      };
    });
    setNewPayment({
      date: new Date().toISOString().slice(0, 10),
      amount: '',
      mode: 'CASH',
      reference: '',
      note: '',
    });
  }

  function handleRemovePaymentEntry(payId: string) {
    setBookingForm((prev) => {
      const removed = prev.payments.find((x) => x.id === payId);
      const nextPayments = prev.payments.filter((x) => x.id !== payId);
      const nextPaid = Math.max(0, Number(prev.tokenPaid || 0) - Number(removed?.amount || 0));
      return {
        ...prev,
        payments: nextPayments,
        tokenPaid: String(nextPaid),
      };
    });
  }

  async function handleSaveBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingForm.plotId && !bookingForm.id) {
      setFormError('Select a plot / makan to book.');
      return;
    }
    setFormError('');
    setSavingForm(true);
    try {
      const baseNotes = [
        bookingForm.notes,
        bookingForm.registryDate ? `Registry Date: ${bookingForm.registryDate}` : '',
        bookingForm.witnesses ? `Gawahi: ${bookingForm.witnesses}` : '',
        `Docs: ${bookingForm.docStatus}`,
      ]
        .filter(Boolean)
        .join(' | ');
      const existingMeta = bookingForm.id
        ? parseBookingMeta(bookings.find((x) => x.id === bookingForm.id)?.notes || '')
        : { commissions: [] };
      const notesCombined = serializeBookingMeta(baseNotes, bookingForm.payments, existingMeta.commissions);

      const payload = {
        ...(bookingForm.plotId ? { plotId: bookingForm.plotId } : {}),
        buyerName: bookingForm.buyerName.trim(),
        buyerPhone: bookingForm.buyerPhone.trim(),
        buyerEmail: bookingForm.buyerEmail.trim(),
        totalPrice: Number(bookingForm.totalPrice || 0),
        tokenPaid: Number(bookingForm.tokenPaid || 0),
        agentName: bookingForm.agentName.trim(),
        status: bookingForm.status,
        notes: notesCombined,
      };
      if (bookingForm.id) {
        await verticalsService.updatePlotBooking(bookingForm.id, payload);
        setMsg(`Updated booking for ${payload.buyerName}.`);
      } else {
        await verticalsService.bookPlot(bookingForm.plotId, payload);
        setMsg(`Booked plot for ${payload.buyerName}.`);
      }
      setBookingModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save plot booking');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 5. CUSTOMERS & INQUIRIES CRUD ──────────────────────────────────────────
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState({ id: '', name: '', phone: '', email: '', address: '', notes: '' });
  const [inqModalOpen, setInqModalOpen] = useState(false);
  const [inqForm, setInqForm] = useState({ id: '', customerName: '', customerPhone: '', serviceName: 'Plot / Land Inquiry', preferredDate: '', budget: '', status: 'NEW', notes: '' });

  async function handleSaveCustomer(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      if (customerForm.id) {
        await adminService.updateParlourCustomer(customerForm.id, customerForm);
      } else {
        await adminService.createParlourCustomer(customerForm);
      }
      setMsg(`Saved customer "${customerForm.name}".`);
      setCustomerModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save customer');
    } finally {
      setSavingForm(false);
    }
  }

  async function handleSaveInquiry(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = { ...inqForm, serviceType: 'plotting' };
      if (inqForm.id) {
        await adminService.updateParlourInquiry(inqForm.id, payload);
      } else {
        await adminService.createParlourInquiry(payload);
      }
      setMsg(`Saved inquiry for "${inqForm.customerName}".`);
      setInqModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save inquiry');
    } finally {
      setSavingForm(false);
    }
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* 1. DASHBOARD */}
      {activeTab === 'plotting-dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: 'Total Plots / Makan', value: allPlots.length, tab: 'plotting-plots' as PlottingTabKey },
              { label: 'Available', value: allPlots.filter((p) => p.status === 'AVAILABLE').length, tab: 'plotting-plots' as PlottingTabKey },
              { label: 'Booked / Bayana', value: allPlots.filter((p) => ['BOOKED', 'BAYANA'].includes(p.status)).length, tab: 'plotting-bookings' as PlottingTabKey },
              { label: 'Sold / Registry', value: allPlots.filter((p) => p.status === 'SOLD').length, tab: 'plotting-bookings' as PlottingTabKey },
              { label: 'Inquiries', value: plottingInquiries.length, tab: 'plotting-inquiries' as PlottingTabKey },
            ].map((k) => (
              <button key={k.label} type="button" onClick={() => onSelectTab(k.tab)} className="rounded-xl border border-[#E2E8F0] bg-white p-3 text-left cursor-pointer hover:border-indigo-400">
                <span className="text-[10px] font-bold uppercase text-slate-500 block truncate">{k.label}</span>
                <p className="mono-num mt-1 text-lg font-extrabold text-[#0F172A] m-0">{k.value}</p>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={openNewPlotModal} className={btnPrimaryCls}><Home size={14} /> Create Plot / Makan</button>
            <button type="button" onClick={() => openNewBookingModal()} className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 cursor-pointer"><Building2 size={14} /> Book / Bayana</button>
            <button type="button" onClick={() => onSelectTab('plotting-masters')} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer"><FolderTree size={14} /> Master Entries</button>
          </div>
        </div>
      )}

      {/* 2. MASTER ENTRIES (CATEGORY / LOCATION / DISTRICT / STATE / AREA / AMENITIES) */}
      {activeTab === 'plotting-masters' && (
        <div className="grid gap-4 md:grid-cols-2">
          {([
            { key: 'categories' as const, label: 'Category Master (Makan / Plot / Duplex / Resale)' },
            { key: 'areaTypes' as const, label: 'Area / Colony Type Master (Colony / Shahar / Gaon / Mixup)' },
            { key: 'amenities' as const, label: 'Amenities Checkboxes Master (Road / Bijli / Market / Park)' },
            { key: 'locations' as const, label: 'Location / Village Master (e.g. Nai Bazzar, Sarnath)' },
            { key: 'districts' as const, label: 'District Master (e.g. Varanasi)' },
            { key: 'states' as const, label: 'State Master (e.g. Uttar Pradesh)' },
          ]).map((group) => (
            <div key={group.key} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0F172A] m-0">{group.label}</h3>
              <div className="flex gap-2">
                <input
                  placeholder="Add new entry..."
                  value={newMasterValue[group.key]}
                  onChange={(e) => setNewMasterValue((prev) => ({ ...prev, [group.key]: e.target.value }))}
                  className={inputCls}
                />
                <button type="button" onClick={() => void addMasterItem(group.key)} className={btnPrimaryCls}>
                  <Plus size={13} /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(masters[group.key] || []).map((val) => (
                  <span key={val} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-bold text-[#09090B]">
                    {val}
                    <button type="button" onClick={() => void removeMasterItem(group.key, val)} className="border-0 bg-transparent text-rose-600 font-bold cursor-pointer p-0">×</button>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. PLOTS & MAKAN CRUD */}
      {activeTab === 'plotting-plots' && (
        <ModernDataList
          title="Plots, Makan & Properties"
          rows={allPlots}
          getRowId={(p) => p.id}
          onViewRow={(p) => setViewPlot(p)}
          onBulkDelete={(rows, clear) => promptBulkDelete('Plots', rows, clear, verticalsService.deletePlot)}
          searchKeys={(p) =>
            `${p.number || ''} ${p.category || ''} ${p.areaType || ''} ${p.location || ''} ${p.colonyName || ''} ${p.description || ''}`
          }
          filterOptions={[
            { value: 'AVAILABLE', label: 'Available' },
            { value: 'BAYANA', label: 'Bayana' },
            { value: 'BOOKED', label: 'Booked' },
            { value: 'SOLD', label: 'Sold / Registry Done' },
          ]}
          getFilterValue={(p) => String(p.status || 'AVAILABLE').toUpperCase()}
          headerRight={<button type="button" onClick={openNewPlotModal} className={btnPrimaryCls}><Plus size={14} /> Create Plot / Makan</button>}
          columns={[
            {
              key: 'number',
              label: 'Plot / Makan',
              sortValue: (p) => p.number,
              render: (p) => (
                <div>
                  <div className="font-bold text-[#09090B]">{p.number}</div>
                  {p.location ? <div className="text-[11px] text-zinc-500">{p.location}</div> : null}
                </div>
              ),
            },
            { key: 'area', label: 'Area & Facing', render: (p) => <span className="text-xs font-semibold">{p.biswa || 1} Biswa • {p.facing || 'East'}</span> },
            { key: 'price', label: 'Price ₹', align: 'right', sortValue: (p) => Number(p.price || 0), render: (p) => <span className="mono-num font-bold text-[#09090B]">₹{Number(p.price || 0).toLocaleString('en-IN')}</span> },
            {
              key: 'status',
              label: 'Status',
              render: (p) => (
                <select
                  value={String(p.status || 'AVAILABLE').toUpperCase()}
                  onChange={(e) => void runAction(async () => { await verticalsService.updatePlot(p.id, { status: e.target.value }); return `Plot marked ${e.target.value}`; })}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="BAYANA">BAYANA</option>
                  <option value="BOOKED">BOOKED</option>
                  <option value="SOLD">SOLD</option>
                </select>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (p) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => openNewBookingModal(p)} className="rounded-lg bg-emerald-600 border-0 px-2 py-1 text-[10.5px] font-bold text-white cursor-pointer">Book</button>
                  <button type="button" onClick={() => openEditPlotModal(p)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /></button>
                  <button type="button" onClick={() => setDeleteTarget({ title: `Delete "${p.number}"?`, description: 'Delete plot permanently?', onConfirm: async () => { await verticalsService.deletePlot(p.id); } })} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 5. BOOKINGS, BAYANA & REGISTRY */}
      {activeTab === 'plotting-bookings' && (
        <ModernDataList
          title="Bookings, Bayana & Registry"
          rows={bookings}
          getRowId={(b) => b.id}
          onViewRow={(b) => setViewBooking(b)}
          onBulkDelete={(rows, clear) => promptBulkDelete('Bookings', rows, clear, verticalsService.deletePlotBooking)}
          searchKeys={(b) => `${b.buyerName} ${b.buyerPhone || ''} ${b.notes || ''} ${b.status || ''}`}
          headerRight={<button type="button" onClick={() => openNewBookingModal()} className={btnPrimaryCls}><Plus size={14} /> Book / Bayana</button>}
          columns={[
            { key: 'buyer', label: 'Buyer', sortValue: (b) => b.buyerName, render: (b) => <div><div className="font-bold text-[#09090B]">{b.buyerName}</div><div className="text-[11px] text-zinc-500">{b.buyerPhone}</div></div> },
            { key: 'amt', label: 'Bayana / Total', align: 'right', render: (b) => <div className="text-right mono-num"><strong>₹{Number(b.tokenPaid || 0).toLocaleString('en-IN')}</strong> / ₹{Number(b.totalPrice || 0).toLocaleString('en-IN')}<div className="text-[10.5px] font-bold text-rose-600">Due ₹{Math.max(0, Number(b.totalPrice || 0) - Number(b.tokenPaid || 0)).toLocaleString('en-IN')}</div></div> },
            { key: 'status', label: 'Status', render: (b) => <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10.5px] font-bold text-indigo-800">{b.status}</span> },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (b) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => openCommissionModal(b)} className="rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-800 cursor-pointer">Commission</button>
                  <button type="button" onClick={() => openEditBookingModal(b)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /> Edit</button>
                  <button type="button" onClick={() => setDeleteTarget({ title: `Delete Booking "${b.buyerName}"?`, description: 'Remove booking?', onConfirm: async () => { await verticalsService.deletePlotBooking(b.id); } })} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 6. CUSTOMERS */}
      {activeTab === 'plotting-customers' && (
        <ModernDataList
          title="Plotting Customers"
          rows={customers}
          getRowId={(c) => c.id}
          onBulkDelete={(rows, clear) => promptBulkDelete('Customers', rows, clear, adminService.deleteParlourCustomer)}
          searchKeys={(c) => `${c.name} ${c.phone} ${c.email || ''}`}
          headerRight={<button type="button" onClick={() => { setFormError(''); setCustomerForm({ id: '', name: '', phone: '', email: '', address: '', notes: '' }); setCustomerModalOpen(true); }} className={btnPrimaryCls}><UserPlus size={14} /> Create Customer</button>}
          columns={[
            { key: 'name', label: 'Customer', sortValue: (c) => c.name, render: (c) => <div className="font-bold text-[#09090B]">{c.name}</div> },
            { key: 'phone', label: 'Phone', render: (c) => <span className="mono-num font-semibold">{c.phone}</span> },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (c) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => { setCustomerForm({ id: c.id, name: c.name || '', phone: c.phone || '', email: c.email || '', address: typeof c.address === 'string' ? c.address : '', notes: c.notes || '' }); setCustomerModalOpen(true); }} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /> Edit</button>
                  <button type="button" onClick={() => setDeleteTarget({ title: `Delete "${c.name}"?`, description: 'Delete customer?', onConfirm: async () => { await adminService.deleteParlourCustomer(c.id); } })} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 7. INQUIRIES */}
      {activeTab === 'plotting-inquiries' && (
        <ModernDataList
          title="Plotting Inquiries"
          rows={plottingInquiries}
          getRowId={(iq) => iq.id}
          onBulkDelete={(rows, clear) => promptBulkDelete('Inquiries', rows, clear, adminService.deleteParlourInquiry)}
          searchKeys={(iq) => `${iq.customerName} ${iq.customerPhone || ''} ${iq.serviceName || ''}`}
          headerRight={<button type="button" onClick={() => { setFormError(''); setInqForm({ id: '', customerName: '', customerPhone: '', serviceName: 'Plot / Land Inquiry', preferredDate: '', budget: '', status: 'NEW', notes: '' }); setInqModalOpen(true); }} className={btnPrimaryCls}><Plus size={14} /> Add Inquiry</button>}
          columns={[
            { key: 'name', label: 'Client', render: (iq) => <div><div className="font-bold text-[#09090B]">{iq.customerName}</div><div className="text-[11px] text-zinc-500">{iq.customerPhone} • {iq.serviceName}</div></div> },
            { key: 'status', label: 'Status', render: (iq) => <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10.5px] font-bold text-indigo-800">{iq.status}</span> },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (iq) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => { setInqForm({ id: iq.id, customerName: iq.customerName || '', customerPhone: iq.customerPhone || '', serviceName: iq.serviceName || '', preferredDate: iq.preferredDate || '', budget: iq.budget || '', status: iq.status || 'NEW', notes: iq.notes || '' }); setInqModalOpen(true); }} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /> Edit</button>
                  <button type="button" onClick={() => setDeleteTarget({ title: `Delete Inquiry?`, description: 'Remove inquiry?', onConfirm: async () => { await adminService.deleteParlourInquiry(iq.id); } })} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* ── MODALS ─────────────────────────────────────────────────────────── */}
      {/* Colony Modal */}
      <ModernModal open={colonyModalOpen} onClose={() => setColonyModalOpen(false)} title={colonyForm.id ? 'Edit Colony' : 'Add Colony / Site'}>
        <form onSubmit={handleSaveColony} className="space-y-3">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <input required placeholder="Colony / Township Name *" value={colonyForm.name} onChange={(e) => setColonyForm({ ...colonyForm, name: e.target.value })} className={inputCls} />
          <input placeholder="Location (e.g. Nai Bazzar, Sarnath)" value={colonyForm.location} onChange={(e) => setColonyForm({ ...colonyForm, location: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={0} placeholder="Rate per Sq.Yd ₹" value={colonyForm.pricePerSqYd} onChange={(e) => setColonyForm({ ...colonyForm, pricePerSqYd: e.target.value })} className={inputCls} />
            <input placeholder="Approved By / RERA" value={colonyForm.approvedBy} onChange={(e) => setColonyForm({ ...colonyForm, approvedBy: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Colony'}</button>
        </form>
      </ModernModal>

      {/* Rich Create Plot / Makan Modal (Scrollable) */}
      <ModernModal open={plotModalOpen} onClose={() => setPlotModalOpen(false)} title={plotForm.id ? `Edit ${plotForm.number}` : 'Create Plot / Makan'} maxWidth="max-w-3xl">
        <form onSubmit={handleSavePlot} className="max-h-[75vh] overflow-y-auto pr-1 space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}

          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Category (From Master)</label>
              <select value={plotForm.category} onChange={(e) => setPlotForm({ ...plotForm, category: e.target.value })} className={inputCls}>
                {(masters.categories || []).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Area / Colony Type (Optional)</label>
              <select value={plotForm.areaType} onChange={(e) => setPlotForm({ ...plotForm, areaType: e.target.value })} className={inputCls}>
                <option value="">-- Select Area Type --</option>
                {(masters.areaTypes || ['Colony', 'City / Shahar', 'Village / Gaon', 'Mixup (Shahar + Gaon)']).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Status</label>
              <select value={plotForm.status} onChange={(e) => setPlotForm({ ...plotForm, status: e.target.value })} className={inputCls}>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="BAYANA">BAYANA</option>
                <option value="BOOKED">BOOKED</option>
                <option value="SOLD">SOLD</option>
              </select>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <select value={plotForm.location} onChange={(e) => setPlotForm({ ...plotForm, location: e.target.value })} className={inputCls}>
              <option value="">Location / Village (Optional)</option>
              {(masters.locations || []).map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <select value={plotForm.district} onChange={(e) => setPlotForm({ ...plotForm, district: e.target.value })} className={inputCls}>
              <option value="">District (Optional)</option>
              {(masters.districts || []).map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={plotForm.state} onChange={(e) => setPlotForm({ ...plotForm, state: e.target.value })} className={inputCls}>
              <option value="">State (Optional)</option>
              {(masters.states || []).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <input placeholder="Permanent / Full Address & Post..." value={plotForm.fullAddress} onChange={(e) => setPlotForm({ ...plotForm, fullAddress: e.target.value })} className={inputCls} />

          <div className="grid gap-2 sm:grid-cols-5">
            <input type="number" step="0.1" min={0} placeholder="Biswa" value={plotForm.biswa} onChange={(e) => setPlotForm({ ...plotForm, biswa: e.target.value })} className={inputCls} />
            <input type="number" min={0} placeholder="Sq.Ft" value={plotForm.areaSqFt} onChange={(e) => setPlotForm({ ...plotForm, areaSqFt: e.target.value })} className={inputCls} />
            <input placeholder="H × W (e.g. 30×40)" value={plotForm.dimensions} onChange={(e) => setPlotForm({ ...plotForm, dimensions: e.target.value })} className={inputCls} />
            <select value={plotForm.facing} onChange={(e) => setPlotForm({ ...plotForm, facing: e.target.value })} className={inputCls}>
              <option value="East">East (Purab)</option>
              <option value="West">West (Pashchim)</option>
              <option value="North">North (Uttar)</option>
              <option value="South">South (Dakshin)</option>
              <option value="Corner">Corner Park Facing</option>
            </select>
            <input placeholder="Road Width / Ring Road Dist" value={plotForm.roadWidth} onChange={(e) => setPlotForm({ ...plotForm, roadWidth: e.target.value })} className={inputCls} />
          </div>

          {/* Conditional Makan / House Fields */}
          {isHouseCategory && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-2">
              <div className="font-bold text-indigo-900">Makan / Duplex Extra Details</div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" min={1} placeholder="Floors" value={plotForm.floors} onChange={(e) => setPlotForm({ ...plotForm, floors: e.target.value })} className={`${inputCls} bg-white`} />
                <input type="number" min={1} placeholder="Rooms" value={plotForm.rooms} onChange={(e) => setPlotForm({ ...plotForm, rooms: e.target.value })} className={`${inputCls} bg-white`} />
                <input type="number" min={1} placeholder="Bathrooms" value={plotForm.bathrooms} onChange={(e) => setPlotForm({ ...plotForm, bathrooms: e.target.value })} className={`${inputCls} bg-white`} />
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-1.5 font-semibold"><input type="checkbox" checked={plotForm.hasParking} onChange={(e) => setPlotForm({ ...plotForm, hasParking: e.target.checked })} /> Car Parking</label>
                <label className="inline-flex items-center gap-1.5 font-semibold"><input type="checkbox" checked={plotForm.loanAvailable} onChange={(e) => setPlotForm({ ...plotForm, loanAvailable: e.target.checked })} /> Loan Available</label>
              </div>
            </div>
          )}

          {/* Dynamic Amenities Checkboxes from Master Entries */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="text-[11px] font-bold text-zinc-600">Amenities (Manage options in Master Entries)</div>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {(masters.amenities || []).map((amenity) => {
                const checked = plotForm.selectedAmenities.includes(amenity);
                return (
                  <label key={amenity} className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setPlotForm((prev) => ({
                          ...prev,
                          selectedAmenities: e.target.checked
                            ? [...prev.selectedAmenities, amenity]
                            : prev.selectedAmenities.filter((x) => x !== amenity),
                        }))
                      }
                    />
                    {amenity}
                  </label>
                );
              })}
            </div>
          </div>

          <MultiFeatureInput label="Extra Features (Add More)" values={plotForm.features} onChange={(next) => setPlotForm({ ...plotForm, features: next })} placeholder="Add custom feature..." />

          {/* Nearby Services with Cloud Photo Picker & Video Link */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="font-bold text-[#09090B]">Nearby Services (Petrol Pump, Sarnath, Market, School)</div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center">
              <input placeholder="Place Name" value={newNearby.name} onChange={(e) => setNewNearby({ ...newNearby, name: e.target.value })} className={`${inputCls} sm:col-span-4 bg-white`} />
              <input placeholder="Distance (e.g. 500m)" value={newNearby.distance} onChange={(e) => setNewNearby({ ...newNearby, distance: e.target.value })} className={`${inputCls} sm:col-span-2 bg-white`} />
              <input placeholder="Video / Link URL" value={newNearby.mediaUrl || ''} onChange={(e) => setNewNearby({ ...newNearby, mediaUrl: e.target.value })} className={`${inputCls} sm:col-span-3 bg-white`} />
              <label className="sm:col-span-2 inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white px-2 py-2 text-[10.5px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100">
                {uploadingNearby ? 'Uploading...' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadNearbyPhoto(f);
                  }}
                />
              </label>
              <button type="button" onClick={() => { if (!newNearby.name.trim()) return; setPlotForm((prev) => ({ ...prev, nearbyServices: [...prev.nearbyServices, newNearby] })); setNewNearby({ name: '', distance: '', mediaUrl: '' }); }} className="sm:col-span-1 rounded-xl bg-[#09090B] border-0 py-2 text-white font-bold cursor-pointer">+</button>
            </div>
            {plotForm.nearbyServices.map((nb, i) => (
              <div key={i} className="flex items-center justify-between bg-white border border-zinc-200 rounded-lg px-2.5 py-1">
                <span className="truncate"><strong>{nb.name}</strong> — {nb.distance} {nb.mediaUrl ? <a href={nb.mediaUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 ml-1">Media ↗</a> : null}</span>
                <button type="button" onClick={() => setPlotForm((prev) => ({ ...prev, nearbyServices: prev.nearbyServices.filter((_, idx) => idx !== i) }))} className="border-0 bg-transparent text-rose-600 cursor-pointer font-bold">×</button>
              </div>
            ))}
          </div>

          <CloudinaryImagePicker label="Main Plot / Makan Photo (Cloud Upload)" folder="plotting-properties" value={plotForm.imageUrl} onChange={(url) => setPlotForm({ ...plotForm, imageUrl: url })} />

          {/* YouTube Video Links */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="flex items-center gap-2 font-bold"><Youtube size={14} className="text-rose-600" /> YouTube Video Links (Multiple)</div>
            <div className="flex gap-2">
              <input placeholder="Paste YouTube URL..." value={newVideoLink} onChange={(e) => setNewVideoLink(e.target.value)} className={`${inputCls} bg-white`} />
              <button type="button" onClick={() => { if (!newVideoLink.trim()) return; setPlotForm((prev) => ({ ...prev, youtubeLinks: [...prev.youtubeLinks, newVideoLink.trim()] })); setNewVideoLink(''); }} className={btnPrimaryCls}>+ Add</button>
            </div>
            {plotForm.youtubeLinks.map((yt, i) => (
              <div key={i} className="flex items-center justify-between bg-white border border-zinc-200 rounded-lg px-2.5 py-1">
                <a href={yt} target="_blank" rel="noopener noreferrer" className="text-indigo-700 truncate">{yt} <ExternalLink size={10} className="inline" /></a>
                <button type="button" onClick={() => setPlotForm((prev) => ({ ...prev, youtubeLinks: prev.youtubeLinks.filter((_, idx) => idx !== i) }))} className="border-0 bg-transparent text-rose-600 cursor-pointer font-bold">×</button>
              </div>
            ))}
          </div>

          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Plot / Makan'}</button>
        </form>
      </ModernModal>

      {/* Plot View Modal (Card-Wise UI) */}
      <ModernModal open={Boolean(viewPlot)} onClose={() => setViewPlot(null)} title={viewPlot?.number || 'Plot Details'} maxWidth="max-w-xl">
        {viewPlot && (
          <div className="space-y-3 text-xs">
            {Array.isArray(viewPlot.images) && viewPlot.images[0] && (
              <img
                src={viewPlot.images[0]}
                alt={viewPlot.number}
                className="w-full h-44 object-cover rounded-xl border border-zinc-200"
              />
            )}
            <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5">
              <div>
                <div className="text-sm font-extrabold text-[#09090B]">{viewPlot.number}</div>
                {viewPlot.location ? (
                  <div className="text-[11px] text-zinc-600 mt-0.5">
                    <MapPin size={11} className="inline mr-1" />{viewPlot.location}
                  </div>
                ) : null}
              </div>
              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10.5px] font-bold text-indigo-800">
                {String(viewPlot.status || 'AVAILABLE').toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
                <div className="text-[10px] font-bold text-zinc-500 uppercase">Area (Biswa)</div>
                <div className="mt-0.5 text-sm font-extrabold text-[#09090B]">{viewPlot.biswa || 1} Biswa</div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
                <div className="text-[10px] font-bold text-zinc-500 uppercase">Sq.Ft</div>
                <div className="mt-0.5 text-sm font-extrabold text-[#09090B]">{viewPlot.sizeSqFt || viewPlot.areaSqFt || '—'}</div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
                <div className="text-[10px] font-bold text-zinc-500 uppercase">Facing</div>
                <div className="mt-0.5 text-sm font-extrabold text-[#09090B]">{viewPlot.facing || '—'}</div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
                <div className="text-[10px] font-bold text-zinc-500 uppercase">Road Width</div>
                <div className="mt-0.5 text-sm font-extrabold text-[#09090B]">{viewPlot.roadWidth || '—'}</div>
              </div>
            </div>

            {(viewPlot.dimensions || viewPlot.familyZone) && (
              <div className="grid grid-cols-2 gap-2">
                {viewPlot.dimensions ? (
                  <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
                    <div className="text-[10px] font-bold text-zinc-500 uppercase">Dimensions</div>
                    <div className="mt-0.5 font-bold text-[#09090B]">{viewPlot.dimensions}</div>
                  </div>
                ) : null}
                {viewPlot.familyZone ? (
                  <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
                    <div className="text-[10px] font-bold text-zinc-500 uppercase">Category</div>
                    <div className="mt-0.5 font-bold text-[#09090B]">{viewPlot.familyZone}</div>
                  </div>
                ) : null}
              </div>
            )}

            {(viewPlot.landmark || viewPlot.description) && (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="text-[10px] font-bold text-zinc-500 uppercase mb-1">Details / Address</div>
                <div className="text-zinc-800 leading-relaxed">{viewPlot.landmark || viewPlot.description}</div>
              </div>
            )}

            {Array.isArray(viewPlot.amenities) && viewPlot.amenities.length > 0 && (
              <div className="rounded-xl border border-zinc-200 bg-white p-3">
                <div className="text-[10px] font-bold text-zinc-500 uppercase mb-1.5">Amenities</div>
                <div className="flex flex-wrap gap-1.5">
                  {viewPlot.amenities.map((a: string, i: number) => (
                    <span key={i} className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-semibold text-emerald-800">✓ {a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </ModernModal>

      {/* Booking View Modal (Card-Wise UI, no raw JSON) */}
      <ModernModal open={Boolean(viewBooking)} onClose={() => setViewBooking(null)} title={`Booking — ${viewBooking?.buyerName || ''}`} maxWidth="max-w-2xl">
        {viewBooking && (() => {
          const { text, payments, commissions } = parseBookingMeta(viewBooking.notes || '');
          const linkedPlot = allPlots.find((p) => p.id === viewBooking.plotId);
          const total = Number(viewBooking.totalPrice || 0);
          const paid = Number(viewBooking.tokenPaid || 0);
          const due = Math.max(0, total - paid);
          return (
            <div className="space-y-3 text-xs max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase">Buyer</div>
                  <div className="font-extrabold text-[#09090B] text-sm mt-0.5">{viewBooking.buyerName}</div>
                  <div className="text-zinc-600">{viewBooking.buyerPhone}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase">Plot / Makan</div>
                  <div className="font-extrabold text-[#09090B] text-sm mt-0.5">
                    {linkedPlot ? linkedPlot.number : viewBooking.plotId || '—'}
                  </div>
                  {linkedPlot?.location ? <div className="text-zinc-600">{linkedPlot.location}</div> : null}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase">Total Sale Price</div>
                  <div className="mono-num text-sm font-extrabold text-[#09090B] mt-0.5">₹{total.toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
                  <div className="text-[10px] font-bold text-emerald-700 uppercase">Total Paid</div>
                  <div className="mono-num text-sm font-extrabold text-emerald-900 mt-0.5">₹{paid.toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5">
                  <div className="text-[10px] font-bold text-rose-700 uppercase">Remaining Due</div>
                  <div className="mono-num text-sm font-extrabold text-rose-900 mt-0.5">₹{due.toLocaleString('en-IN')}</div>
                </div>
              </div>

              {payments.length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-white p-3 space-y-1.5">
                  <div className="text-[10px] font-bold text-emerald-800 uppercase">Payment History ({payments.length})</div>
                  {payments.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-lg bg-emerald-50/60 border border-emerald-100 px-2.5 py-1.5">
                      <span><strong>{p.mode}</strong> • {p.date}{p.reference ? ` • Ref: ${p.reference}` : ''}</span>
                      <span className="mono-num font-extrabold text-emerald-900">₹{Number(p.amount || 0).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}

              {commissions.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-white p-3 space-y-1.5">
                  <div className="text-[10px] font-bold text-amber-800 uppercase">Commission Distribution ({commissions.length})</div>
                  {commissions.map((c) => {
                    const cp = getCommPaidTotal(c);
                    const cd = Math.max(0, Number(c.amount || 0) - cp);
                    return (
                      <div key={c.id} className="flex items-center justify-between rounded-lg bg-amber-50/60 border border-amber-100 px-2.5 py-1.5">
                        <div>
                          <div className="font-bold text-[#09090B]">{c.name} <span className="text-[10px] text-zinc-500">({c.role})</span></div>
                          <div className="text-[10px] text-zinc-600">Paid: ₹{cp.toLocaleString('en-IN')} • Due: ₹{cd.toLocaleString('en-IN')}</div>
                        </div>
                        <span className="mono-num font-extrabold text-amber-900">₹{Number(c.amount || 0).toLocaleString('en-IN')}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {text && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase mb-1">Booking Notes</div>
                  <div className="text-zinc-800">{text}</div>
                </div>
              )}
            </div>
          );
        })()}
      </ModernModal>

      {/* Plot Booking / Bayana / Registry Modal (with Additional Payments Ledger) */}
      <ModernModal open={bookingModalOpen} onClose={() => setBookingModalOpen(false)} title={bookingForm.id ? 'Edit Plot Booking & Payments' : 'Book Plot / Bayana / Registry'} maxWidth="max-w-2xl">
        <form onSubmit={handleSaveBooking} className="max-h-[75vh] overflow-y-auto pr-1 space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Plot / Makan (Number, Location & ID) *</label>
            <select
              required
              value={bookingForm.plotId}
              onChange={(e) => {
                const p = allPlots.find((x) => x.id === e.target.value);
                setBookingForm({
                  ...bookingForm,
                  plotId: e.target.value,
                  totalPrice: !bookingForm.id && p ? String(Number(p.price || 0)) : bookingForm.totalPrice,
                  tokenPaid: !bookingForm.id && p ? String(Number(p.tokenAmount || 0)) : bookingForm.tokenPaid,
                });
              }}
              className={inputCls}
            >
              <option value="">Select Plot / Makan *</option>
              {allPlots.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.number} {p.location ? `• ${p.location}` : ''} (ID: {String(p.id).slice(-6)})
                </option>
              ))}
            </select>
          </div>
          <select value={bookingForm.customerId} onChange={(e) => { const c = customers.find((x) => x.id === e.target.value); setBookingForm({ ...bookingForm, customerId: e.target.value, buyerName: c ? c.name : bookingForm.buyerName, buyerPhone: c ? c.phone : bookingForm.buyerPhone, buyerEmail: c ? c.email || '' : bookingForm.buyerEmail }); }} className={inputCls}>
            <option value="">-- Select Saved Customer (Optional) --</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Buyer Name *" value={bookingForm.buyerName} onChange={(e) => setBookingForm({ ...bookingForm, buyerName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone *" value={bookingForm.buyerPhone} onChange={(e) => setBookingForm({ ...bookingForm, buyerPhone: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Total Sale Price ₹</label><input required type="number" min={0} value={bookingForm.totalPrice} onChange={(e) => setBookingForm({ ...bookingForm, totalPrice: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Total Paid (Bayana + Add.) ₹</label><input required type="number" min={0} value={bookingForm.tokenPaid} onChange={(e) => setBookingForm({ ...bookingForm, tokenPaid: e.target.value })} className={inputCls} /></div>
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 flex flex-col justify-center">
              <span className="text-[10px] font-bold text-rose-700">Remaining Due</span>
              <span className="mono-num text-xs font-extrabold text-rose-800">
                ₹{Math.max(0, Number(bookingForm.totalPrice || 0) - Number(bookingForm.tokenPaid || 0)).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Additional Payments Ledger (Cash / UPI / Cheque / Net Banking) */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2">
            <div className="font-bold text-emerald-900">Additional Payments History (Cash / UPI / Cheque / Net Banking)</div>
            <div className="grid grid-cols-2 sm:grid-cols-12 gap-1.5 items-center">
              <input type="date" value={newPayment.date} onChange={(e) => setNewPayment({ ...newPayment, date: e.target.value })} className={`${inputCls} sm:col-span-3 bg-white`} />
              <input type="number" min={0} placeholder="Amount ₹" value={newPayment.amount} onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })} className={`${inputCls} sm:col-span-2 bg-white`} />
              <select value={newPayment.mode} onChange={(e) => setNewPayment({ ...newPayment, mode: e.target.value as PlotPaymentEntry['mode'] })} className={`${inputCls} sm:col-span-2 bg-white`}>
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CHEQUE">Cheque</option>
                <option value="NET_BANKING">Net Banking</option>
              </select>
              <input
                placeholder={
                  newPayment.mode === 'UPI'
                    ? 'UPI Ref / ID'
                    : newPayment.mode === 'CHEQUE'
                    ? 'Cheque Number'
                    : newPayment.mode === 'NET_BANKING'
                    ? 'Txn ID / Bank Ref'
                    : 'Note (Optional)'
                }
                value={newPayment.reference}
                onChange={(e) => setNewPayment({ ...newPayment, reference: e.target.value })}
                className={`${inputCls} sm:col-span-4 bg-white`}
              />
              <button type="button" onClick={handleAddPaymentEntry} className="sm:col-span-1 rounded-xl bg-emerald-700 border-0 py-2 text-white font-bold cursor-pointer">+</button>
            </div>
            {bookingForm.payments.length > 0 && (
              <div className="space-y-1">
                {bookingForm.payments.map((pay) => (
                  <div key={pay.id} className="flex items-center justify-between rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5">
                    <span className="truncate">
                      <strong>₹{Number(pay.amount || 0).toLocaleString('en-IN')}</strong> • {pay.mode} • {pay.date}
                      {pay.reference ? ` • Ref: ${pay.reference}` : ''}
                    </span>
                    <button type="button" onClick={() => handleRemovePaymentEntry(pay.id)} className="border-0 bg-transparent text-rose-600 cursor-pointer font-bold">×</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Booking Date</label><input type="date" value={bookingForm.bookingDate} onChange={(e) => setBookingForm({ ...bookingForm, bookingDate: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Registry Date</label><input type="date" value={bookingForm.registryDate} onChange={(e) => setBookingForm({ ...bookingForm, registryDate: e.target.value })} className={inputCls} /></div>
          </div>
          <input placeholder="Gawahi / Witnesses (Names)" value={bookingForm.witnesses} onChange={(e) => setBookingForm({ ...bookingForm, witnesses: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <select value={bookingForm.docStatus} onChange={(e) => setBookingForm({ ...bookingForm, docStatus: e.target.value })} className={inputCls}>
              <option value="PENDING">Docs: Pending</option>
              <option value="VERIFIED">Docs: Verified</option>
            </select>
            <select value={bookingForm.status} onChange={(e) => setBookingForm({ ...bookingForm, status: e.target.value })} className={inputCls}>
              <option value="BAYANA">BAYANA</option>
              <option value="BOOKED">BOOKED</option>
              <option value="SOLD">SOLD / REGISTRY DONE</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <input placeholder="Agent / Notes..." value={bookingForm.notes} onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Booking'}</button>
        </form>
      </ModernModal>

      {/* Customer Modal */}
      <ModernModal open={customerModalOpen} onClose={() => setCustomerModalOpen(false)} title={customerForm.id ? 'Edit Customer' : 'Create Plotting Customer'}>
        <form onSubmit={handleSaveCustomer} className="space-y-3">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <input required placeholder="Full Name *" value={customerForm.name} onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} className={inputCls} />
          <input required placeholder="Phone *" value={customerForm.phone} onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })} className={inputCls} />
          <input placeholder="Address" value={customerForm.address} onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>Save Customer</button>
        </form>
      </ModernModal>

      {/* Inquiry Modal */}
      <ModernModal open={inqModalOpen} onClose={() => setInqModalOpen(false)} title={inqForm.id ? 'Edit Inquiry' : 'Add Plotting Inquiry'}>
        <form onSubmit={handleSaveInquiry} className="space-y-3">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <input required placeholder="Client Name *" value={inqForm.customerName} onChange={(e) => setInqForm({ ...inqForm, customerName: e.target.value })} className={inputCls} />
          <input required placeholder="Phone *" value={inqForm.customerPhone} onChange={(e) => setInqForm({ ...inqForm, customerPhone: e.target.value })} className={inputCls} />
          <input placeholder="Interested Plot / Area" value={inqForm.serviceName} onChange={(e) => setInqForm({ ...inqForm, serviceName: e.target.value })} className={inputCls} />
          <select value={inqForm.status} onChange={(e) => setInqForm({ ...inqForm, status: e.target.value })} className={inputCls}><option value="NEW">NEW</option><option value="CONTACTED">CONTACTED</option><option value="CONVERTED">CONVERTED</option><option value="CLOSED">CLOSED</option></select>
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>Save Inquiry</button>
        </form>
      </ModernModal>

      {/* Commission Distribution Modal (with Partial / More Payments) */}
      <ModernModal
        open={Boolean(commModalBooking)}
        onClose={() => setCommModalBooking(null)}
        title={`Commission Distribution — ${commModalBooking?.buyerName || ''}`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-3 text-xs">
          {(() => {
            const totalAgreed = commList.reduce((s, c) => s + Number(c.amount || 0), 0);
            const totalPaid = commList.reduce((s, c) => s + getCommPaidTotal(c), 0);
            const totalDue = Math.max(0, totalAgreed - totalPaid);
            return (
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
                  <div className="text-[10px] font-bold text-amber-800">Total Commission</div>
                  <div className="mono-num text-sm font-extrabold text-amber-900">₹{totalAgreed.toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
                  <div className="text-[10px] font-bold text-emerald-800">Total Paid</div>
                  <div className="mono-num text-sm font-extrabold text-emerald-900">₹{totalPaid.toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2">
                  <div className="text-[10px] font-bold text-rose-800">Remaining Due</div>
                  <div className="mono-num text-sm font-extrabold text-rose-900">₹{totalDue.toLocaleString('en-IN')}</div>
                </div>
              </div>
            );
          })()}

          <form onSubmit={handleAddCommission} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input required placeholder="Person Name *" value={newComm.name} onChange={(e) => setNewComm({ ...newComm, name: e.target.value })} className={`${inputCls} bg-white`} />
              <select value={newComm.role} onChange={(e) => setNewComm({ ...newComm, role: e.target.value })} className={`${inputCls} bg-white`}>
                <option value="Agent / Broker">Agent / Broker</option>
                <option value="Reference">Reference</option>
                <option value="Partner">Partner</option>
                <option value="Other">Other Expense</option>
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input required type="number" min={1} placeholder="Total ₹ *" value={newComm.amount} onChange={(e) => setNewComm({ ...newComm, amount: e.target.value })} className={`${inputCls} bg-white`} />
              <input type="number" min={0} placeholder="Paid Now ₹ (blank=full)" value={newComm.paidNow} onChange={(e) => setNewComm({ ...newComm, paidNow: e.target.value })} className={`${inputCls} bg-white`} />
              <input type="date" value={newComm.date} onChange={(e) => setNewComm({ ...newComm, date: e.target.value })} className={`${inputCls} bg-white`} />
              <input placeholder="Note (Optional)" value={newComm.note} onChange={(e) => setNewComm({ ...newComm, note: e.target.value })} className={`${inputCls} bg-white`} />
            </div>
            <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full`}>
              <Plus size={13} /> {savingForm ? 'Saving...' : 'Add Commission / Other Entry'}
            </button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {commList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-center text-zinc-500">
                No commission entries added yet.
              </div>
            ) : (
              commList.map((c) => {
                const paid = getCommPaidTotal(c);
                const due = Math.max(0, Number(c.amount || 0) - paid);
                const history = Array.isArray(c.payments) ? c.payments : [];
                return (
                  <div key={c.id} className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-[#09090B] truncate">
                          {c.name} <span className="text-[10.5px] font-semibold text-zinc-500">({c.role})</span>
                        </div>
                        <div className="text-[10.5px] text-zinc-500 mt-0.5">
                          Total: <strong>₹{Number(c.amount || 0).toLocaleString('en-IN')}</strong> •{' '}
                          <span className="text-emerald-700 font-bold">Paid: ₹{paid.toLocaleString('en-IN')}</span> •{' '}
                          <span className={due > 0 ? 'text-rose-600 font-bold' : 'text-emerald-700 font-bold'}>
                            {due > 0 ? `Due: ₹${due.toLocaleString('en-IN')}` : 'PAID FULL'}
                          </span>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setPayMoreCommId(payMoreCommId === c.id ? null : c.id);
                            setPayMoreForm({ amount: due > 0 ? String(due) : '', date: new Date().toISOString().slice(0, 10), note: '' });
                          }}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-800 cursor-pointer"
                        >
                          + More
                        </button>
                        <button
                          type="button"
                          onClick={() => void saveCommissions(commList.filter((x) => x.id !== c.id))}
                          className="border-0 bg-transparent text-rose-600 cursor-pointer font-bold p-0.5"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {history.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {history.map((h) => (
                          <span key={h.id} className="rounded bg-zinc-100 border border-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
                            ₹{Number(h.amount || 0).toLocaleString('en-IN')} ({h.date}){h.note ? ` • ${h.note}` : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    {payMoreCommId === c.id && (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 pt-1 border-t border-zinc-100">
                        <input type="number" min={1} placeholder="Amount ₹" value={payMoreForm.amount} onChange={(e) => setPayMoreForm({ ...payMoreForm, amount: e.target.value })} className={`${inputCls} sm:col-span-3`} />
                        <input type="date" value={payMoreForm.date} onChange={(e) => setPayMoreForm({ ...payMoreForm, date: e.target.value })} className={`${inputCls} sm:col-span-3`} />
                        <input placeholder="Note" value={payMoreForm.note} onChange={(e) => setPayMoreForm({ ...payMoreForm, note: e.target.value })} className={`${inputCls} sm:col-span-4`} />
                        <button type="button" onClick={() => handleAddCommInstallment(c.id)} className="sm:col-span-2 rounded-xl bg-emerald-700 border-0 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                          Save
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </ModernModal>

      <AdminConfirmModal target={deleteTarget} loading={deleting} error={deleteError} onConfirm={confirmDelete} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
