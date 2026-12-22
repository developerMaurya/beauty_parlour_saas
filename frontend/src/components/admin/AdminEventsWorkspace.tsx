'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Edit3,
  FileDown,
  Image as ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Wallet,
  Wrench,
  Youtube,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';
import { PriceCutDisplay } from '@/components/shell/PriceCutDisplay';
import { PhotoZoomLightbox, type LightboxPhoto } from '@/components/shell/PhotoZoomLightbox';
import { EventBillReceiptModal } from '@/components/admin/EventBillReceiptModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export type EventTabKey =
  | 'events-dashboard'
  | 'events-catalog'
  | 'events-packages'
  | 'events-customers'
  | 'events-bookings'
  | 'events-inquiries'
  | 'events-gallery';

interface Props {
  activeTab: EventTabKey;
  onSelectTab: (next: EventTabKey) => void;
  catalog: any[];
  bookings: any[];
  productions: any[];
  eventMedia: any[];
  customers: any[];
  inquiries: any[];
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

const EXPENSE_TYPES = [
  'LABOR',
  'DECORATION',
  'MAGIC',
  'FOG',
  'PYRO',
  'DRIVER',
  'DJ_SOUND',
  'OTHER',
] as const;

type ExpenseLine = {
  id: string;
  category: string;
  name: string;
  qty: string;
  rate: string;
};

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

function getBookingStatusStyle(st: string) {
  const s = String(st || 'CONFIRMED').toUpperCase();
  if (s === 'PAID' || s === 'COMPLETED') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (s === 'PARTIAL' || s === 'ADVANCE') return 'bg-amber-100 text-amber-800 border-amber-200';
  if (s === 'UNPAID' || s === 'CANCELLED') return 'bg-rose-100 text-rose-800 border-rose-200';
  return 'bg-indigo-100 text-indigo-800 border-indigo-200';
}

export function AdminEventsWorkspace({
  activeTab,
  onSelectTab,
  catalog,
  bookings,
  productions,
  eventMedia,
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

  // ── 2. EVENT CUSTOMERS CRUD ────────────────────────────────────────────────
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    id: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  function openNewCustomerModal() {
    setFormError('');
    setCustomerForm({ id: '', name: '', phone: '', email: '', address: '', notes: '' });
    setCustomerModalOpen(true);
  }

  function openEditCustomerModal(c: any) {
    setFormError('');
    setCustomerForm({
      id: c.id,
      name: c.name || '',
      phone: c.phone || '',
      email: c.email || '',
      address: typeof c.address === 'string' ? c.address : '',
      notes: c.notes || '',
    });
    setCustomerModalOpen(true);
  }

  async function handleSaveCustomer(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        name: customerForm.name.trim(),
        phone: customerForm.phone.trim(),
        email: customerForm.email.trim(),
        address: customerForm.address.trim(),
        notes: customerForm.notes.trim(),
      };
      if (customerForm.id) {
        await adminService.updateParlourCustomer(customerForm.id, payload);
        setMsg(`Updated customer "${payload.name}".`);
      } else {
        await adminService.createParlourCustomer(payload);
        setMsg(`Created customer "${payload.name}".`);
      }
      setCustomerModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save customer');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 3. EVENT BOOKINGS, INSTALLMENT PAYMENTS & SPEND CALCULATOR ─────────────
  const [viewBooking, setViewBooking] = useState<any | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    id: '',
    customerId: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    catalogItemId: '',
    itemName: '',
    eventDate: new Date().toISOString().slice(0, 10),
    paymentDate: new Date().toISOString().slice(0, 10),
    venue: '',
    totalAmount: '',
    advancePaid: '',
    paymentMode: 'CASH',
    status: 'ADVANCE',
    notes: '',
  });

  function openNewBookingModal(presetCatalog?: any) {
    setFormError('');
    setBookingForm({
      id: '',
      customerId: '',
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      catalogItemId: presetCatalog?.id || '',
      itemName: presetCatalog?.name || '',
      eventDate: new Date().toISOString().slice(0, 10),
      paymentDate: new Date().toISOString().slice(0, 10),
      venue: '',
      totalAmount: presetCatalog ? String(Number(presetCatalog.finalPrice || presetCatalog.rate || 0)) : '',
      advancePaid: '',
      paymentMode: 'CASH',
      status: 'ADVANCE',
      notes: '',
    });
    setBookingModalOpen(true);
  }

  function openEditBookingModal(b: any) {
    setFormError('');
    const matchedCust = customers.find((c) => c.phone && c.phone === b.customerPhone);
    setBookingForm({
      id: b.id,
      customerId: matchedCust?.id || '',
      customerName: b.customerName || '',
      customerPhone: b.customerPhone || '',
      customerEmail: b.customerEmail || '',
      catalogItemId: b.catalogItemId || '',
      itemName: b.itemName || '',
      eventDate: b.eventDate ? String(b.eventDate).slice(0, 10) : new Date().toISOString().slice(0, 10),
      paymentDate: b.paymentDate ? String(b.paymentDate).slice(0, 10) : new Date().toISOString().slice(0, 10),
      venue: b.venue || '',
      totalAmount: String(Number(b.totalAmount || 0)),
      advancePaid: String(Number(b.advancePaid || 0)),
      paymentMode: b.paymentMode || 'CASH',
      status: b.status || 'CONFIRMED',
      notes: b.notes || '',
    });
    setBookingModalOpen(true);
  }

  async function handleSaveBooking(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const total = Math.max(0, Number(bookingForm.totalAmount || 0));
      const paid = Math.max(0, Number(bookingForm.advancePaid || 0));
      const autoSt =
        bookingForm.status ||
        (paid >= total && total > 0 ? 'PAID' : paid > 0 ? 'ADVANCE' : 'UNPAID');

      const payload: Record<string, any> = {
        customerName: bookingForm.customerName.trim(),
        customerPhone: bookingForm.customerPhone.trim(),
        customerEmail: bookingForm.customerEmail.trim(),
        catalogItemId: bookingForm.catalogItemId || undefined,
        itemName: bookingForm.itemName.trim() || 'Event Booking',
        eventDate: bookingForm.eventDate,
        paymentDate: bookingForm.paymentDate,
        venue: bookingForm.venue.trim() || 'Varanasi Venue',
        totalAmount: total,
        advancePaid: paid,
        paymentMode: bookingForm.paymentMode,
        status: autoSt,
        notes: bookingForm.notes,
      };
      if (bookingForm.id) {
        await verticalsService.updateEventBooking(bookingForm.id, payload);
        setMsg(`Updated booking for ${payload.customerName}.`);
      } else {
        if (paid > 0) {
          payload.addOnCharges = [
            {
              id: `pay-${Date.now()}`,
              amount: paid,
              date: bookingForm.paymentDate || new Date().toISOString().slice(0, 10),
              mode: bookingForm.paymentMode,
              paidBy: payload.customerName,
              note: paid >= total && total > 0 ? 'Full Booking Payment' : 'Initial Advance Payment',
            },
          ];
        }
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

  // Dedicated Full-Page Sub-Views for Pay Ledger & Spend Kharcha Ledger
  const [subPage, setSubPage] = useState<{ mode: 'pay' | 'spend'; bookingId: string } | null>(null);
  const [billBooking, setBillBooking] = useState<any | null>(null);
  const [showAddPayForm, setShowAddPayForm] = useState(false);
  const [showAddSpendForm, setShowAddSpendForm] = useState(false);
  const [newSpendForm, setNewSpendForm] = useState({
    category: 'Labor',
    name: '',
    qty: '1',
    rate: '',
  });

  const activeSubBooking = useMemo(
    () => (subPage ? bookings.find((b) => b.id === subPage.bookingId) || null : null),
    [subPage, bookings],
  );

  function openPayPage(b: any) {
    setFormError('');
    setShowAddPayForm(false);
    setPayForm({
      amount: String(Math.max(0, Number(b.balanceAmount || 0))),
      date: new Date().toISOString().slice(0, 10),
      mode: b.paymentMode || 'CASH',
      paidBy: b.customerName || '',
      note: '',
    });
    setSubPage({ mode: 'pay', bookingId: b.id });
  }

  function openSpendPage(b: any) {
    setFormError('');
    setShowAddSpendForm(false);
    setNewSpendForm({ category: 'Labor', name: '', qty: '1', rate: '' });
    setSubPage({ mode: 'spend', bookingId: b.id });
  }

  async function handleSaveSingleSpend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSubBooking) return;
    const cat = newSpendForm.category.trim() || 'Other';
    const qty = Math.max(0, Number(newSpendForm.qty || 1));
    const rate = Math.max(0, Number(newSpendForm.rate || 0));
    const total = qty * rate;

    const existingCrew = Array.isArray(activeSubBooking.crewAssignments) ? [...activeSubBooking.crewAssignments] : [];
    const existingMats = Array.isArray(activeSubBooking.materialUsage) ? [...activeSubBooking.materialUsage] : [];
    const entry = {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: cat,
      name: newSpendForm.name.trim() || cat,
      qty,
      rate,
      total,
    };

    if (/labor|driver|crew|staff|helper/i.test(cat)) {
      existingCrew.push(entry);
    } else {
      existingMats.push(entry);
    }

    const expensesTotal = [...existingCrew, ...existingMats].reduce(
      (s: number, x: any) => s + Number(x?.total ?? Number(x?.qty || 1) * Number(x?.rate || x?.amount || 0)),
      0,
    );

    setFormError('');
    setSavingForm(true);
    try {
      await verticalsService.updateEventBooking(activeSubBooking.id, {
        crewAssignments: existingCrew,
        materialUsage: existingMats,
        expensesTotal,
        netProfit: Number(activeSubBooking.totalAmount || 0) - expensesTotal,
      });
      setMsg(`Added spend "${entry.name}" (₹${total.toLocaleString('en-IN')}).`);
      setNewSpendForm({ category: 'Labor', name: '', qty: '1', rate: '' });
      setShowAddSpendForm(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save spend');
    } finally {
      setSavingForm(false);
    }
  }

  async function handleDeleteSingleSpend(booking: any, targetId: string) {
    const existingCrew = (Array.isArray(booking.crewAssignments) ? booking.crewAssignments : []).filter((x: any) => x.id !== targetId);
    const existingMats = (Array.isArray(booking.materialUsage) ? booking.materialUsage : []).filter((x: any) => x.id !== targetId);
    const expensesTotal = [...existingCrew, ...existingMats].reduce(
      (s: number, x: any) => s + Number(x?.total ?? Number(x?.qty || 1) * Number(x?.rate || x?.amount || 0)),
      0,
    );
    await verticalsService.updateEventBooking(booking.id, {
      crewAssignments: existingCrew,
      materialUsage: existingMats,
      expensesTotal,
      netProfit: Number(booking.totalAmount || 0) - expensesTotal,
    });
    setMsg('Expense entry deleted.');
  }

  // Add Payment (Installment) Modal
  const [payBooking, setPayBooking] = useState<any | null>(null);
  const [payForm, setPayForm] = useState({
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    mode: 'CASH',
    paidBy: '',
    note: '',
  });

  function openAddPaymentModal(b: any) {
    setFormError('');
    setPayBooking(b);
    setPayForm({
      amount: String(Math.max(0, Number(b.balanceAmount || 0))),
      date: new Date().toISOString().slice(0, 10),
      mode: b.paymentMode || 'CASH',
      paidBy: b.customerName || '',
      note: '',
    });
  }

  async function handleAddPaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!payBooking) return;
    setFormError('');
    setSavingForm(true);
    try {
      const res: any = await verticalsService.updateEventBooking(payBooking.id, {
        addPayment: {
          amount: Number(payForm.amount || 0),
          date: payForm.date,
          mode: payForm.mode,
          paidBy: payForm.paidBy.trim() || payBooking.customerName,
          note: payForm.note.trim() || 'Installment Payment',
        },
        paymentMode: payForm.mode,
      });
      setMsg(`Payment of ₹${Number(payForm.amount || 0).toLocaleString('en-IN')} added for ${payBooking.customerName}.`);
      if (viewBooking?.id === payBooking.id && res?.data) setViewBooking(res.data);
      setPayBooking(null);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to add payment');
    } finally {
      setSavingForm(false);
    }
  }

  // Spend Payment (Event Expense & Profit Calculator) Modal
  const [spendBooking, setSpendBooking] = useState<any | null>(null);
  const [expenseLines, setExpenseLines] = useState<ExpenseLine[]>([]);

  function openSpendModal(b: any) {
    setFormError('');
    setSpendBooking(b);
    const existingCrew = Array.isArray(b.crewAssignments) ? b.crewAssignments : [];
    const existingMats = Array.isArray(b.materialUsage) ? b.materialUsage : [];
    const combined: ExpenseLine[] = [
      ...existingCrew.map((c: any, idx: number) => ({
        id: c.id || `crew-${idx}-${Date.now()}`,
        category: c.category || 'LABOR',
        name: c.name || 'Labor / Crew',
        qty: String(c.qty ?? 1),
        rate: String(c.rate ?? c.amountPaid ?? c.wage ?? 0),
      })),
      ...existingMats.map((m: any, idx: number) => ({
        id: m.id || `mat-${idx}-${Date.now()}`,
        category: m.category || 'OTHER',
        name: m.name || 'Material / Item',
        qty: String(m.qty ?? 1),
        rate: String(m.rate ?? m.amount ?? m.cost ?? 0),
      })),
    ];
    if (combined.length === 0) {
      combined.push(
        { id: `l-${Date.now()}-1`, category: 'LABOR', name: 'Labor / Helpers', qty: '3', rate: '0' },
        { id: `l-${Date.now()}-2`, category: 'DECORATION', name: 'Decoration Material', qty: '1', rate: '0' },
        { id: `l-${Date.now()}-3`, category: 'FOG', name: 'Fog Machine & Gas', qty: '1', rate: '0' },
        { id: `l-${Date.now()}-4`, category: 'PYRO', name: 'Cold Pyro Shots', qty: '4', rate: '0' },
        { id: `l-${Date.now()}-5`, category: 'DRIVER', name: 'Driver & Transport', qty: '1', rate: '0' },
      );
    }
    setExpenseLines(combined);
  }

  const totalSpendCalc = useMemo(
    () => expenseLines.reduce((sum, l) => sum + Math.max(0, Number(l.qty || 0)) * Math.max(0, Number(l.rate || 0)), 0),
    [expenseLines],
  );
  const spendNetProfit = useMemo(
    () => Number(spendBooking?.totalAmount || 0) - totalSpendCalc,
    [spendBooking, totalSpendCalc],
  );

  async function handleSaveExpenses(e: React.FormEvent) {
    e.preventDefault();
    if (!spendBooking) return;
    setFormError('');
    setSavingForm(true);
    try {
      const normalized = expenseLines
        .filter((l) => l.name.trim())
        .map((l) => {
          const qty = Math.max(0, Number(l.qty || 1));
          const rate = Math.max(0, Number(l.rate || 0));
          return {
            id: l.id,
            category: l.category,
            name: l.name.trim(),
            qty,
            rate,
            total: qty * rate,
          };
        });
      const crewAssignments = normalized.filter((x) => x.category === 'LABOR' || x.category === 'DRIVER');
      const materialUsage = normalized.filter((x) => x.category !== 'LABOR' && x.category !== 'DRIVER');
      const expensesTotal = normalized.reduce((s, x) => s + x.total, 0);

      await verticalsService.updateEventBooking(spendBooking.id, {
        crewAssignments,
        materialUsage,
        expensesTotal,
        netProfit: Number(spendBooking.totalAmount || 0) - expensesTotal,
      });
      setMsg(`Saved expenses (₹${expensesTotal.toLocaleString('en-IN')}) for ${spendBooking.customerName}.`);
      setSpendBooking(null);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save expenses');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 3b. EVENT INQUIRIES CRUD ───────────────────────────────────────────────
  const eventInquiries = useMemo(
    () => inquiries.filter((i) => String(i.serviceType || '').toLowerCase().includes('event')),
    [inquiries],
  );
  const [inqModalOpen, setInqModalOpen] = useState(false);
  const [inqForm, setInqForm] = useState({
    id: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    serviceName: '',
    preferredDate: '',
    budget: '',
    status: 'NEW',
    notes: '',
  });

  function openNewEventInqModal() {
    setFormError('');
    setInqForm({
      id: '',
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      customerAddress: '',
      serviceName: catalog[0]?.name || 'Wedding / Event Decor',
      preferredDate: '',
      budget: '',
      status: 'NEW',
      notes: '',
    });
    setInqModalOpen(true);
  }

  function openEditEventInqModal(iq: any) {
    setFormError('');
    setInqForm({
      id: iq.id,
      customerName: iq.customerName || '',
      customerPhone: iq.customerPhone || '',
      customerEmail: iq.customerEmail || '',
      customerAddress: iq.customerAddress || '',
      serviceName: iq.serviceName || '',
      preferredDate: iq.preferredDate || '',
      budget: iq.budget || '',
      status: iq.status || 'NEW',
      notes: iq.notes || '',
    });
    setInqModalOpen(true);
  }

  async function handleSaveEventInquiry(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload = {
        ...inqForm,
        serviceType: 'events',
      };
      if (inqForm.id) {
        await adminService.updateParlourInquiry(inqForm.id, payload);
        setMsg(`Updated inquiry for ${inqForm.customerName}.`);
      } else {
        await adminService.createParlourInquiry(payload);
        setMsg(`Created event inquiry for ${inqForm.customerName}.`);
      }
      setInqModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save inquiry');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 4. EVENT GALLERY STATE ─────────────────────────────────────────────────
  const [zoomPhoto, setZoomPhoto] = useState<LightboxPhoto | null>(null);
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
      <div className="w-full min-w-0">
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
              <Plus size={14} /> {type === 'PACKAGE' ? 'Create Package' : 'Create Event'}
            </button>
          }
          columns={[
            {
              key: 'image',
              label: 'Image',
              render: (ev) =>
                ev.imageUrl ? (
                  <img src={ev.imageUrl} alt={ev.name} className="h-11 w-12 rounded-xl border border-zinc-200 object-cover shrink-0" />
                ) : (
                  <div className="flex h-11 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-indigo-50 text-indigo-700">
                    {type === 'PACKAGE' ? <Layers size={16} /> : <Sparkles size={16} />}
                  </div>
                ),
            },
            {
              key: 'name',
              label: 'Event Name',
              sortValue: (ev) => ev.name,
              render: (ev) => (
                <div className="min-w-[180px] max-w-[290px]">
                  <div className="font-bold text-[13px] leading-snug text-[#09090B]">{ev.name}</div>
                  <div className="mt-0.5 text-[10.5px] font-semibold text-indigo-700">
                    {ev.categoryName || ev.category || 'Event'}
                  </div>
                </div>
              ),
            },
            {
              key: 'price',
              label: 'Price / Discount',
              align: 'right',
              sortValue: (ev) => Number(ev.finalPrice || ev.rate || 0),
              render: (ev) => {
                const rate = Number(ev.rate || 0);
                const finalP = Number(ev.finalPrice || 0);
                if (ev.showPrice === false || (rate <= 0 && finalP <= 0)) {
                  return <span className="text-[11px] font-bold text-zinc-500">Quote</span>;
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
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditEventModal(ev)}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                  >
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete "${ev.name}"?`,
                        description: 'Are you sure you want to delete this event item?',
                        onConfirm: async () => {
                          await verticalsService.deleteEventCatalogItem(ev.id);
                          setMsg(`Deleted "${ev.name}".`);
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
      </div>
    );
  }

  const totalBookingValue = bookings.reduce((s, b) => s + Number(b.totalAmount || 0), 0);
  const totalBookingPaid = bookings.reduce((s, b) => s + Number(b.advancePaid || 0), 0);
  const totalBookingDue = bookings.reduce((s, b) => s + Number(b.balanceAmount || 0), 0);
  const totalEventExpenses = bookings.reduce((s, b) => s + Number(b.expensesTotal || 0), 0);
  const totalEventProfit = totalBookingValue - totalEventExpenses;

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* 1. EVENTS DASHBOARD */}
      {activeTab === 'events-dashboard' && (
        <div className="space-y-4 min-w-0">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Total Events', value: eventItems.length, sub: `${activeEventsCount} Active • ${inactiveEventsCount} Off`, tab: 'events-catalog' as EventTabKey },
              { label: 'Packages', value: eventPackages.length, sub: 'Combo setups', tab: 'events-packages' as EventTabKey },
              { label: 'Bookings', value: bookings.length, sub: `${customers.length} customers`, tab: 'events-bookings' as EventTabKey },
              { label: 'Paid (Jama)', value: `₹${totalBookingPaid.toLocaleString('en-IN')}`, sub: `Deal ₹${totalBookingValue.toLocaleString('en-IN')}`, tab: 'events-bookings' as EventTabKey },
              { label: 'Due Balance', value: `₹${totalBookingDue.toLocaleString('en-IN')}`, sub: `Spend ₹${totalEventExpenses.toLocaleString('en-IN')}`, tab: 'events-bookings' as EventTabKey },
              { label: 'Net Margin', value: `₹${totalEventProfit.toLocaleString('en-IN')}`, sub: `${productions.length} productions`, tab: 'events-bookings' as EventTabKey },
            ].map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => onSelectTab(k.tab)}
                className="rounded-xl border border-[#E2E8F0] bg-white p-3 text-left cursor-pointer hover:border-indigo-400 transition min-w-0"
              >
                <span className="text-[10px] font-bold uppercase text-slate-500 block truncate">{k.label}</span>
                <p className="mono-num mt-1 text-base font-extrabold text-[#0F172A] m-0 truncate">{k.value}</p>
                <span className="mt-0.5 block text-[10.5px] text-slate-500 truncate">{k.sub}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => openNewEventModal('EVENT')} className={btnPrimaryCls}>
              <Plus size={14} /> Create Event
            </button>
            <button type="button" onClick={() => openNewEventModal('PACKAGE')} className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 cursor-pointer hover:bg-indigo-100">
              <Layers size={14} /> Create Package
            </button>
            <button type="button" onClick={() => openNewCustomerModal()} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100">
              <UserPlus size={14} /> Add Customer
            </button>
            <button type="button" onClick={() => openNewBookingModal()} className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 cursor-pointer hover:bg-emerald-100">
              <Calendar size={14} /> Book Event
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2 min-w-0">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2.5 min-w-0 overflow-hidden">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A] m-0 truncate">Events &amp; Packages</h3>
                <button type="button" onClick={() => onSelectTab('events-catalog')} className="border-0 bg-transparent text-xs font-bold text-indigo-600 cursor-pointer shrink-0">
                  All ({catalog.length}) →
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {catalog.length === 0 ? (
                  <p className="text-xs text-slate-500">No events created yet.</p>
                ) : (
                  catalog.slice(0, 6).map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs min-w-0">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {ev.imageUrl && (
                          <img src={ev.imageUrl} alt={ev.name} className="h-9 w-11 rounded-lg object-cover border border-zinc-200 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-[#09090B] truncate">{ev.name}</div>
                          <div className="text-[10.5px] text-slate-500 truncate">{ev.categoryName || ev.itemType}</div>
                        </div>
                      </div>
                      <div className="shrink-0">
                        <PriceCutDisplay
                          price={ev.rate}
                          discountPrice={Number(ev.finalPrice) > 0 && Number(ev.finalPrice) < Number(ev.rate) ? ev.finalPrice : 0}
                          align="right"
                          size="xs"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2.5 min-w-0 overflow-hidden">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A] m-0 truncate">Recent Bookings</h3>
                <button type="button" onClick={() => onSelectTab('events-bookings')} className="border-0 bg-transparent text-xs font-bold text-indigo-600 cursor-pointer shrink-0">
                  All ({bookings.length}) →
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {bookings.length === 0 ? (
                  <p className="text-xs text-slate-500">No bookings yet.</p>
                ) : (
                  bookings.slice(0, 6).map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs min-w-0">
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[#09090B] truncate">{b.customerName} • {b.itemName}</div>
                        <div className="text-[10.5px] text-slate-500 truncate">{b.eventDate} • {b.venue}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="mono-num font-bold text-emerald-700">₹{Number(b.advancePaid || 0).toLocaleString('en-IN')}</div>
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

      {/* 2. EVENTS CATALOG LIST */}
      {activeTab === 'events-catalog' && renderCatalogTable(eventItems, 'EVENT')}

      {/* 3. EVENT PACKAGES LIST */}
      {activeTab === 'events-packages' && renderCatalogTable(eventPackages, 'PACKAGE')}

      {/* 4. EVENT CUSTOMERS CRUD */}
      {activeTab === 'events-customers' && (
        <div className="w-full min-w-0">
          <ModernDataList
            title="Event Customers"
            rows={customers}
            getRowId={(c) => c.id}
            onBulkDelete={(selected, clear) => promptBulkDelete('Customers', selected, clear, adminService.deleteParlourCustomer)}
            searchKeys={(c) => `${c.name} ${c.phone} ${c.email || ''} ${typeof c.address === 'string' ? c.address : ''}`}
            headerRight={
              <button type="button" onClick={openNewCustomerModal} className={btnPrimaryCls}>
                <UserPlus size={14} /> Add Customer
              </button>
            }
            columns={[
              {
                key: 'name',
                label: 'Customer Name',
                sortValue: (c) => c.name,
                render: (c) => (
                  <div>
                    <div className="font-bold text-[#09090B]">{c.name}</div>
                    {c.email && <div className="text-[11px] text-zinc-500">{c.email}</div>}
                  </div>
                ),
              },
              { key: 'phone', label: 'Phone', render: (c) => <span className="mono-num font-semibold">{c.phone}</span> },
              {
                key: 'address',
                label: 'Address / Notes',
                render: (c) => (
                  <span className="text-xs text-zinc-600 line-clamp-1">
                    {typeof c.address === 'string' && c.address ? c.address : c.notes || '—'}
                  </span>
                ),
              },
              {
                key: 'actions',
                label: 'Manage',
                align: 'right',
                render: (c) => (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditCustomerModal(c)}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                    >
                      <Edit3 size={11} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          title: `Delete Customer "${c.name}"?`,
                          description: 'Remove this customer permanently?',
                          onConfirm: async () => {
                            await adminService.deleteParlourCustomer(c.id);
                            setMsg(`Deleted customer "${c.name}".`);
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
        </div>
      )}

      {/* 5. EVENT BOOKINGS, PAYMENTS & SPEND CALCULATOR */}
      {activeTab === 'events-bookings' && subPage?.mode === 'pay' && activeSubBooking && (() => {
        const b = activeSubBooking;
        const history: any[] = Array.isArray(b.addOnCharges) ? b.addOnCharges : [];
        return (
          <div className="w-full min-w-0 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setSubPage(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                >
                  <ArrowLeft size={14} /> Back to Bookings
                </button>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#09090B] truncate">
                    Payments — {b.customerName} ({b.customerPhone})
                  </div>
                  <div className="text-xs text-zinc-500 truncate">
                    {b.itemName} • {b.eventDate} • {b.venue || 'Varanasi'}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBillBooking(b)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                >
                  <FileDown size={14} /> Bill / PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setPayForm({
                      amount: String(Math.max(0, Number(b.balanceAmount || 0))),
                      date: new Date().toISOString().slice(0, 10),
                      mode: b.paymentMode || 'CASH',
                      paidBy: b.customerName || '',
                      note: '',
                    });
                    setShowAddPayForm((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-emerald-700"
                >
                  <Plus size={14} /> {showAddPayForm ? 'Close Form' : 'Add Payment'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <div className="text-[10px] font-bold uppercase text-zinc-500">Total Deal Price</div>
                <div className="mono-num text-lg font-extrabold text-[#09090B]">₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                <div className="text-[10px] font-bold uppercase text-emerald-700">Total Paid (Jama)</div>
                <div className="mono-num text-lg font-extrabold text-emerald-800">₹{Number(b.advancePaid || 0).toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5">
                <div className="text-[10px] font-bold uppercase text-rose-700">Remaining Due</div>
                <div className="mono-num text-lg font-extrabold text-rose-700">₹{Number(b.balanceAmount || 0).toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <div className="text-[10px] font-bold uppercase text-zinc-500">Payments Count</div>
                <div className="mono-num text-lg font-extrabold text-indigo-700">{history.length}</div>
              </div>
            </div>

            {showAddPayForm && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setFormError('');
                  setSavingForm(true);
                  try {
                    await verticalsService.updateEventBooking(b.id, {
                      addPayment: {
                        amount: Number(payForm.amount || 0),
                        date: payForm.date,
                        mode: payForm.mode,
                        paidBy: payForm.paidBy.trim() || b.customerName,
                        note: payForm.note.trim() || 'Installment Payment',
                      },
                      paymentMode: payForm.mode,
                    });
                    setMsg(`Added ₹${Number(payForm.amount || 0).toLocaleString('en-IN')} payment for ${b.customerName}.`);
                    setShowAddPayForm(false);
                    await onRefresh();
                  } catch (err: any) {
                    setFormError(err?.message || 'Failed to add payment');
                  } finally {
                    setSavingForm(false);
                  }
                }}
                className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3"
              >
                {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
                <div className="grid gap-2.5 sm:grid-cols-4">
                  <div>
                    <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Amount ₹ *</label>
                    <input required type="number" min={1} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className={`${inputCls} bg-white`} />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Payment Date *</label>
                    <input required type="date" value={payForm.date} onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} className={`${inputCls} bg-white`} />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Mode</label>
                    <select value={payForm.mode} onChange={(e) => setPayForm({ ...payForm, mode: e.target.value })} className={`${inputCls} bg-white`}>
                      <option value="CASH">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="BANK">Bank</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Who Paid (Kisne Diya) *</label>
                    <input required placeholder="Name" value={payForm.paidBy} onChange={(e) => setPayForm({ ...payForm, paidBy: e.target.value })} className={`${inputCls} bg-white`} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input placeholder="Note (e.g. Second installment / final payment)" value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} className={`${inputCls} bg-white flex-1 min-w-[200px]`} />
                  <button type="submit" disabled={savingForm} className="rounded-xl bg-emerald-600 border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-emerald-700">
                    {savingForm ? 'Saving...' : 'Save Payment'}
                  </button>
                </div>
              </form>
            )}

            <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-200 font-bold text-sm text-[#09090B]">
                Payment History Ledger (Kisne Kab Kitna Diya)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                  <thead className="bg-zinc-50 text-[10.5px] font-bold uppercase text-zinc-500">
                    <tr>
                      <th className="px-4 py-2.5 w-10 text-center">#</th>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Who Paid</th>
                      <th className="px-4 py-2.5">Mode</th>
                      <th className="px-4 py-2.5">Note</th>
                      <th className="px-4 py-2.5 text-right">Amount ₹</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {history.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-zinc-500">No installment payments recorded yet. Click &quot;Add Payment&quot; above.</td></tr>
                    ) : (
                      history.map((pm: any, idx: number) => (
                        <tr key={pm.id || idx}>
                          <td className="px-4 py-3 text-center text-zinc-500 mono-num">{idx + 1}</td>
                          <td className="px-4 py-3 font-semibold">{pm.date || '—'}</td>
                          <td className="px-4 py-3 font-bold text-[#09090B]">{pm.paidBy || b.customerName}</td>
                          <td className="px-4 py-3"><span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-800">{pm.mode || 'CASH'}</span></td>
                          <td className="px-4 py-3 text-zinc-600">{pm.note || 'Installment'}</td>
                          <td className="px-4 py-3 text-right mono-num font-extrabold text-emerald-700">+₹{Number(pm.amount || 0).toLocaleString('en-IN')}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {activeTab === 'events-bookings' && subPage?.mode === 'spend' && activeSubBooking && (() => {
        const b = activeSubBooking;
        const allSpends: any[] = [
          ...(Array.isArray(b.crewAssignments) ? b.crewAssignments : []),
          ...(Array.isArray(b.materialUsage) ? b.materialUsage : []),
        ];
        const totalSpendVal = allSpends.reduce(
          (s: number, x: any) => s + Number(x?.total ?? Number(x?.qty || 1) * Number(x?.rate || x?.amount || 0)),
          0,
        );
        const netMarginVal = Number(b.totalAmount || 0) - totalSpendVal;
        const formPreviewTotal = Math.max(0, Number(newSpendForm.qty || 0)) * Math.max(0, Number(newSpendForm.rate || 0));

        return (
          <div className="w-full min-w-0 space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setSubPage(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                >
                  <ArrowLeft size={14} /> Back to Bookings
                </button>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#09090B] truncate">
                    Event Spend / Kharcha — {b.customerName}
                  </div>
                  <div className="text-xs text-zinc-500 truncate">
                    {b.itemName} • {b.eventDate} • {b.venue || 'Varanasi'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormError('');
                  setShowAddSpendForm((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-amber-700"
              >
                <Plus size={14} /> {showAddSpendForm ? 'Close Form' : 'Add Spend'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <div className="text-[10px] font-bold uppercase text-zinc-500">Event Deal Price</div>
                <div className="mono-num text-lg font-extrabold text-[#09090B]">₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                <div className="text-[10px] font-bold uppercase text-amber-800">Total Spend (Kharcha)</div>
                <div className="mono-num text-lg font-extrabold text-amber-900">₹{totalSpendVal.toLocaleString('en-IN')}</div>
              </div>
              <div className={`rounded-xl border p-3.5 ${netMarginVal >= 0 ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'}`}>
                <div className={`text-[10px] font-bold uppercase ${netMarginVal >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>Net Bachat (Profit)</div>
                <div className={`mono-num text-lg font-extrabold ${netMarginVal >= 0 ? 'text-emerald-800' : 'text-rose-800'}`}>₹{netMarginVal.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <div className="text-[10px] font-bold uppercase text-zinc-500">Entries Count</div>
                <div className="mono-num text-lg font-extrabold text-indigo-700">{allSpends.length}</div>
              </div>
            </div>

            {showAddSpendForm && (
              <form onSubmit={handleSaveSingleSpend} className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 space-y-3">
                {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10.5px] font-bold text-zinc-600 mr-1">Quick Type:</span>
                  {['Labor', 'Driver', 'Decoration', 'Magic', 'Fog', 'Pyro', 'DJ / Sound', 'Other'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewSpendForm((prev) => ({ ...prev, category: t, name: prev.name || t }))}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        newSpendForm.category.toLowerCase() === t.toLowerCase()
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-white text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="grid gap-2.5 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Type (Khud Type Karein) *</label>
                    <input required placeholder="e.g. Labor / Driver / Fog" value={newSpendForm.category} onChange={(e) => setNewSpendForm({ ...newSpendForm, category: e.target.value })} className={`${inputCls} bg-white`} />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Name / Item *</label>
                    <input required placeholder="e.g. Stage Helpers" value={newSpendForm.name} onChange={(e) => setNewSpendForm({ ...newSpendForm, name: e.target.value })} className={`${inputCls} bg-white`} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Persons / Qty</label>
                    <input required type="number" min={1} value={newSpendForm.qty} onChange={(e) => setNewSpendForm({ ...newSpendForm, qty: e.target.value })} className={`${inputCls} bg-white`} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Price / Rate ₹ *</label>
                    <input required type="number" min={0} placeholder="0" value={newSpendForm.rate} onChange={(e) => setNewSpendForm({ ...newSpendForm, rate: e.target.value })} className={`${inputCls} bg-white`} />
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={savingForm} className="w-full rounded-xl bg-amber-600 border-0 px-3 py-2 text-xs font-bold text-white cursor-pointer hover:bg-amber-700">
                      {savingForm ? 'Saving...' : `Save (₹${formPreviewTotal.toLocaleString('en-IN')})`}
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-200 font-bold text-sm text-[#09090B]">
                Event Spend History (Total Kharcha: ₹{totalSpendVal.toLocaleString('en-IN')})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] border-collapse text-left text-xs">
                  <thead className="bg-zinc-50 text-[10.5px] font-bold uppercase text-zinc-500">
                    <tr>
                      <th className="px-4 py-2.5 w-10 text-center">#</th>
                      <th className="px-4 py-2.5">Type</th>
                      <th className="px-4 py-2.5">Name / Description</th>
                      <th className="px-4 py-2.5 text-center">Persons / Qty</th>
                      <th className="px-4 py-2.5 text-right">Rate ₹</th>
                      <th className="px-4 py-2.5 text-right">Total ₹</th>
                      <th className="px-4 py-2.5 w-14 text-center">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {allSpends.length === 0 ? (
                      <tr><td colSpan={7} className="px-4 py-8 text-center text-zinc-500">No expenses added yet. Click &quot;Add Spend&quot; above.</td></tr>
                    ) : (
                      allSpends.map((sp: any, idx: number) => {
                        const qty = Number(sp.qty ?? 1);
                        const rate = Number(sp.rate ?? sp.amount ?? sp.amountPaid ?? 0);
                        const tot = Number(sp.total ?? qty * rate);
                        return (
                          <tr key={sp.id || idx}>
                            <td className="px-4 py-3 text-center text-zinc-500 mono-num">{idx + 1}</td>
                            <td className="px-4 py-3"><span className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">{sp.category || 'Other'}</span></td>
                            <td className="px-4 py-3 font-bold text-[#09090B]">{sp.name || 'Expense'}</td>
                            <td className="px-4 py-3 text-center mono-num font-semibold">{qty}</td>
                            <td className="px-4 py-3 text-right mono-num">₹{rate.toLocaleString('en-IN')}</td>
                            <td className="px-4 py-3 text-right mono-num font-extrabold text-[#09090B]">₹{tot.toLocaleString('en-IN')}</td>
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    title: `Delete "${sp.name}"?`,
                                    description: 'Remove this expense line and recalculate net profit?',
                                    onConfirm: () => handleDeleteSingleSpend(b, sp.id),
                                  })
                                }
                                className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {activeTab === 'events-bookings' && !subPage && (
        <div className="w-full min-w-0">
          <ModernDataList
            title="Event Bookings, Payments & Spend"
            rows={bookings}
            getRowId={(b) => b.id}
            onViewRow={(b) => setViewBooking(b)}
            onBulkDelete={(selected, clear) => promptBulkDelete('Event Bookings', selected, clear, verticalsService.deleteEventBooking)}
            searchKeys={(b) => `${b.bookingNumber || ''} ${b.customerName} ${b.customerPhone} ${b.itemName} ${b.venue || ''}`}
            filterOptions={[
              { value: 'ADVANCE', label: 'Advance' },
              { value: 'PARTIAL', label: 'Partial' },
              { value: 'PAID', label: 'Paid / Complete' },
              { value: 'UNPAID', label: 'Unpaid' },
              { value: 'COMPLETED', label: 'Completed' },
              { value: 'CONFIRMED', label: 'Confirmed' },
            ]}
            getFilterValue={(b) => String(b.status || 'CONFIRMED').toUpperCase()}
            headerRight={
              <button type="button" onClick={() => openNewBookingModal()} className={btnPrimaryCls}>
                <Plus size={14} /> Book Event
              </button>
            }
            columns={[
              {
                key: 'customer',
                label: 'Client & Event',
                sortValue: (b) => b.customerName,
                render: (b) => (
                  <div className="min-w-[170px]">
                    <div className="font-bold text-[#09090B]">{b.customerName}</div>
                    <div className="text-[11px] text-zinc-500">{b.customerPhone}</div>
                    <div className="text-[11px] font-semibold text-indigo-700 mt-0.5 line-clamp-1">{b.itemName}</div>
                  </div>
                ),
              },
              {
                key: 'date',
                label: 'Date & Venue',
                sortValue: (b) => b.eventDate || '',
                render: (b) => (
                  <div className="text-xs min-w-[110px]">
                    <div className="font-bold text-[#09090B]">{b.eventDate || 'TBD'}</div>
                    <div className="text-[11px] text-zinc-500 line-clamp-1">{b.venue || 'Varanasi'}</div>
                  </div>
                ),
              },
              {
                key: 'amt',
                label: 'Paid / Due / Spend',
                align: 'right',
                sortValue: (b) => Number(b.totalAmount || 0),
                render: (b) => (
                  <div className="text-right whitespace-nowrap">
                    <div className="mono-num font-bold text-[#09090B]">
                      ₹{Number(b.advancePaid || 0).toLocaleString('en-IN')} / ₹{Number(b.totalAmount || 0).toLocaleString('en-IN')}
                    </div>
                    {Number(b.balanceAmount || 0) > 0 && (
                      <div className="mono-num text-[10.5px] font-bold text-rose-600">Due: ₹{Number(b.balanceAmount).toLocaleString('en-IN')}</div>
                    )}
                    {Number(b.expensesTotal || 0) > 0 && (
                      <div className="mono-num text-[10px] font-semibold text-indigo-700">
                        Spend: ₹{Number(b.expensesTotal).toLocaleString('en-IN')} • Net ₹{Number(b.netProfit || 0).toLocaleString('en-IN')}
                      </div>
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
                    className={`rounded-lg border px-2 py-1 text-[10.5px] font-bold cursor-pointer ${getBookingStatusStyle(b.status)}`}
                  >
                    <option value="ADVANCE">ADVANCE</option>
                    <option value="PARTIAL">PARTIAL</option>
                    <option value="PAID">PAID</option>
                    <option value="UNPAID">UNPAID</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                ),
              },
              {
                key: 'quickActions',
                label: 'Action',
                align: 'center',
                render: (b) => (
                  <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openPayPage(b)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 border-0 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer hover:bg-emerald-700"
                    >
                      <Wallet size={11} /> Pay
                    </button>
                    <button
                      type="button"
                      onClick={() => openSpendPage(b)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 cursor-pointer hover:bg-amber-100"
                    >
                      <Wrench size={11} /> Spend
                    </button>
                  </div>
                ),
              },
              {
                key: 'actions',
                label: 'Manage',
                align: 'right',
                render: (b) => (
                  <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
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
                      title="Delete Booking"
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

      {/* 5b. EVENT INQUIRIES CRUD */}
      {activeTab === 'events-inquiries' && (
        <div className="w-full min-w-0">
          <ModernDataList
            title="Event Inquiries"
            rows={eventInquiries}
            getRowId={(iq) => iq.id}
            onBulkDelete={(selected, clear) => promptBulkDelete('Event Inquiries', selected, clear, adminService.deleteParlourInquiry)}
            searchKeys={(iq) => `${iq.inquiryNumber || ''} ${iq.customerName} ${iq.customerPhone || ''} ${iq.serviceName || ''} ${iq.notes || ''}`}
            filterOptions={[
              { value: 'NEW', label: 'New' },
              { value: 'CONTACTED', label: 'Contacted' },
              { value: 'CONVERTED', label: 'Converted' },
              { value: 'CLOSED', label: 'Closed' },
            ]}
            getFilterValue={(iq) => String(iq.status || 'NEW').toUpperCase()}
            headerRight={
              <button type="button" onClick={openNewEventInqModal} className={btnPrimaryCls}>
                <Plus size={14} /> Add Inquiry
              </button>
            }
            columns={[
              {
                key: 'customer',
                label: 'Client & Event',
                sortValue: (iq) => iq.customerName,
                render: (iq) => (
                  <div className="min-w-[180px]">
                    <div className="font-bold text-[#09090B]">{iq.customerName}</div>
                    <div className="text-[11px] text-zinc-500">{iq.customerPhone || '—'} • {iq.serviceName}</div>
                  </div>
                ),
              },
              {
                key: 'date',
                label: 'Preferred Date / Budget',
                render: (iq) => (
                  <div className="text-xs">
                    <div className="font-semibold text-[#09090B]">{iq.preferredDate || 'Flexible'}</div>
                    {iq.budget && <div className="text-[11px] text-indigo-700 font-bold">₹{iq.budget}</div>}
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (iq) => (
                  <select
                    value={String(iq.status || 'NEW').toUpperCase()}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      void runAction(async () => {
                        await adminService.updateParlourInquiry(iq.id, { status: nextStatus });
                        return `Inquiry marked ${nextStatus}.`;
                      });
                    }}
                    className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="CONVERTED">CONVERTED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                ),
              },
              {
                key: 'actions',
                label: 'Manage',
                align: 'right',
                render: (iq) => (
                  <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    {String(iq.status || '').toUpperCase() !== 'CONVERTED' && (
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(async () => {
                            await adminService.convertParlourInquiry(iq.id);
                            return `${iq.customerName} converted to Customer.`;
                          })
                        }
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-800 cursor-pointer"
                      >
                        Convert
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditEventInqModal(iq)}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                    >
                      <Edit3 size={11} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          title: `Delete Inquiry "${iq.customerName}"?`,
                          description: 'Remove this event inquiry permanently?',
                          onConfirm: async () => {
                            await adminService.deleteParlourInquiry(iq.id);
                            setMsg(`Deleted inquiry for ${iq.customerName}.`);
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
        </div>
      )}

      {/* 6. EVENT GALLERY */}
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
                      <img
                        src={m.url}
                        alt={m.title}
                        onClick={() => setZoomPhoto({ url: m.url, title: m.title, category: m.category || 'Stage Setup' })}
                        className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform duration-200"
                        title="Click to View & Zoom"
                      />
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
      {/* Create / Edit Event or Package */}
      <ModernModal
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={eventForm.id ? `Edit ${eventForm.itemType === 'PACKAGE' ? 'Package' : 'Event'}` : `Create ${eventForm.itemType === 'PACKAGE' ? 'Event Package' : 'New Event'}`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveEvent} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}

          <div>
            <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Event / Package Name *</label>
            <input required placeholder="e.g. Royal Aadiyogi Theme Wedding Stage" value={eventForm.name} onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })} className={inputCls} />
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Type</label>
              <select value={eventForm.itemType} onChange={(e) => setEventForm({ ...eventForm, itemType: e.target.value === 'PACKAGE' ? 'PACKAGE' : 'EVENT' })} className={inputCls}>
                <option value="EVENT">Event</option>
                <option value="PACKAGE">Package</option>
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Category</label>
              <select
                value={eventForm.category}
                onChange={(e) => {
                  const found = EVENT_CATEGORIES.find((c) => c.code === e.target.value);
                  setEventForm({ ...eventForm, category: e.target.value, categoryName: found ? found.label : eventForm.categoryName });
                }}
                className={inputCls}
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Display Label</label>
              <input value={eventForm.categoryName} onChange={(e) => setEventForm({ ...eventForm, categoryName: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Price (₹) *</label>
              <input type="number" min={0} value={eventForm.rate} onChange={(e) => setEventForm({ ...eventForm, rate: e.target.value })} className={`${inputCls} bg-white`} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Discount (₹)</label>
              <input type="number" min={0} value={eventForm.discount} onChange={(e) => setEventForm({ ...eventForm, discount: e.target.value })} className={`${inputCls} bg-white`} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-emerald-800 mb-0.5">Final Pay (₹)</label>
              <input readOnly value={rateNum > 0 ? `₹${finalPricePreview.toLocaleString('en-IN')}` : 'Quote'} className={`${inputCls} bg-white font-extrabold text-emerald-700`} />
            </div>
          </div>

          {eventForm.itemType === 'PACKAGE' && eventItems.length > 0 && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-indigo-950">Included Events ({eventForm.includedServiceIds.length})</span>
                <select
                  value=""
                  onChange={(e) => {
                    const id = e.target.value;
                    if (!id) return;
                    setEventForm((prev) => ({
                      ...prev,
                      includedServiceIds: prev.includedServiceIds.includes(id) ? prev.includedServiceIds : [...prev.includedServiceIds, id],
                    }));
                  }}
                  className={`${inputCls} w-auto bg-white py-1`}
                >
                  <option value="">+ Add Event...</option>
                  {eventItems.map((it) => (
                    <option key={it.id} value={it.id}>{it.name}</option>
                  ))}
                </select>
              </div>
              {eventForm.includedServiceIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {eventForm.includedServiceIds.map((sid) => {
                    const srv = eventItems.find((x) => x.id === sid);
                    return (
                      <span key={sid} className="inline-flex items-center gap-1 rounded-lg bg-white border border-indigo-200 px-2 py-0.5 text-[11px] font-bold">
                        {srv?.name || sid}
                        <button type="button" onClick={() => setEventForm((prev) => ({ ...prev, includedServiceIds: prev.includedServiceIds.filter((x) => x !== sid) }))} className="border-0 bg-transparent text-rose-600 cursor-pointer p-0">×</button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <textarea rows={2} placeholder="Event description..." value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} className={inputCls} />

          <MultiFeatureInput
            label="Features (Multiple)"
            values={eventForm.features}
            onChange={(next) => setEventForm({ ...eventForm, features: next })}
            placeholder="Add feature..."
            suggestions={['3D Floral Stage', 'Cold Pyro SFX', 'JBL DJ Setup', 'DMX Lighting', '6-Crew Team']}
          />

          <CloudinaryImagePicker
            label="Cover Photo"
            folder="jay-gurudev-events"
            value={eventForm.imageUrl}
            onChange={(url) => setEventForm({ ...eventForm, imageUrl: url })}
          />

          <div className="grid gap-2 sm:grid-cols-3">
            <input placeholder="Setup Time" value={eventForm.setupTime} onChange={(e) => setEventForm({ ...eventForm, setupTime: e.target.value })} className={inputCls} />
            <input placeholder="Crew Size" value={eventForm.crewSize} onChange={(e) => setEventForm({ ...eventForm, crewSize: e.target.value })} className={inputCls} />
            <select value={eventForm.status} onChange={(e) => setEventForm({ ...eventForm, status: e.target.value })} className={inputCls}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5 disabled:opacity-50`}>
            {savingForm ? 'Saving...' : eventForm.id ? 'Update Event' : 'Save Event'}
          </button>
        </form>
      </ModernModal>

      {/* Event Full Details View */}
      <ModernModal open={Boolean(viewEvent)} onClose={() => setViewEvent(null)} title={viewEvent?.name || 'Event Details'} maxWidth="max-w-xl">
        {viewEvent && (
          <div className="space-y-3 text-xs">
            {viewEvent.imageUrl && <img src={viewEvent.imageUrl} alt={viewEvent.name} className="w-full aspect-[16/9] object-cover rounded-2xl border border-zinc-200" />}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-zinc-100 p-2.5"><div className="text-[10px] font-bold text-zinc-500">RATE</div><div className="mono-num font-bold">₹{Number(viewEvent.rate || 0).toLocaleString('en-IN')}</div></div>
              <div className="rounded-xl bg-emerald-50 p-2.5"><div className="text-[10px] font-bold text-emerald-700">DISCOUNT</div><div className="mono-num font-bold text-emerald-700">-₹{Number(viewEvent.discount || 0).toLocaleString('en-IN')}</div></div>
              <div className="rounded-xl bg-[#09090B] text-white p-2.5"><div className="text-[10px] font-bold text-amber-300">FINAL PAY</div><div className="mono-num font-bold">₹{Number(viewEvent.finalPrice || viewEvent.rate || 0).toLocaleString('en-IN')}</div></div>
            </div>
            {viewEvent.description && <p className="m-0 text-zinc-700 rounded-xl border border-zinc-200 p-3">{viewEvent.description}</p>}
            {Array.isArray(viewEvent.features) && viewEvent.features.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {viewEvent.features.map((ft: string, i: number) => (
                  <span key={i} className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">✓ {ft}</span>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => { const t = viewEvent; setViewEvent(null); openNewBookingModal(t); }} className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold cursor-pointer">Book Event</button>
              <button type="button" onClick={() => { const t = viewEvent; setViewEvent(null); openEditEventModal(t); }} className={btnPrimaryCls}>Edit</button>
            </div>
          </div>
        )}
      </ModernModal>

      {/* Event Customer Create/Edit Modal */}
      <ModernModal open={customerModalOpen} onClose={() => setCustomerModalOpen(false)} title={customerForm.id ? 'Edit Customer' : 'Create Event Customer'}>
        <form onSubmit={handleSaveCustomer} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <input required placeholder="Full Name *" value={customerForm.name} onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Phone *" value={customerForm.phone} onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })} className={inputCls} />
            <input type="email" placeholder="Email (Opt)" value={customerForm.email} onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })} className={inputCls} />
          </div>
          <input placeholder="Address" value={customerForm.address} onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })} className={inputCls} />
          <textarea rows={2} placeholder="Notes..." value={customerForm.notes} onChange={(e) => setCustomerForm({ ...customerForm, notes: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Customer'}</button>
        </form>
      </ModernModal>

      {/* Create / Edit Event Booking Modal (With DB Customer Dropdown) */}
      <ModernModal open={bookingModalOpen} onClose={() => setBookingModalOpen(false)} title={bookingForm.id ? 'Edit Event Booking' : 'Book Event'} maxWidth="max-w-lg">
        <form onSubmit={handleSaveBooking} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}

          <div>
            <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Select Customer from DB (Optional)</label>
            <select
              value={bookingForm.customerId}
              onChange={(e) => {
                const c = customers.find((x) => x.id === e.target.value);
                setBookingForm({
                  ...bookingForm,
                  customerId: e.target.value,
                  customerName: c ? c.name : bookingForm.customerName,
                  customerPhone: c ? c.phone : bookingForm.customerPhone,
                  customerEmail: c ? c.email || '' : bookingForm.customerEmail,
                });
              }}
              className={inputCls}
            >
              <option value="">-- Choose Saved Customer or Type Below --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
              ))}
            </select>
          </div>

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
            <option value="">-- Select Event / Package --</option>
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>{c.name} — ₹{Number(c.finalPrice || c.rate || 0).toLocaleString('en-IN')}</option>
            ))}
          </select>

          <input required placeholder="Event Title *" value={bookingForm.itemName} onChange={(e) => setBookingForm({ ...bookingForm, itemName: e.target.value })} className={inputCls} />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Event Date *</label>
              <input required type="date" value={bookingForm.eventDate} onChange={(e) => setBookingForm({ ...bookingForm, eventDate: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Payment Date</label>
              <input type="date" value={bookingForm.paymentDate} onChange={(e) => setBookingForm({ ...bookingForm, paymentDate: e.target.value })} className={inputCls} />
            </div>
          </div>

          <input placeholder="Venue / Location" value={bookingForm.venue} onChange={(e) => setBookingForm({ ...bookingForm, venue: e.target.value })} className={inputCls} />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input type="number" min={0} placeholder="Total ₹" value={bookingForm.totalAmount} onChange={(e) => setBookingForm({ ...bookingForm, totalAmount: e.target.value })} className={inputCls} />
            <input type="number" min={0} placeholder="Advance/Paid ₹" value={bookingForm.advancePaid} onChange={(e) => setBookingForm({ ...bookingForm, advancePaid: e.target.value })} className={inputCls} />
            <select value={bookingForm.paymentMode} onChange={(e) => setBookingForm({ ...bookingForm, paymentMode: e.target.value })} className={inputCls}>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="BANK">Bank</option>
            </select>
            <select value={bookingForm.status} onChange={(e) => setBookingForm({ ...bookingForm, status: e.target.value })} className={inputCls}>
              <option value="ADVANCE">ADVANCE</option>
              <option value="PARTIAL">PARTIAL</option>
              <option value="PAID">PAID</option>
              <option value="UNPAID">UNPAID</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
          </div>

          <input placeholder="Notes (Optional)" value={bookingForm.notes} onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })} className={inputCls} />

          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Event Booking'}</button>
        </form>
      </ModernModal>

      {/* Add Payment (Installment) Modal */}
      <ModernModal
        open={Boolean(payBooking)}
        onClose={() => setPayBooking(null)}
        title={`Add Payment — ${payBooking?.customerName || ''}`}
        subtitle={`Remaining Due: ₹${Number(payBooking?.balanceAmount || 0).toLocaleString('en-IN')}`}
      >
        <form onSubmit={handleAddPaymentSubmit} className="space-y-3 text-xs">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Amount ₹ *</label>
              <input required type="number" min={1} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Payment Date *</label>
              <input required type="date" value={payForm.date} onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Mode</label>
              <select value={payForm.mode} onChange={(e) => setPayForm({ ...payForm, mode: e.target.value })} className={inputCls}>
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="BANK">Bank</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Who Paid (Kisne Diya) *</label>
              <input required placeholder="Name" value={payForm.paidBy} onChange={(e) => setPayForm({ ...payForm, paidBy: e.target.value })} className={inputCls} />
            </div>
          </div>
          <input placeholder="Note (e.g. Second installment / final settled)" value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className="w-full rounded-xl bg-emerald-600 border-0 py-2.5 text-xs font-bold text-white cursor-pointer hover:bg-emerald-700">
            {savingForm ? 'Saving...' : 'Save Installment Payment'}
          </button>
        </form>
      </ModernModal>

      {/* Spend Payment (Event Expense & Profit Calculator) Modal */}
      <ModernModal
        open={Boolean(spendBooking)}
        onClose={() => setSpendBooking(null)}
        title={`Spend Payment / Kharcha — ${spendBooking?.customerName || ''}`}
        subtitle={`${spendBooking?.itemName || ''} • Event Date: ${spendBooking?.eventDate || ''}`}
        maxWidth="max-w-2xl"
      >
        {spendBooking && (
          <form onSubmit={handleSaveExpenses} className="space-y-3 text-xs">
            {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-zinc-100 p-2.5">
                <div className="text-[10px] font-bold uppercase text-zinc-500">Event Deal Price</div>
                <div className="mono-num text-sm font-extrabold text-[#09090B]">₹{Number(spendBooking.totalAmount || 0).toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5">
                <div className="text-[10px] font-bold uppercase text-amber-800">Total Spend (Kharcha)</div>
                <div className="mono-num text-sm font-extrabold text-amber-900">₹{totalSpendCalc.toLocaleString('en-IN')}</div>
              </div>
              <div className={`rounded-xl p-2.5 ${spendNetProfit >= 0 ? 'bg-emerald-50 border border-emerald-200' : 'bg-rose-50 border border-rose-200'}`}>
                <div className={`text-[10px] font-bold uppercase ${spendNetProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>Net Bachat (Profit)</div>
                <div className={`mono-num text-sm font-extrabold ${spendNetProfit >= 0 ? 'text-emerald-800' : 'text-rose-800'}`}>₹{spendNetProfit.toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-700">Expense Lines (Labor, Decoration, Magic, Fog, Pyro, Driver, Other)</span>
              <button
                type="button"
                onClick={() =>
                  setExpenseLines((prev) => [
                    ...prev,
                    { id: `exp-${Date.now()}`, category: 'OTHER', name: '', qty: '1', rate: '0' },
                  ])
                }
                className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
              >
                + Add Expense
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {expenseLines.map((line, idx) => {
                const lineTotal = Math.max(0, Number(line.qty || 0)) * Math.max(0, Number(line.rate || 0));
                return (
                  <div key={line.id} className="grid grid-cols-12 gap-1.5 items-center rounded-xl border border-zinc-200 bg-zinc-50 p-2">
                    <select
                      value={line.category}
                      onChange={(e) => setExpenseLines((prev) => prev.map((x, i) => (i === idx ? { ...x, category: e.target.value } : x)))}
                      className={`${inputCls} col-span-3 bg-white py-1.5`}
                    >
                      {EXPENSE_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <input
                      placeholder="Item (e.g. 4 Labor)"
                      value={line.name}
                      onChange={(e) => setExpenseLines((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))}
                      className={`${inputCls} col-span-4 bg-white py-1.5`}
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Qty"
                      value={line.qty}
                      onChange={(e) => setExpenseLines((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: e.target.value } : x)))}
                      className={`${inputCls} col-span-1 bg-white py-1.5 px-1.5 text-center`}
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Rate ₹"
                      value={line.rate}
                      onChange={(e) => setExpenseLines((prev) => prev.map((x, i) => (i === idx ? { ...x, rate: e.target.value } : x)))}
                      className={`${inputCls} col-span-2 bg-white py-1.5`}
                    />
                    <div className="col-span-2 flex items-center justify-end gap-1">
                      <span className="mono-num font-bold text-[11px] text-[#09090B]">₹{lineTotal.toLocaleString('en-IN')}</span>
                      <button
                        type="button"
                        onClick={() => setExpenseLines((prev) => prev.filter((_, i) => i !== idx))}
                        className="border-0 bg-transparent text-rose-600 cursor-pointer p-0.5"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>
              {savingForm ? 'Saving Expenses...' : `Save Total Spend (₹${totalSpendCalc.toLocaleString('en-IN')})`}
            </button>
          </form>
        )}
      </ModernModal>

      {/* Event Booking View Modal (Full Details + Payment History + Spend Ledger) */}
      <ModernModal
        open={Boolean(viewBooking)}
        onClose={() => setViewBooking(null)}
        title={`Booking — ${viewBooking?.customerName || ''}`}
        subtitle={`${viewBooking?.eventDate || ''} • ${viewBooking?.venue || ''}`}
        maxWidth="max-w-2xl"
      >
        {viewBooking && (() => {
          const payHistory: any[] = Array.isArray(viewBooking.addOnCharges) ? viewBooking.addOnCharges : [];
          const spendItems: any[] = [
            ...(Array.isArray(viewBooking.crewAssignments) ? viewBooking.crewAssignments : []),
            ...(Array.isArray(viewBooking.materialUsage) ? viewBooking.materialUsage : []),
          ];
          const calcSpend = spendItems.reduce(
            (s: number, x: any) => s + Number(x?.total ?? Number(x?.qty || 1) * Number(x?.rate || x?.amount || x?.amountPaid || 0)),
            0,
          );
          const calcProfit = Number(viewBooking.totalAmount || 0) - calcSpend;

          return (
            <div className="space-y-3.5 text-xs">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="font-bold text-sm text-[#09090B]">{viewBooking.itemName}</div>
                  <div className="text-zinc-600"><MapPin size={11} className="inline mr-1" />{viewBooking.venue || 'Varanasi'} • Phone: {viewBooking.customerPhone}</div>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase ${getBookingStatusStyle(viewBooking.status)}`}>
                  {viewBooking.status || 'CONFIRMED'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div className="rounded-xl bg-zinc-100 p-2.5"><div className="text-[10px] font-bold text-zinc-500">DEAL TOTAL</div><div className="mono-num font-bold text-[#09090B]">₹{Number(viewBooking.totalAmount || 0).toLocaleString('en-IN')}</div></div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5"><div className="text-[10px] font-bold text-emerald-700">PAID (JAMA)</div><div className="mono-num font-bold text-emerald-700">₹{Number(viewBooking.advancePaid || 0).toLocaleString('en-IN')}</div></div>
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5"><div className="text-[10px] font-bold text-rose-700">DUE (BAAKI)</div><div className="mono-num font-bold text-rose-700">₹{Number(viewBooking.balanceAmount || 0).toLocaleString('en-IN')}</div></div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5"><div className="text-[10px] font-bold text-amber-800">TOTAL SPEND</div><div className="mono-num font-bold text-amber-900">₹{calcSpend.toLocaleString('en-IN')}</div></div>
                <div className={`rounded-xl border p-2.5 col-span-2 sm:col-span-1 ${calcProfit >= 0 ? 'bg-indigo-50 border-indigo-200' : 'bg-rose-50 border-rose-200'}`}>
                  <div className={`text-[10px] font-bold ${calcProfit >= 0 ? 'text-indigo-700' : 'text-rose-700'}`}>NET PROFIT</div>
                  <div className={`mono-num font-bold ${calcProfit >= 0 ? 'text-indigo-900' : 'text-rose-800'}`}>₹{calcProfit.toLocaleString('en-IN')}</div>
                </div>
              </div>

              {/* Payment History */}
              <div className="rounded-xl border border-zinc-200 overflow-hidden">
                <div className="bg-zinc-50 px-3 py-2 border-b border-zinc-200 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase text-zinc-600">Payment History ({payHistory.length})</span>
                  <button type="button" onClick={() => { const b = viewBooking; setViewBooking(null); openPayPage(b); }} className="border-0 bg-transparent text-[11px] font-bold text-emerald-700 cursor-pointer">
                    Open Pay Page →
                  </button>
                </div>
                {payHistory.length === 0 ? (
                  <div className="px-3 py-3 text-zinc-500">No installment payments recorded yet.</div>
                ) : (
                  <div className="divide-y divide-zinc-100 max-h-36 overflow-y-auto">
                    {payHistory.map((pm: any, idx: number) => (
                      <div key={pm.id || idx} className="px-3 py-2 flex items-center justify-between text-[11px]">
                        <span><strong>{pm.date}</strong> • {pm.paidBy || viewBooking.customerName} <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800 ml-1">{pm.mode}</span> {pm.note ? `— ${pm.note}` : ''}</span>
                        <strong className="mono-num text-emerald-700">+₹{Number(pm.amount || 0).toLocaleString('en-IN')}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Spend / Kharcha History */}
              <div className="rounded-xl border border-amber-200 overflow-hidden">
                <div className="bg-amber-50/70 px-3 py-2 border-b border-amber-200 flex items-center justify-between">
                  <span className="text-[10.5px] font-bold uppercase text-amber-900">Spend / Kharcha History ({spendItems.length})</span>
                  <button type="button" onClick={() => { const b = viewBooking; setViewBooking(null); openSpendPage(b); }} className="border-0 bg-transparent text-[11px] font-bold text-amber-900 cursor-pointer">
                    Open Spend Page →
                  </button>
                </div>
                {spendItems.length === 0 ? (
                  <div className="px-3 py-3 text-zinc-500">No spend / expenses logged yet.</div>
                ) : (
                  <div className="overflow-x-auto max-h-44 overflow-y-auto">
                    <table className="w-full border-collapse text-left text-[11px]">
                      <thead className="bg-zinc-50 text-[10px] font-bold uppercase text-zinc-500">
                        <tr>
                          <th className="px-3 py-1.5">Type</th>
                          <th className="px-3 py-1.5">Name</th>
                          <th className="px-3 py-1.5 text-center">Qty</th>
                          <th className="px-3 py-1.5 text-right">Rate ₹</th>
                          <th className="px-3 py-1.5 text-right">Total ₹</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 bg-white">
                        {spendItems.map((sp: any, idx: number) => {
                          const q = Number(sp.qty ?? 1);
                          const r = Number(sp.rate ?? sp.amount ?? sp.amountPaid ?? 0);
                          const tot = Number(sp.total ?? q * r);
                          return (
                            <tr key={sp.id || idx}>
                              <td className="px-3 py-1.5"><span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-900">{sp.category || 'Other'}</span></td>
                              <td className="px-3 py-1.5 font-bold text-[#09090B]">{sp.name || 'Expense'}</td>
                              <td className="px-3 py-1.5 text-center mono-num">{q}</td>
                              <td className="px-3 py-1.5 text-right mono-num">₹{r.toLocaleString('en-IN')}</td>
                              <td className="px-3 py-1.5 text-right mono-num font-bold text-[#09090B]">₹{tot.toLocaleString('en-IN')}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button type="button" onClick={() => { const b = viewBooking; setViewBooking(null); setBillBooking(b); }} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100">
                  <FileDown size={13} /> Bill / PDF
                </button>
                <button type="button" onClick={() => { const b = viewBooking; setViewBooking(null); openPayPage(b); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-emerald-700">
                  <Wallet size={13} /> Pay Ledger
                </button>
                <button type="button" onClick={() => { const b = viewBooking; setViewBooking(null); openSpendPage(b); }} className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 cursor-pointer hover:bg-amber-100">
                  <Wrench size={13} /> Spend Payment
                </button>
                <button type="button" onClick={() => { const b = viewBooking; setViewBooking(null); openEditBookingModal(b); }} className={btnPrimaryCls}>
                  <Edit3 size={13} /> Edit
                </button>
              </div>
            </div>
          );
        })()}
      </ModernModal>

      {/* Event Gallery Upload Modal */}
      <ModernModal open={mediaModalOpen} onClose={() => setMediaModalOpen(false)} title="Add Photo or YouTube Video">
        <form onSubmit={handleSaveMedia} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'PHOTO', label: 'Cloud Photo', icon: ImageIcon },
              { id: 'YOUTUBE', label: 'YouTube Video', icon: Youtube },
            ] as const).map((t) => {
              const Icon = t.icon;
              return (
                <button key={t.id} type="button" onClick={() => setMediaForm({ ...mediaForm, mediaType: t.id })} className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border cursor-pointer ${mediaForm.mediaType === t.id ? 'bg-[#09090B] text-white border-[#09090B]' : 'bg-white text-zinc-700 border-zinc-300'}`}>
                  <Icon size={13} /> {t.label}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Title *" value={mediaForm.title} onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })} className={inputCls} />
            <input placeholder="Category" value={mediaForm.category} onChange={(e) => setMediaForm({ ...mediaForm, category: e.target.value })} className={inputCls} />
          </div>
          {mediaForm.mediaType === 'PHOTO' && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold">Upload Photo:</span>
              <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                {uploadingMedia ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                <span>{uploadingMedia ? 'Uploading...' : 'Choose File'}</span>
                <input type="file" accept="image/*" className="hidden" disabled={uploadingMedia} onChange={handleMediaUpload} />
              </label>
            </div>
          )}
          <input required placeholder={mediaForm.mediaType === 'YOUTUBE' ? 'YouTube URL...' : 'Photo URL...'} value={mediaForm.url} onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })} className={inputCls} />
          <button type="submit" disabled={uploadingMedia || savingForm || !mediaForm.url} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save'}</button>
        </form>
      </ModernModal>

      {/* Add / Edit Event Inquiry Modal */}
      <ModernModal
        open={inqModalOpen}
        onClose={() => setInqModalOpen(false)}
        title={inqForm.id ? `Edit Event Inquiry` : 'Add Event Inquiry'}
      >
        <form onSubmit={handleSaveEventInquiry} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Client Name *" value={inqForm.customerName} onChange={(e) => setInqForm({ ...inqForm, customerName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone *" value={inqForm.customerPhone} onChange={(e) => setInqForm({ ...inqForm, customerPhone: e.target.value })} className={inputCls} />
          </div>
          <input placeholder="Event / Package Interested In" value={inqForm.serviceName} onChange={(e) => setInqForm({ ...inqForm, serviceName: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={inqForm.preferredDate} onChange={(e) => setInqForm({ ...inqForm, preferredDate: e.target.value })} className={inputCls} />
            <input placeholder="Budget (₹)" value={inqForm.budget} onChange={(e) => setInqForm({ ...inqForm, budget: e.target.value })} className={inputCls} />
          </div>
          <select value={inqForm.status} onChange={(e) => setInqForm({ ...inqForm, status: e.target.value })} className={inputCls}>
            <option value="NEW">NEW</option>
            <option value="CONTACTED">CONTACTED</option>
            <option value="CONVERTED">CONVERTED</option>
            <option value="CLOSED">CLOSED</option>
          </select>
          <textarea rows={2} placeholder="Venue / notes..." value={inqForm.notes} onChange={(e) => setInqForm({ ...inqForm, notes: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Inquiry'}</button>
        </form>
      </ModernModal>

      <EventBillReceiptModal
        booking={billBooking}
        onClose={() => setBillBooking(null)}
        onAddPayment={(target) => {
          setBillBooking(null);
          openPayPage(target);
        }}
      />
      <PhotoZoomLightbox photo={zoomPhoto} onClose={() => setZoomPhoto(null)} />
      <AdminConfirmModal target={deleteTarget} loading={deleting} error={deleteError} onConfirm={confirmDelete} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
