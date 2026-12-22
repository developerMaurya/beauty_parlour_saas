'use client';

import React, { useMemo, useState } from 'react';
import {
  Edit3,
  ExternalLink,
  Plus,
  Trash2,
  Zap,
  CheckCircle2,
  Home,
  IndianRupee,
  Youtube,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export type RentTabKey =
  | 'rent-dashboard'
  | 'rent-halls'
  | 'rent-leases'
  | 'rent-bills'
  | 'rent-applications';

interface Props {
  activeTab: RentTabKey;
  onSelectTab: (next: RentTabKey) => void;
  halls: any[];
  leases: any[];
  applications: any[];
  onRefresh: () => Promise<void>;
  setMsg: (m: string) => void;
}

const inputCls =
  'w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white';
const btnPrimaryCls =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800';

const DEFAULT_FLOOR_OPTIONS = [
  'Ground Floor',
  '1st Floor',
  '2nd Floor',
  '3rd Floor (Chhat / Roof)',
];

const DEFAULT_FLOOR_SIDES = ['Left', 'Right', 'Full Floor', 'Top / Chhat'];

const INITIAL_MASTER_AMENITIES = [
  'Plaster & Putty Done',
  'Shutter Available',
  '8 Ft Stairs (Sidhi)',
  'Front Parking Space',
  'Tin Shed',
  'Main Road Facing',
  'Electricity Sub-Meter',
  '24x7 Water Supply',
];

export function AdminRentWorkspace({
  activeTab,
  onSelectTab,
  halls,
  leases,
  applications,
  onRefresh,
  setMsg,
}: Props) {
  const [savingForm, setSavingForm] = useState(false);
  const [formError, setFormError] = useState('');
  const [masterAmenities, setMasterAmenities] = useState<string[]>(INITIAL_MASTER_AMENITIES);
  const [newAmenityInput, setNewAmenityInput] = useState('');
  const { deleteTarget, setDeleteTarget, deleteError, deleting, confirmDelete } = useCrudRunner(
    setMsg,
    onRefresh,
  );

  // ── 1. HALL / ROOM CRUD ────────────────────────────────────────────────────
  const [viewHall, setViewHall] = useState<any | null>(null);
  const [hallModalOpen, setHallModalOpen] = useState(false);
  const [hallForm, setHallForm] = useState({
    id: '',
    title: '',
    floorName: 'Ground Floor',
    floorSide: 'Left',
    bathroomType: 'Separate / Attached',
    heightFt: '',
    widthFt: '',
    lengthFt: '',
    areaSqFt: '',
    facing: 'East',
    frontRoadFt: '',
    roadName: '',
    additionalSpace: '',
    landmark: '',
    locationSpecs: '',
    monthlyRent: '',
    securityDeposit: '',
    startingUnit: '0',
    ratePerUnit: '10',
    selectedAmenities: ['Plaster & Putty Done', 'Electricity Sub-Meter'] as string[],
    customFeatures: [] as string[],
    imageUrl: '',
    youtubeUrl: '',
    status: 'AVAILABLE',
  });

  function openNewHallModal() {
    setFormError('');
    setHallForm({
      id: '',
      title: '',
      floorName: 'Ground Floor',
      floorSide: 'Left',
      bathroomType: 'Separate / Attached',
      heightFt: '',
      widthFt: '',
      lengthFt: '',
      areaSqFt: '',
      facing: 'East',
      frontRoadFt: '',
      roadName: '',
      additionalSpace: '',
      landmark: '',
      locationSpecs: '',
      monthlyRent: '',
      securityDeposit: '',
      startingUnit: '0',
      ratePerUnit: '10',
      selectedAmenities: ['Plaster & Putty Done', 'Electricity Sub-Meter'],
      customFeatures: [],
      imageUrl: '',
      youtubeUrl: '',
      status: 'AVAILABLE',
    });
    setHallModalOpen(true);
  }

  function openEditHallModal(h: any) {
    setFormError('');
    const existingFeatures: string[] = Array.isArray(h.features) ? h.features : [];
    const defaultSet = new Set(masterAmenities.map((a) => a.toLowerCase()));
    setHallForm({
      id: h.id,
      title: h.title || '',
      floorName: h.floorName || 'Ground Floor',
      floorSide: h.floorSide || 'Left',
      bathroomType: h.bathroomType || 'Separate / Attached',
      heightFt: String(h.heightFt || ''),
      widthFt: String(h.widthFt || ''),
      lengthFt: String(h.lengthFt || ''),
      areaSqFt: String(h.areaSqFt || ''),
      facing: h.facing || 'East',
      frontRoadFt: String(h.frontRoadFt || ''),
      roadName: h.roadName || '',
      additionalSpace: h.additionalSpace || '',
      landmark: h.landmark || '',
      locationSpecs: h.locationSpecs || '',
      monthlyRent: String(Number(h.monthlyRent || 0) || ''),
      securityDeposit: String(Number(h.securityDeposit || 0) || ''),
      startingUnit: String(h.startingUnit ?? h.initialReading ?? 0),
      ratePerUnit: String(h.ratePerUnit ?? 10),
      selectedAmenities: existingFeatures.filter((f) => defaultSet.has(f.toLowerCase())),
      customFeatures: existingFeatures.filter((f) => !defaultSet.has(f.toLowerCase())),
      imageUrl: h.imageUrl || (Array.isArray(h.images) ? h.images[0] : '') || '',
      youtubeUrl: h.youtubeUrl || '',
      status: String(h.status || 'AVAILABLE').toUpperCase(),
    });
    setHallModalOpen(true);
  }

  async function handleSaveHall(e: React.FormEvent) {
    e.preventDefault();
    if (!hallForm.title.trim()) {
      setFormError('Hall / Room name is required.');
      return;
    }
    setFormError('');
    setSavingForm(true);
    try {
      const dimSummary = [
        hallForm.heightFt ? `H:${hallForm.heightFt}ft` : '',
        hallForm.widthFt ? `W:${hallForm.widthFt}ft` : '',
        hallForm.lengthFt ? `L:${hallForm.lengthFt}ft` : '',
      ]
        .filter(Boolean)
        .join(' × ');
      const roadSummary = [
        hallForm.facing ? `Facing: ${hallForm.facing}` : '',
        hallForm.frontRoadFt ? `Road: ${hallForm.frontRoadFt} Ft` : '',
        hallForm.roadName ? hallForm.roadName : '',
        hallForm.additionalSpace ? `Extra: ${hallForm.additionalSpace}` : '',
      ]
        .filter(Boolean)
        .join(' • ');

      const payload: Record<string, any> = {
        title: hallForm.title.trim(),
        floorName: `${hallForm.floorName}${hallForm.floorSide ? ` (${hallForm.floorSide})` : ''}`,
        bathroomType: hallForm.bathroomType,
        areaSqFt: Number(hallForm.areaSqFt || 0),
        monthlyRent: Number(hallForm.monthlyRent || 0),
        securityDeposit: Number(hallForm.securityDeposit || 0),
        startingUnit: Number(hallForm.startingUnit || 0),
        ratePerUnit: Number(hallForm.ratePerUnit || 10),
        locationSpecs: [dimSummary, roadSummary, hallForm.locationSpecs].filter(Boolean).join(' | '),
        landmark: hallForm.landmark.trim(),
        features: Array.from(
          new Set([
            ...hallForm.selectedAmenities,
            ...hallForm.customFeatures,
            ...(hallForm.youtubeUrl.trim() ? [`VIDEO:${hallForm.youtubeUrl.trim()}`] : []),
          ]),
        ),
        images: hallForm.imageUrl ? [hallForm.imageUrl] : [],
        status: hallForm.status,
      };
      if (hallForm.id) {
        await verticalsService.updateRentalHall(hallForm.id, payload);
        setMsg(`Updated "${payload.title}".`);
      } else {
        await verticalsService.createRentalHall(payload);
        setMsg(`Created "${payload.title}".`);
      }
      setHallModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save hall / room');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 2. TENANT LEASE (BOOK HALL) CRUD ───────────────────────────────────────
  const [leaseModalOpen, setLeaseModalOpen] = useState(false);
  const [leaseForm, setLeaseForm] = useState({
    id: '',
    houseName: '',
    propertyType: 'OFFICE',
    location: '',
    tenantName: '',
    tenantPhone: '',
    tenantEmail: '',
    companyName: '',
    purpose: '',
    aadhaarNumber: '',
    aadhaarPhotoUrl: '',
    bannerPhotoUrl: '',
    keysCount: '1',
    handoverDate: new Date().toISOString().slice(0, 10),
    checkInDate: new Date().toISOString().slice(0, 10),
    monthlyRent: '',
    securityDeposit: '0',
    advancePaid: '0',
    meterUnitRate: '10',
    startingReading: '0',
    status: 'ACTIVE',
  });

  function openNewLeaseModal(presetHall?: any) {
    setFormError('');
    setLeaseForm({
      id: '',
      houseName: presetHall ? `${presetHall.title} — ${presetHall.floorName || ''}` : '',
      propertyType: 'OFFICE',
      location: presetHall?.floorName || '',
      tenantName: '',
      tenantPhone: '',
      tenantEmail: '',
      companyName: '',
      purpose: '',
      aadhaarNumber: '',
      aadhaarPhotoUrl: '',
      bannerPhotoUrl: '',
      keysCount: '1',
      handoverDate: new Date().toISOString().slice(0, 10),
      checkInDate: new Date().toISOString().slice(0, 10),
      monthlyRent: presetHall ? String(Number(presetHall.monthlyRent || 0)) : '',
      securityDeposit: presetHall ? String(Number(presetHall.securityDeposit || 0)) : '0',
      advancePaid: '0',
      meterUnitRate: presetHall ? String(presetHall.ratePerUnit || 10) : '10',
      startingReading: presetHall ? String(presetHall.startingUnit || 0) : '0',
      status: 'ACTIVE',
    });
    setLeaseModalOpen(true);
  }

  function openEditLeaseModal(l: any) {
    setFormError('');
    const cycle = l.electricityBillingCycle || {};
    setLeaseForm({
      id: l.id,
      houseName: l.houseName || '',
      propertyType: l.propertyType || 'OFFICE',
      location: l.location || '',
      tenantName: l.tenantName || '',
      tenantPhone: l.tenantPhone || '',
      tenantEmail: l.tenantEmail || '',
      companyName: cycle.companyName || '',
      purpose: cycle.purpose || '',
      aadhaarNumber: cycle.aadhaarNumber || '',
      aadhaarPhotoUrl: cycle.aadhaarPhotoUrl || '',
      bannerPhotoUrl: cycle.bannerPhotoUrl || '',
      keysCount: String(cycle.keysCount ?? 1),
      handoverDate: cycle.handoverDate || l.checkInDate || new Date().toISOString().slice(0, 10),
      checkInDate: l.checkInDate || new Date().toISOString().slice(0, 10),
      monthlyRent: String(Number(l.monthlyRent || 0)),
      securityDeposit: String(Number(l.securityDeposit || 0)),
      advancePaid: String(Number(l.advancePaid || 0)),
      meterUnitRate: String(Number(l.meterUnitRate || cycle.ratePerUnit || 10)),
      startingReading: String(Number(cycle.currentReading ?? cycle.previousReading ?? 0)),
      status: String(l.status || 'ACTIVE').toUpperCase(),
    });
    setLeaseModalOpen(true);
  }

  async function handleSaveLease(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      const payload: Record<string, any> = {
        houseName: leaseForm.houseName.trim(),
        propertyType: leaseForm.propertyType,
        location: [
          leaseForm.location.trim(),
          leaseForm.companyName.trim() ? `Shop/Co: ${leaseForm.companyName.trim()}` : '',
          leaseForm.aadhaarNumber.trim() ? `Aadhaar: ${leaseForm.aadhaarNumber.trim()}` : '',
          leaseForm.keysCount ? `Keys: ${leaseForm.keysCount} (${leaseForm.handoverDate})` : '',
        ]
          .filter(Boolean)
          .join(' • '),
        tenantName: leaseForm.tenantName.trim(),
        tenantPhone: leaseForm.tenantPhone.trim(),
        tenantEmail: leaseForm.tenantEmail.trim(),
        checkInDate: leaseForm.checkInDate,
        monthlyRent: Number(leaseForm.monthlyRent || 0),
        securityDeposit: Number(leaseForm.securityDeposit || 0),
        advancePaid: Number(leaseForm.advancePaid || 0),
        meterUnitRate: Number(leaseForm.meterUnitRate || 10),
        startingReading: Number(leaseForm.startingReading || 0),
        status: leaseForm.status,
      };
      if (leaseForm.id) {
        await verticalsService.updateRentalLease(leaseForm.id, payload);
        setMsg(`Updated lease for "${payload.tenantName}".`);
      } else {
        await verticalsService.createRentalLease(payload);
        setMsg(`Booked hall for "${payload.tenantName}".`);
      }
      setLeaseModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save lease');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 3. BIJLI (ELECTRICITY) READING, PHOTO & BILL HISTORY ───────────────────
  const [bijliLease, setBijliLease] = useState<any | null>(null);
  const [bijliForm, setBijliForm] = useState({
    month: new Date().toISOString().slice(0, 7),
    date: new Date().toISOString().slice(0, 10),
    previousReading: '0',
    currentReading: '',
    ratePerUnit: '10',
    meterImageUrl: '',
    paymentStatus: 'PAID',
  });

  function openBijliModal(l: any) {
    setFormError('');
    const cycle = l.electricityBillingCycle || {};
    const prev = Number(cycle.currentReading ?? cycle.previousReading ?? 0);
    setBijliLease(l);
    setBijliForm({
      month: new Date().toISOString().slice(0, 7),
      date: new Date().toISOString().slice(0, 10),
      previousReading: String(prev),
      currentReading: '',
      ratePerUnit: String(Number(l.meterUnitRate ?? cycle.ratePerUnit ?? 10)),
      meterImageUrl: '',
      paymentStatus: 'PAID',
    });
  }

  const bijliUnits = Math.max(
    0,
    Number(bijliForm.currentReading || 0) - Number(bijliForm.previousReading || 0),
  );
  const bijliBillAmount = bijliUnits * Number(bijliForm.ratePerUnit || 0);

  async function handleSaveBijli(e: React.FormEvent) {
    e.preventDefault();
    if (!bijliLease) return;
    if (Number(bijliForm.currentReading) < Number(bijliForm.previousReading)) {
      setFormError('New unit reading cannot be less than previous unit reading.');
      return;
    }
    setFormError('');
    setSavingForm(true);
    try {
      await verticalsService.recordRentalElectricity(bijliLease.id, {
        month: bijliForm.month,
        date: bijliForm.date,
        previousReading: Number(bijliForm.previousReading || 0),
        currentReading: Number(bijliForm.currentReading || 0),
        ratePerUnit: Number(bijliForm.ratePerUnit || 10),
        meterImageUrl: bijliForm.meterImageUrl || undefined,
        paymentStatus: bijliForm.paymentStatus,
      });
      setMsg(`Recorded Bijli bill ₹${bijliBillAmount.toLocaleString('en-IN')} (${bijliUnits} units).`);
      setBijliLease(null);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to record electricity bill');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 4. MONTHLY RENT PAYMENT MODAL (WITH PARTIAL SUPPORT + RECEIPT PHOTO) ───
  const [payLease, setPayLease] = useState<any | null>(null);
  const [rentPayForm, setRentPayForm] = useState({
    month: new Date().toISOString().slice(0, 7),
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    mode: 'CASH',
    receiptUrl: '',
    note: '',
  });

  async function handleRecordRentPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!payLease) return;
    const paidAmt = Number(rentPayForm.amount || 0);
    if (paidAmt <= 0) {
      setFormError('Enter a valid amount greater than 0.');
      return;
    }
    setSavingForm(true);
    setFormError('');
    try {
      const noteText = [
        rentPayForm.note.trim(),
        rentPayForm.receiptUrl ? `RECEIPT:${rentPayForm.receiptUrl}` : '',
      ]
        .filter(Boolean)
        .join(' ');
      await verticalsService.recordRentalLeasePayment(payLease.id, {
        month: rentPayForm.month,
        rentAmount: paidAmt,
        electricityAmount: 0,
        totalPaid: paidAmt,
        date: rentPayForm.date,
        mode: rentPayForm.mode,
        notes: noteText,
      });
      setMsg(`Recorded ₹${paidAmt.toLocaleString('en-IN')} for ${rentPayForm.month} (${rentPayForm.date}).`);
      setPayLease(null);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to record rent payment');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 5. TENANT STATEMENT & PRINTABLE PDF ────────────────────────────────────
  const [stmtLease, setStmtLease] = useState<any | null>(null);
  const [stmtRange, setStmtRange] = useState<'ALL' | 'TODAY' | 'MONTH' | 'YEAR' | 'CUSTOM'>('ALL');
  const [stmtFrom, setStmtFrom] = useState('');
  const [stmtTo, setStmtTo] = useState('');

  function matchesStmtDate(rawDate: string | undefined): boolean {
    if (stmtRange === 'ALL') return true;
    const d = String(rawDate || '').slice(0, 10);
    if (!d) return false;
    const today = new Date().toISOString().slice(0, 10);
    if (stmtRange === 'TODAY') return d === today;
    if (stmtRange === 'MONTH') return d.slice(0, 7) === today.slice(0, 7);
    if (stmtRange === 'YEAR') return d.slice(0, 4) === today.slice(0, 4);
    if (stmtRange === 'CUSTOM') {
      if (stmtFrom && d < stmtFrom) return false;
      if (stmtTo && d > stmtTo) return false;
      return true;
    }
    return true;
  }

  function printTenantStatementPdf(
    lease: any,
    rentHistory: any[],
    elecHistory: any[],
  ) {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    const totalRent = rentHistory.reduce((s, x) => s + Number(x.totalPaid ?? x.rentAmount ?? x.amount ?? 0), 0);
    const totalElec = elecHistory.reduce((s, x) => s + Number(x.electricityBill ?? x.billAmount ?? x.amount ?? 0), 0);
    const elecPaid = elecHistory
      .filter((x) => String(x.paymentStatus || '').toUpperCase() === 'PAID')
      .reduce((s, x) => s + Number(x.electricityBill ?? x.billAmount ?? x.amount ?? 0), 0);
    const rentRows = rentHistory
      .map(
        (r) =>
          `<tr><td>${r.date || '—'}</td><td>${r.month || '—'}</td><td>${r.mode || 'CASH'}</td><td style="text-align:right">₹${Number(r.totalPaid ?? r.rentAmount ?? r.amount ?? 0).toLocaleString('en-IN')}</td><td>${r.notes || r.note || ''}</td></tr>`,
      )
      .join('');
    const elecRows = elecHistory
      .map(
        (e) =>
          `<tr><td>${e.month || e.date || '—'}</td><td>${e.previousReading ?? 0} → ${e.currentReading ?? 0}</td><td>${e.unitsConsumed ?? 0} U</td><td>₹${e.ratePerUnit ?? 10}/U</td><td style="text-align:right">₹${Number(e.electricityBill ?? e.billAmount ?? e.amount ?? 0).toLocaleString('en-IN')}</td><td>${e.paymentStatus || 'UNPAID'}</td></tr>`,
      )
      .join('');
    win.document.write(`<!doctype html><html><head><title>Rent Statement - ${lease.tenantName}</title>
      <style>body{font-family:Arial,sans-serif;padding:24px;color:#0F172A;font-size:12px}h1{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}th{background:#f1f5f9}.grid{display:flex;gap:12px;margin:12px 0}.box{flex:1;border:1px solid #cbd5e1;border-radius:8px;padding:10px;background:#f8fafc}</style>
      </head><body>
      <h1>Kashi Service • Office Rent &amp; Bijli Statement</h1>
      <div style="color:#475569">kashiservice.com • Nai Bazzar, Sarnath, Varanasi • +91 76519 72973</div>
      <div class="grid">
        <div class="box"><strong>Tenant:</strong> ${lease.tenantName}<br/><strong>Phone:</strong> ${lease.tenantPhone}<br/><strong>Space:</strong> ${lease.houseName}</div>
        <div class="box"><strong>Check-in:</strong> ${lease.checkInDate || '—'}<br/><strong>Monthly Rent:</strong> ₹${Number(lease.monthlyRent || 0).toLocaleString('en-IN')}<br/><strong>Advance Paid:</strong> ₹${Number(lease.advancePaid || 0).toLocaleString('en-IN')}</div>
        <div class="box"><strong>Rent Paid (Filtered):</strong> ₹${totalRent.toLocaleString('en-IN')}<br/><strong>Bijli Billed:</strong> ₹${totalElec.toLocaleString('en-IN')}<br/><strong>Bijli Paid:</strong> ₹${elecPaid.toLocaleString('en-IN')}</div>
      </div>
      <h3>Rent Payment History (${rentHistory.length})</h3>
      <table><thead><tr><th>Date</th><th>Month</th><th>Mode</th><th style="text-align:right">Amount</th><th>Note</th></tr></thead><tbody>${rentRows || '<tr><td colspan="5">No rent payments in selected period.</td></tr>'}</tbody></table>
      <h3>Bijli (Electricity) Bill History (${elecHistory.length})</h3>
      <table><thead><tr><th>Month / Date</th><th>Reading</th><th>Units</th><th>Rate</th><th style="text-align:right">Bill</th><th>Status</th></tr></thead><tbody>${elecRows || '<tr><td colspan="6">No electricity bills in selected period.</td></tr>'}</tbody></table>
      <script>window.print();</script></body></html>`);
    win.document.close();
  }

  const availableHalls = useMemo(
    () => halls.filter((h) => String(h.status || 'AVAILABLE').toUpperCase() === 'AVAILABLE').length,
    [halls],
  );
  const occupiedHalls = useMemo(
    () => halls.filter((h) => String(h.status || '').toUpperCase() === 'OCCUPIED').length,
    [halls],
  );

  // ── 6. RENT & BIJLI HISTORY TAB FILTERS ────────────────────────────────────
  const [histTenantId, setHistTenantId] = useState<string>('ALL');
  const [histRange, setHistRange] = useState<'ALL' | 'TODAY' | 'MONTH' | 'YEAR' | 'CUSTOM'>('ALL');
  const [histFrom, setHistFrom] = useState('');
  const [histTo, setHistTo] = useState('');

  function matchesHistDate(rawDate: string | undefined): boolean {
    if (histRange === 'ALL') return true;
    const d = String(rawDate || '').slice(0, 10);
    if (!d) return false;
    const today = new Date().toISOString().slice(0, 10);
    if (histRange === 'TODAY') return d === today;
    if (histRange === 'MONTH') return d.slice(0, 7) === today.slice(0, 7);
    if (histRange === 'YEAR') return d.slice(0, 4) === today.slice(0, 4);
    if (histRange === 'CUSTOM') {
      if (histFrom && d < histFrom) return false;
      if (histTo && d > histTo) return false;
      return true;
    }
    return true;
  }

  async function handleDeleteRentPayment(leaseId: string, entryId: string) {
    const lease = leases.find((l) => l.id === leaseId);
    if (!lease) return;
    const cycle = (lease.electricityBillingCycle || {}) as Record<string, any>;
    const existing: any[] = Array.isArray(cycle.rentPayments) ? cycle.rentPayments : [];
    const target = existing.find((x) => x.id === entryId);
    const nextPayments = existing.filter((x) => x.id !== entryId);
    const refundAmt = Number(target?.totalPaid ?? target?.rentAmount ?? target?.amount ?? 0);
    const nextAdvancePaid = Math.max(0, Number(lease.advancePaid || 0) - refundAmt);
    await verticalsService.updateRentalLease(leaseId, {
      advancePaid: nextAdvancePaid,
      electricityBillingCycle: { ...cycle, rentPayments: nextPayments },
    });
    setMsg('Deleted rent payment from DB.');
    await onRefresh();
  }

  async function handleDeleteBijliBill(leaseId: string, entryId: string) {
    const lease = leases.find((l) => l.id === leaseId);
    if (!lease) return;
    const cycle = (lease.electricityBillingCycle || {}) as Record<string, any>;
    const existing: any[] = Array.isArray(cycle.history)
      ? cycle.history
      : Array.isArray(lease.electricityHistory)
      ? lease.electricityHistory
      : [];
    const nextHistory = existing.filter((x) => x.id !== entryId);
    await verticalsService.updateRentalLease(leaseId, {
      electricityBillingCycle: { ...cycle, history: nextHistory },
    });
    setMsg('Deleted electricity bill from DB.');
    await onRefresh();
  }

  const allRentPayments = useMemo(
    () =>
      leases.flatMap((l) => {
        const list: any[] = Array.isArray(l.electricityBillingCycle?.rentPayments)
          ? l.electricityBillingCycle.rentPayments
          : Array.isArray(l.payments)
          ? l.payments
          : [];
        return list.map((r, idx) => ({
          ...r,
          rowKey: r.id || `${l.id}-rp-${idx}`,
          leaseId: l.id,
          tenantName: l.tenantName,
          houseName: l.houseName,
          amountValue: Number(r.totalPaid ?? r.rentAmount ?? r.amount ?? 0),
        }));
      }),
    [leases],
  );

  const allBijliBills = useMemo(
    () =>
      leases.flatMap((l) => {
        const list: any[] = Array.isArray(l.electricityHistory)
          ? l.electricityHistory
          : Array.isArray(l.electricityBillingCycle?.history)
          ? l.electricityBillingCycle.history
          : [];
        return list.map((e, idx) => ({
          ...e,
          rowKey: e.id || `${l.id}-eb-${idx}`,
          leaseId: l.id,
          tenantName: l.tenantName,
          houseName: l.houseName,
          amountValue: Number(e.electricityBill ?? e.billAmount ?? e.amount ?? 0),
        }));
      }),
    [leases],
  );

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* 1. DASHBOARD */}
      {activeTab === 'rent-dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: 'Total Halls / Rooms', value: halls.length, tab: 'rent-halls' as RentTabKey },
              { label: 'Available Spaces', value: availableHalls, tab: 'rent-halls' as RentTabKey },
              { label: 'Occupied / Active Leases', value: leases.length || occupiedHalls, tab: 'rent-leases' as RentTabKey },
              { label: 'Rent Inquiries', value: applications.length, tab: 'rent-applications' as RentTabKey },
            ].map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => onSelectTab(k.tab)}
                className="rounded-xl border border-[#E2E8F0] bg-white p-3 text-left cursor-pointer hover:border-indigo-400"
              >
                <span className="text-[10px] font-bold uppercase text-slate-500 block truncate">{k.label}</span>
                <p className="mono-num mt-1 text-lg font-extrabold text-[#0F172A] m-0">{k.value}</p>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={openNewHallModal} className={btnPrimaryCls}>
              <Plus size={14} /> Add Hall / Room
            </button>
            <button type="button" onClick={() => openNewLeaseModal()} className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 cursor-pointer">
              <Home size={14} /> Book Hall / New Lease
            </button>
            <button type="button" onClick={() => onSelectTab('rent-leases')} className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 cursor-pointer">
              <Zap size={14} /> Bijli Meter &amp; Bills
            </button>
          </div>
        </div>
      )}

      {/* 2. HALLS & ROOMS CRUD */}
      {activeTab === 'rent-halls' && (
        <ModernDataList
          title="Office Halls, Rooms & Floors"
          rows={halls}
          getRowId={(h) => h.id}
          onViewRow={(h) => setViewHall(h)}
          searchKeys={(h) => `${h.title || ''} ${h.floorName || ''} ${h.bathroomType || ''} ${h.locationSpecs || ''}`}
          filterOptions={[
            { value: 'AVAILABLE', label: 'Available' },
            { value: 'OCCUPIED', label: 'Occupied' },
            { value: 'MAINTENANCE', label: 'Maintenance' },
          ]}
          getFilterValue={(h) => String(h.status || 'AVAILABLE').toUpperCase()}
          headerRight={<button type="button" onClick={openNewHallModal} className={btnPrimaryCls}><Plus size={14} /> Add Hall / Room</button>}
          columns={[
            {
              key: 'title',
              label: 'Hall / Room & Floor',
              sortValue: (h) => h.title,
              render: (h) => (
                <div>
                  <div className="font-bold text-[#09090B]">{h.title}</div>
                  <div className="text-[11px] text-zinc-500">{h.floorName} • Bath: {h.bathroomType || 'Separate'}</div>
                </div>
              ),
            },
            {
              key: 'meter',
              label: 'Bijli Meter',
              render: (h) => (
                <div className="text-xs">
                  <strong>Start: {h.startingUnit ?? h.initialReading ?? 0} U</strong>
                  <div className="text-[10.5px] text-zinc-500">₹{h.ratePerUnit ?? 10}/unit</div>
                </div>
              ),
            },
            {
              key: 'rent',
              label: 'Monthly Rent ₹',
              align: 'right',
              sortValue: (h) => Number(h.monthlyRent || 0),
              render: (h) => <span className="mono-num font-bold text-[#09090B]">₹{Number(h.monthlyRent || 0).toLocaleString('en-IN')}/mo</span>,
            },
            {
              key: 'status',
              label: 'Status',
              render: (h) => (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800">
                  {String(h.status || 'AVAILABLE').toUpperCase()}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (h) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => openNewLeaseModal(h)} className="rounded-lg bg-emerald-600 border-0 px-2 py-1 text-[10.5px] font-bold text-white cursor-pointer">Book</button>
                  <button type="button" onClick={() => openEditHallModal(h)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /></button>
                  <button type="button" onClick={() => setDeleteTarget({ title: `Delete "${h.title}"?`, description: 'Delete hall/room permanently?', onConfirm: async () => { await verticalsService.deleteRentalHall(h.id); } })} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 3. TENANTS / LEASES & BIJLI BILLING */}
      {activeTab === 'rent-leases' && (
        <ModernDataList
          title="Tenants, Monthly Rent & Bijli Bills"
          rows={leases}
          getRowId={(l) => l.id}
          onViewRow={(l) => {
            setStmtRange('ALL');
            setStmtFrom('');
            setStmtTo('');
            setStmtLease(l);
          }}
          searchKeys={(l) => `${l.tenantName || ''} ${l.tenantPhone || ''} ${l.houseName || ''} ${l.location || ''}`}
          headerRight={<button type="button" onClick={() => openNewLeaseModal()} className={btnPrimaryCls}><Plus size={14} /> Book Hall / New Lease</button>}
          columns={[
            {
              key: 'tenant',
              label: 'Tenant & Space',
              render: (l) => (
                <div>
                  <div className="font-bold text-[#09090B]">{l.tenantName}</div>
                  <div className="text-[11px] text-zinc-500">{l.houseName} • {l.tenantPhone}</div>
                </div>
              ),
            },
            {
              key: 'rent',
              label: 'Monthly Rent',
              align: 'right',
              render: (l) => <span className="mono-num font-bold text-[#09090B]">₹{Number(l.monthlyRent || 0).toLocaleString('en-IN')}/mo</span>,
            },
            {
              key: 'bijli',
              label: 'Last Reading',
              render: (l) => {
                const cy = l.electricityBillingCycle || {};
                return (
                  <div className="text-xs">
                    <strong>{cy.currentReading ?? cy.previousReading ?? 0} U</strong>
                    <div className="text-[10.5px] text-zinc-500">₹{l.meterUnitRate ?? cy.ratePerUnit ?? 10}/unit</div>
                  </div>
                );
              },
            },
            {
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (l) => (
                <div className="inline-flex gap-1">
                  <button type="button" onClick={() => openBijliModal(l)} className="rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[10.5px] font-bold text-amber-800 cursor-pointer inline-flex items-center gap-1"><Zap size={11} /> Bijli Bill</button>
                  <button type="button" onClick={() => { setFormError(''); setRentPayForm({ month: new Date().toISOString().slice(0, 7), amount: String(Number(l.monthlyRent || 0)), date: new Date().toISOString().slice(0, 10), mode: 'CASH', receiptUrl: '', note: '' }); setPayLease(l); }} className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-800 cursor-pointer inline-flex items-center gap-1"><IndianRupee size={11} /> Pay Rent</button>
                  <button type="button" onClick={() => openEditLeaseModal(l)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /></button>
                  <button type="button" onClick={() => setDeleteTarget({ title: `Delete lease for "${l.tenantName}"?`, description: 'Remove lease record?', onConfirm: async () => { await verticalsService.deleteRentalLease(l.id); } })} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* 4. RENT & BIJLI HISTORY (DEDICATED LEDGER TAB) */}
      {activeTab === 'rent-bills' && (() => {
        const filteredRent = allRentPayments.filter(
          (r) => (histTenantId === 'ALL' || r.leaseId === histTenantId) && matchesHistDate(r.date || r.month),
        );
        const filteredBijli = allBijliBills.filter(
          (e) => (histTenantId === 'ALL' || e.leaseId === histTenantId) && matchesHistDate(e.date || e.month),
        );
        const selectedLeaseObj =
          histTenantId !== 'ALL' ? leases.find((l) => l.id === histTenantId) : null;
        return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={histTenantId}
                  onChange={(e) => setHistTenantId(e.target.value)}
                  className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-[#09090B]"
                >
                  <option value="ALL">All Tenants / Customers</option>
                  {leases.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.tenantName} — {l.houseName}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-1">
                  {(['ALL', 'TODAY', 'MONTH', 'YEAR', 'CUSTOM'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setHistRange(r)}
                      className={`rounded-lg px-2.5 py-1 text-[10.5px] font-bold border cursor-pointer ${
                        histRange === r
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-white text-zinc-700 border-zinc-300'
                      }`}
                    >
                      {r === 'ALL' ? 'All' : r === 'TODAY' ? 'Today' : r === 'MONTH' ? 'This Month' : r === 'YEAR' ? 'This Year' : 'Date Range'}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  printTenantStatementPdf(
                    selectedLeaseObj || {
                      tenantName: 'All Tenants (Combined)',
                      tenantPhone: '—',
                      houseName: 'All Offices / Halls',
                      checkInDate: '—',
                      monthlyRent: leases.reduce((s, l) => s + Number(l.monthlyRent || 0), 0),
                      advancePaid: leases.reduce((s, l) => s + Number(l.advancePaid || 0), 0),
                    },
                    filteredRent,
                    filteredBijli,
                  )
                }
                className={btnPrimaryCls}
              >
                Generate / Print Bill PDF
              </button>
            </div>
            {histRange === 'CUSTOM' && (
              <div className="grid grid-cols-2 sm:w-96 gap-2">
                <div><label className="block text-[10px] font-bold text-zinc-500">From Date</label><input type="date" value={histFrom} onChange={(e) => setHistFrom(e.target.value)} className={inputCls} /></div>
                <div><label className="block text-[10px] font-bold text-zinc-500">To Date</label><input type="date" value={histTo} onChange={(e) => setHistTo(e.target.value)} className={inputCls} /></div>
              </div>
            )}
          </div>

          <ModernDataList
            title={`All Monthly Rent Payments (${filteredRent.length})`}
            rows={filteredRent}
            getRowId={(r) => r.rowKey}
            searchKeys={(r) => `${r.tenantName || ''} ${r.houseName || ''} ${r.month || ''} ${r.mode || ''} ${r.notes || ''}`}
            headerRight={
              leases.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    const l = selectedLeaseObj || leases[0];
                    setFormError('');
                    setRentPayForm({
                      month: new Date().toISOString().slice(0, 7),
                      amount: String(Number(l.monthlyRent || 0)),
                      date: new Date().toISOString().slice(0, 10),
                      mode: 'CASH',
                      receiptUrl: '',
                      note: '',
                    });
                    setPayLease(l);
                  }}
                  className={btnPrimaryCls}
                >
                  <Plus size={14} /> Record Rent Payment
                </button>
              ) : undefined
            }
            columns={[
              {
                key: 'tenant',
                label: 'Tenant & Space',
                render: (r) => (
                  <div>
                    <div className="font-bold text-[#09090B]">{r.tenantName}</div>
                    <div className="text-[11px] text-zinc-500">{r.houseName}</div>
                  </div>
                ),
              },
              {
                key: 'month',
                label: 'Month / Date',
                render: (r) => (
                  <div className="text-xs">
                    <strong>{r.month || '—'}</strong>
                    <div className="text-[10.5px] text-zinc-500">{r.date || '—'}</div>
                  </div>
                ),
              },
              {
                key: 'mode',
                label: 'Mode',
                render: (r) => (
                  <span className="rounded bg-zinc-100 border border-zinc-200 px-2 py-0.5 text-[10.5px] font-bold text-zinc-700">
                    {r.mode || 'CASH'}
                  </span>
                ),
              },
              {
                key: 'amount',
                label: 'Paid ₹',
                align: 'right',
                sortValue: (r) => r.amountValue,
                render: (r) => (
                  <span className="mono-num font-extrabold text-emerald-700">
                    ₹{r.amountValue.toLocaleString('en-IN')}
                  </span>
                ),
              },
              {
                key: 'notes',
                label: 'Notes',
                render: (r) => <span className="text-xs text-zinc-600">{r.notes || r.note || '—'}</span>,
              },
              {
                key: 'actions',
                label: 'Manage',
                align: 'right',
                render: (r) => (
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Rent Payment ₹${r.amountValue.toLocaleString('en-IN')}?`,
                        description: 'This will remove the payment from DB and adjust tenant totals.',
                        onConfirm: async () => {
                          if (r.id) await handleDeleteRentPayment(r.leaseId, r.id);
                        },
                      })
                    }
                    className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                ),
              },
            ]}
          />

          <ModernDataList
            title={`All Bijli (Electricity) Bills (${filteredBijli.length})`}
            rows={filteredBijli}
            getRowId={(e) => e.rowKey}
            searchKeys={(e) => `${e.tenantName || ''} ${e.houseName || ''} ${e.month || ''} ${e.paymentStatus || ''}`}
            headerRight={
              leases.length > 0 ? (
                <button type="button" onClick={() => openBijliModal(selectedLeaseObj || leases[0])} className={btnPrimaryCls}>
                  <Zap size={14} /> Record Bijli Bill
                </button>
              ) : undefined
            }
            columns={[
              {
                key: 'tenant',
                label: 'Tenant & Space',
                render: (e) => (
                  <div>
                    <div className="font-bold text-[#09090B]">{e.tenantName}</div>
                    <div className="text-[11px] text-zinc-500">{e.houseName}</div>
                  </div>
                ),
              },
              {
                key: 'month',
                label: 'Month / Date',
                render: (e) => (
                  <div className="text-xs">
                    <strong>{e.month || e.date || '—'}</strong>
                    <div className="text-[10.5px] text-zinc-500">{e.previousReading ?? 0} → {e.currentReading ?? 0} ({e.unitsConsumed ?? 0} U)</div>
                  </div>
                ),
              },
              {
                key: 'bill',
                label: 'Bill ₹',
                align: 'right',
                sortValue: (e) => e.amountValue,
                render: (e) => (
                  <div className="text-right">
                    <div className="mono-num font-extrabold text-amber-800">₹{e.amountValue.toLocaleString('en-IN')}</div>
                    {e.meterImageUrl ? (
                      <a href={e.meterImageUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-indigo-600">
                        Meter Photo ↗
                      </a>
                    ) : null}
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                align: 'right',
                render: (e) => {
                  const isPaid = String(e.paymentStatus || '').toUpperCase() === 'PAID';
                  return (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!e.id) return;
                          try {
                            await verticalsService.toggleRentalElectricityPayment(
                              e.leaseId,
                              e.id,
                              isPaid ? 'UNPAID' : 'PAID',
                            );
                            setMsg(`Marked bill ${isPaid ? 'UNPAID' : 'PAID'}.`);
                            await onRefresh();
                          } catch (err: any) {
                            setMsg(err?.message || 'Unable to update bill status');
                          }
                        }}
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold border cursor-pointer ${
                          isPaid
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        {isPaid ? 'PAID' : 'UNPAID'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            title: `Delete Bijli Bill ₹${e.amountValue.toLocaleString('en-IN')}?`,
                            description: 'This will remove the electricity bill from DB.',
                            onConfirm: async () => {
                              if (e.id) await handleDeleteBijliBill(e.leaseId, e.id);
                            },
                          })
                        }
                        className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                },
              },
            ]}
          />
        </div>
        );
      })()}

      {/* 5. ONLINE RENT APPLICATIONS / INQUIRIES */}
      {activeTab === 'rent-applications' && (
        <ModernDataList
          title="Rent Applications & Inquiries"
          rows={applications}
          getRowId={(a) => a.id}
          searchKeys={(a) => `${a.customerName || ''} ${a.customerPhone || ''} ${a.serviceName || ''}`}
          columns={[
            {
              key: 'name',
              label: 'Applicant',
              render: (a) => (
                <div>
                  <div className="font-bold text-[#09090B]">{a.customerName}</div>
                  <div className="text-[11px] text-zinc-500">{a.customerPhone} • {a.serviceName}</div>
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (a) => <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10.5px] font-bold text-indigo-800">{a.status}</span>,
            },
            {
              key: 'actions',
              label: 'Action',
              align: 'right',
              render: (a) => (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await verticalsService.approveRentApplication(a.id, {});
                      setMsg(`Approved "${a.customerName}" and created tenant lease.`);
                      await onRefresh();
                    } catch (err: any) {
                      setMsg(err?.message || 'Unable to approve application');
                    }
                  }}
                  className="rounded-lg bg-emerald-600 border-0 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer inline-flex items-center gap-1"
                >
                  <CheckCircle2 size={12} /> Approve → Lease
                </button>
              ),
            },
          ]}
        />
      )}

      {/* ── MODALS ─────────────────────────────────────────────────────────── */}
      {/* Add/Edit Hall Modal (Left/Right, Dimensions, Road, Video, Master Amenities) */}
      <ModernModal open={hallModalOpen} onClose={() => setHallModalOpen(false)} title={hallForm.id ? 'Edit Hall / Room' : 'Add Hall / Room'} maxWidth="max-w-3xl">
        <form onSubmit={handleSaveHall} className="max-h-[75vh] overflow-y-auto pr-1 space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Hall / Room Name *</label>
              <input required placeholder="e.g. Ground Hall 1" value={hallForm.title} onChange={(e) => setHallForm({ ...hallForm, title: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Floor *</label>
              <select value={hallForm.floorName} onChange={(e) => setHallForm({ ...hallForm, floorName: e.target.value })} className={inputCls}>
                {DEFAULT_FLOOR_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Side (Left / Right)</label>
              <select value={hallForm.floorSide} onChange={(e) => setHallForm({ ...hallForm, floorSide: e.target.value })} className={inputCls}>
                {DEFAULT_FLOOR_SIDES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Height (Ft)</label>
              <input type="number" step="0.5" min={0} placeholder="e.g. 11" value={hallForm.heightFt} onChange={(e) => setHallForm({ ...hallForm, heightFt: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Width (Ft)</label>
              <input type="number" step="0.5" min={0} placeholder="e.g. 20" value={hallForm.widthFt} onChange={(e) => setHallForm({ ...hallForm, widthFt: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Length (Ft)</label>
              <input type="number" step="0.5" min={0} placeholder="e.g. 30" value={hallForm.lengthFt} onChange={(e) => setHallForm({ ...hallForm, lengthFt: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Total Sq.Ft</label>
              <input type="number" min={0} placeholder="e.g. 600" value={hallForm.areaSqFt} onChange={(e) => setHallForm({ ...hallForm, areaSqFt: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Direction / Facing</label>
              <select value={hallForm.facing} onChange={(e) => setHallForm({ ...hallForm, facing: e.target.value })} className={inputCls}>
                <option value="East">East (Purab)</option>
                <option value="West">West (Pashchim)</option>
                <option value="North">North (Uttar)</option>
                <option value="South">South (Dakshin)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Front Road (Ft)</label>
              <input type="number" min={0} placeholder="e.g. 40" value={hallForm.frontRoadFt} onChange={(e) => setHallForm({ ...hallForm, frontRoadFt: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Road Name</label>
              <input placeholder="e.g. Nai Bazzar Main Rd" value={hallForm.roadName} onChange={(e) => setHallForm({ ...hallForm, roadName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Bathroom Type</label>
              <select value={hallForm.bathroomType} onChange={(e) => setHallForm({ ...hallForm, bathroomType: e.target.value })} className={inputCls}>
                <option value="Separate / Attached">Separate / Attached</option>
                <option value="Shared">Shared (2 Halls)</option>
                <option value="Common">Common</option>
                <option value="Not Available">Not Available</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input placeholder="Additional Space (e.g. Front Parking, Balcony, Tin Shed)..." value={hallForm.additionalSpace} onChange={(e) => setHallForm({ ...hallForm, additionalSpace: e.target.value })} className={inputCls} />
            <input placeholder="Landmark & Full Address..." value={hallForm.landmark} onChange={(e) => setHallForm({ ...hallForm, landmark: e.target.value })} className={inputCls} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-3">
            <div>
              <label className="block text-[10px] font-bold text-amber-900 mb-0.5">Monthly Rent ₹ *</label>
              <input required type="number" min={0} value={hallForm.monthlyRent} onChange={(e) => setHallForm({ ...hallForm, monthlyRent: e.target.value })} className={`${inputCls} bg-white`} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-amber-900 mb-0.5">Security Deposit ₹</label>
              <input type="number" min={0} value={hallForm.securityDeposit} onChange={(e) => setHallForm({ ...hallForm, securityDeposit: e.target.value })} className={`${inputCls} bg-white`} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-amber-900 mb-0.5">Starting Meter Unit</label>
              <input type="number" min={0} value={hallForm.startingUnit} onChange={(e) => setHallForm({ ...hallForm, startingUnit: e.target.value })} className={`${inputCls} bg-white`} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-amber-900 mb-0.5">Bijli Rate ₹/Unit</label>
              <input type="number" step="0.5" min={0} value={hallForm.ratePerUnit} onChange={(e) => setHallForm({ ...hallForm, ratePerUnit: e.target.value })} className={`${inputCls} bg-white`} />
            </div>
          </div>

          {/* Dynamic Master Amenities */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-zinc-700">Amenities / Features (Add to Master)</span>
              <div className="flex gap-1.5">
                <input
                  placeholder="New amenity..."
                  value={newAmenityInput}
                  onChange={(e) => setNewAmenityInput(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const v = newAmenityInput.trim();
                    if (!v || masterAmenities.some((x) => x.toLowerCase() === v.toLowerCase())) return;
                    setMasterAmenities((prev) => [...prev, v]);
                    setHallForm((prev) => ({ ...prev, selectedAmenities: [...prev.selectedAmenities, v] }));
                    setNewAmenityInput('');
                  }}
                  className="rounded-lg bg-[#09090B] border-0 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                >
                  + Add
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {masterAmenities.map((a) => {
                const checked = hallForm.selectedAmenities.includes(a);
                return (
                  <label key={a} className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setHallForm((prev) => ({
                          ...prev,
                          selectedAmenities: e.target.checked
                            ? [...prev.selectedAmenities, a]
                            : prev.selectedAmenities.filter((x) => x !== a),
                        }))
                      }
                    />
                    {a}
                  </label>
                );
              })}
            </div>
          </div>

          <MultiFeatureInput label="Extra Features" values={hallForm.customFeatures} onChange={(next) => setHallForm({ ...hallForm, customFeatures: next })} placeholder="Add custom feature..." />
          <CloudinaryImagePicker label="Hall / Room Photo" folder="office-rent" value={hallForm.imageUrl} onChange={(url) => setHallForm({ ...hallForm, imageUrl: url })} />
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 mb-0.5"><Youtube size={11} className="inline text-rose-600 mr-1" />YouTube / Video Link (Optional)</label>
            <input placeholder="https://youtube.com/watch?v=..." value={hallForm.youtubeUrl} onChange={(e) => setHallForm({ ...hallForm, youtubeUrl: e.target.value })} className={inputCls} />
          </div>

          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Hall / Room'}</button>
        </form>
      </ModernModal>

      {/* Card-Wise Hall View Modal */}
      <ModernModal open={Boolean(viewHall)} onClose={() => setViewHall(null)} title={viewHall?.title || 'Hall Details'} maxWidth="max-w-xl">
        {viewHall && (
          <div className="space-y-3 text-xs">
            {Array.isArray(viewHall.images) && viewHall.images[0] && (
              <img src={viewHall.images[0]} alt={viewHall.title} className="w-full h-40 object-cover rounded-xl border border-zinc-200" />
            )}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5"><div className="text-[10px] font-bold text-zinc-500">FLOOR / SIDE</div><div className="font-bold">{viewHall.floorName}</div></div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5"><div className="text-[10px] font-bold text-zinc-500">BATHROOM</div><div className="font-bold">{viewHall.bathroomType || 'Separate'}</div></div>
              <div className="rounded-xl border border-zinc-200 bg-white p-2.5"><div className="text-[10px] font-bold text-zinc-500">MONTHLY RENT</div><div className="font-extrabold">₹{Number(viewHall.monthlyRent || 0).toLocaleString('en-IN')}/mo</div></div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5"><div className="text-[10px] font-bold text-amber-800">BIJLI METER</div><div className="font-extrabold text-amber-900">Start: {viewHall.startingUnit ?? 0} U (₹{viewHall.ratePerUnit ?? 10}/U)</div></div>
            </div>
            {viewHall.locationSpecs && (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-zinc-700">{viewHall.locationSpecs}</div>
            )}
            {Array.isArray(viewHall.features) && viewHall.features.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {viewHall.features.map((f: string, i: number) =>
                  f.startsWith('VIDEO:') ? (
                    <a key={i} href={f.replace('VIDEO:', '')} target="_blank" rel="noopener noreferrer" className="rounded bg-rose-50 border border-rose-200 px-2 py-0.5 font-semibold text-rose-700 inline-flex items-center gap-1">
                      <Youtube size={11} /> Watch Video <ExternalLink size={10} />
                    </a>
                  ) : (
                    <span key={i} className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-semibold text-emerald-800">✓ {f}</span>
                  ),
                )}
              </div>
            )}
          </div>
        )}
      </ModernModal>

      {/* Book Hall / Tenant Lease Modal (Aadhaar, Company, Keys Handover, Advance, Starting Meter) */}
      <ModernModal open={leaseModalOpen} onClose={() => setLeaseModalOpen(false)} title={leaseForm.id ? 'Edit Tenant Lease' : 'Book Hall / New Tenant Lease'} maxWidth="max-w-2xl">
        <form onSubmit={handleSaveLease} className="max-h-[75vh] overflow-y-auto pr-1 space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Select Hall / Office *</label>
            <input required placeholder="Hall / Office Name *" value={leaseForm.houseName} onChange={(e) => setLeaseForm({ ...leaseForm, houseName: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input required placeholder="Owner / Tenant Full Name *" value={leaseForm.tenantName} onChange={(e) => setLeaseForm({ ...leaseForm, tenantName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone / WhatsApp *" value={leaseForm.tenantPhone} onChange={(e) => setLeaseForm({ ...leaseForm, tenantPhone: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input placeholder="Shop / Company Name (Optional)" value={leaseForm.companyName} onChange={(e) => setLeaseForm({ ...leaseForm, companyName: e.target.value })} className={inputCls} />
            <input placeholder="Purpose (e.g. Coaching, Medical, Office)" value={leaseForm.purpose} onChange={(e) => setLeaseForm({ ...leaseForm, purpose: e.target.value })} className={inputCls} />
          </div>

          {/* Aadhaar & Documents */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-2">
            <div className="font-bold text-indigo-900 inline-flex items-center gap-1.5"><ShieldCheck size={13} /> KYC: Aadhaar &amp; Company Banner (Optional)</div>
            <input placeholder="Aadhaar Card Number" value={leaseForm.aadhaarNumber} onChange={(e) => setLeaseForm({ ...leaseForm, aadhaarNumber: e.target.value })} className={`${inputCls} bg-white`} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <CloudinaryImagePicker label="Aadhaar / ID Photo" folder="rent-kyc" value={leaseForm.aadhaarPhotoUrl} onChange={(url) => setLeaseForm({ ...leaseForm, aadhaarPhotoUrl: url })} />
              <CloudinaryImagePicker label="Shop / Company Banner Photo" folder="rent-banners" value={leaseForm.bannerPhotoUrl} onChange={(url) => setLeaseForm({ ...leaseForm, bannerPhotoUrl: url })} />
            </div>
          </div>

          {/* Keys Handover & Rent/Advance */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5"><KeyRound size={10} className="inline mr-0.5" />Keys Given</label><input type="number" min={0} value={leaseForm.keysCount} onChange={(e) => setLeaseForm({ ...leaseForm, keysCount: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Handover Date</label><input type="date" value={leaseForm.handoverDate} onChange={(e) => setLeaseForm({ ...leaseForm, handoverDate: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Monthly Rent ₹ *</label><input required type="number" min={0} value={leaseForm.monthlyRent} onChange={(e) => setLeaseForm({ ...leaseForm, monthlyRent: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Advance Paid ₹ (0 ok)</label><input type="number" min={0} value={leaseForm.advancePaid} onChange={(e) => setLeaseForm({ ...leaseForm, advancePaid: e.target.value })} className={inputCls} /></div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-3">
            <div><label className="block text-[10px] font-bold text-amber-900 mb-0.5">Security Deposit ₹</label><input type="number" min={0} value={leaseForm.securityDeposit} onChange={(e) => setLeaseForm({ ...leaseForm, securityDeposit: e.target.value })} className={`${inputCls} bg-white`} /></div>
            <div><label className="block text-[10px] font-bold text-amber-900 mb-0.5">{leaseForm.id ? 'Current Meter Unit' : 'Starting Meter Unit'}</label><input type="number" min={0} value={leaseForm.startingReading} onChange={(e) => setLeaseForm({ ...leaseForm, startingReading: e.target.value })} className={`${inputCls} bg-white`} /></div>
            <div><label className="block text-[10px] font-bold text-amber-900 mb-0.5">Bijli Rate ₹/Unit</label><input type="number" step="0.5" min={0} value={leaseForm.meterUnitRate} onChange={(e) => setLeaseForm({ ...leaseForm, meterUnitRate: e.target.value })} className={`${inputCls} bg-white`} /></div>
          </div>
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Hall Booking / Lease'}</button>
        </form>
      </ModernModal>

      {/* Bijli Meter Reading, Photo Proof & Bill Calculator Modal */}
      <ModernModal open={Boolean(bijliLease)} onClose={() => setBijliLease(null)} title={`⚡ Bijli Bill — ${bijliLease?.tenantName || ''}`} maxWidth="max-w-lg">
        {bijliLease && (
          <form onSubmit={handleSaveBijli} className="max-h-[75vh] overflow-y-auto pr-1 space-y-3 text-xs">
            {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
            <div className="grid grid-cols-3 gap-2">
              <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Month</label><input type="month" value={bijliForm.month} onChange={(e) => setBijliForm({ ...bijliForm, month: e.target.value })} className={inputCls} /></div>
              <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Reading Date</label><input type="date" value={bijliForm.date} onChange={(e) => setBijliForm({ ...bijliForm, date: e.target.value })} className={inputCls} /></div>
              <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Rate ₹/Unit</label><input type="number" step="0.5" min={0} value={bijliForm.ratePerUnit} onChange={(e) => setBijliForm({ ...bijliForm, ratePerUnit: e.target.value })} className={inputCls} /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Previous Unit</label><input type="number" min={0} value={bijliForm.previousReading} onChange={(e) => setBijliForm({ ...bijliForm, previousReading: e.target.value })} className={inputCls} /></div>
              <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">New / Current Unit *</label><input required type="number" min={0} value={bijliForm.currentReading} onChange={(e) => setBijliForm({ ...bijliForm, currentReading: e.target.value })} className={inputCls} /></div>
            </div>
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 grid grid-cols-2 gap-2">
              <div><div className="text-[10px] font-bold text-amber-800">Units Used (New − Prev)</div><div className="mono-num text-base font-extrabold text-amber-900">{bijliUnits} U</div></div>
              <div><div className="text-[10px] font-bold text-amber-800">Bijli Bill Amount</div><div className="mono-num text-base font-extrabold text-emerald-800">₹{bijliBillAmount.toLocaleString('en-IN')}</div></div>
            </div>
            <CloudinaryImagePicker label="Meter Photo Proof (Optional)" folder="rent-meters" value={bijliForm.meterImageUrl} onChange={(url) => setBijliForm({ ...bijliForm, meterImageUrl: url })} />
            <select value={bijliForm.paymentStatus} onChange={(e) => setBijliForm({ ...bijliForm, paymentStatus: e.target.value })} className={inputCls}>
              <option value="UNPAID">Bill Status: UNPAID</option>
              <option value="PAID">Bill Status: PAID</option>
            </select>
            <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}><Zap size={13} /> Save Monthly Bijli Bill</button>
          </form>
        )}
      </ModernModal>

      {/* Record Monthly Rent Payment Modal (Month + Partial Support) */}
      <ModernModal open={Boolean(payLease)} onClose={() => setPayLease(null)} title={`Pay Monthly Rent — ${payLease?.tenantName || ''}`} maxWidth="max-w-md">
        <form onSubmit={handleRecordRentPayment} className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Rent Month</label><input type="month" value={rentPayForm.month} onChange={(e) => setRentPayForm({ ...rentPayForm, month: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Amount ₹ *</label><input required type="number" min={1} value={rentPayForm.amount} onChange={(e) => setRentPayForm({ ...rentPayForm, amount: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Pay Date</label><input type="date" value={rentPayForm.date} onChange={(e) => setRentPayForm({ ...rentPayForm, date: e.target.value })} className={inputCls} /></div>
          </div>
          <select value={rentPayForm.mode} onChange={(e) => setRentPayForm({ ...rentPayForm, mode: e.target.value })} className={inputCls}>
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CHEQUE">Cheque</option>
          </select>
          <CloudinaryImagePicker label="Payment Receipt Photo (Optional)" folder="rent-receipts" value={rentPayForm.receiptUrl} onChange={(url) => setRentPayForm({ ...rentPayForm, receiptUrl: url })} />
          <input placeholder="Note / Remaining Due (Optional)" value={rentPayForm.note} onChange={(e) => setRentPayForm({ ...rentPayForm, note: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>Save Rent Payment</button>
        </form>
      </ModernModal>

      {/* Tenant Statement & PDF Modal (Date Filtered) */}
      <ModernModal
        open={Boolean(stmtLease)}
        onClose={() => setStmtLease(null)}
        title={`Statement & PDF — ${stmtLease?.tenantName || ''}`}
        maxWidth="max-w-3xl"
      >
        {stmtLease && (() => {
          const allRentPay: any[] = Array.isArray(stmtLease.electricityBillingCycle?.rentPayments)
            ? stmtLease.electricityBillingCycle.rentPayments
            : Array.isArray(stmtLease.payments)
            ? stmtLease.payments
            : Array.isArray(stmtLease.electricityBillingCycle?.payments)
            ? stmtLease.electricityBillingCycle.payments
            : [];
          const allElec: any[] = Array.isArray(stmtLease.electricityHistory)
            ? stmtLease.electricityHistory
            : Array.isArray(stmtLease.electricityBillingCycle?.history)
            ? stmtLease.electricityBillingCycle.history
            : [];
          const fRent = allRentPay.filter((r) => matchesStmtDate(r.date || r.month));
          const fElec = allElec.filter((e) => matchesStmtDate(e.date || e.month));
          const totalRentPaid = fRent.reduce((s, r) => s + Number(r.totalPaid ?? r.rentAmount ?? r.amount ?? 0), 0);
          const totalElecBilled = fElec.reduce((s, e) => s + Number(e.electricityBill ?? e.billAmount ?? e.amount ?? 0), 0);
          const totalElecPaid = fElec
            .filter((e) => String(e.paymentStatus || '').toUpperCase() === 'PAID')
            .reduce((s, e) => s + Number(e.electricityBill ?? e.billAmount ?? e.amount ?? 0), 0);

          return (
            <div className="space-y-3 text-xs max-h-[75vh] overflow-y-auto pr-1">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2.5">
                <div className="flex flex-wrap gap-1">
                  {(['ALL', 'TODAY', 'MONTH', 'YEAR', 'CUSTOM'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setStmtRange(r)}
                      className={`rounded-lg px-2.5 py-1 text-[10.5px] font-bold border cursor-pointer ${
                        stmtRange === r
                          ? 'bg-[#09090B] text-white border-[#09090B]'
                          : 'bg-white text-zinc-700 border-zinc-300'
                      }`}
                    >
                      {r === 'ALL' ? 'All' : r === 'TODAY' ? 'Today' : r === 'MONTH' ? 'This Month' : r === 'YEAR' ? 'This Year' : 'Date Range'}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => printTenantStatementPdf(stmtLease, fRent, fElec)}
                  className={btnPrimaryCls}
                >
                  Download / Print PDF
                </button>
              </div>

              {stmtRange === 'CUSTOM' && (
                <div className="grid grid-cols-2 gap-2">
                  <div><label className="block text-[10px] font-bold text-zinc-500">From Date</label><input type="date" value={stmtFrom} onChange={(e) => setStmtFrom(e.target.value)} className={inputCls} /></div>
                  <div><label className="block text-[10px] font-bold text-zinc-500">To Date</label><input type="date" value={stmtTo} onChange={(e) => setStmtTo(e.target.value)} className={inputCls} /></div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-2.5"><div className="text-[10px] font-bold text-zinc-500">MONTHLY RENT</div><div className="mono-num text-sm font-extrabold">₹{Number(stmtLease.monthlyRent || 0).toLocaleString('en-IN')}</div></div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5"><div className="text-[10px] font-bold text-emerald-700">RENT PAID</div><div className="mono-num text-sm font-extrabold text-emerald-900">₹{totalRentPaid.toLocaleString('en-IN')}</div></div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5"><div className="text-[10px] font-bold text-amber-800">BIJLI BILLED</div><div className="mono-num text-sm font-extrabold text-amber-900">₹{totalElecBilled.toLocaleString('en-IN')}</div></div>
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5"><div className="text-[10px] font-bold text-rose-700">BIJLI DUE</div><div className="mono-num text-sm font-extrabold text-rose-900">₹{Math.max(0, totalElecBilled - totalElecPaid).toLocaleString('en-IN')}</div></div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-1.5">
                <div className="text-[10.5px] font-bold text-zinc-700 uppercase">Rent Payment History ({fRent.length})</div>
                {fRent.length === 0 ? (
                  <div className="text-zinc-500">No rent payments in selected filter.</div>
                ) : (
                  fRent.map((r, i) => (
                    <div key={r.id || i} className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50/60 border border-emerald-100 px-2.5 py-1.5">
                      <span className="truncate"><strong>{r.month || r.date}</strong> • {r.mode || 'CASH'}{r.notes || r.note ? ` • ${r.notes || r.note}` : ''}</span>
                      <div className="inline-flex items-center gap-2 shrink-0">
                        <span className="mono-num font-extrabold text-emerald-900">₹{Number(r.totalPaid ?? r.rentAmount ?? r.amount ?? 0).toLocaleString('en-IN')}</span>
                        {r.id ? (
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                title: `Delete Rent Payment ₹${Number(r.totalPaid ?? r.rentAmount ?? r.amount ?? 0).toLocaleString('en-IN')}?`,
                                description: 'Remove this payment from DB?',
                                onConfirm: async () => {
                                  await handleDeleteRentPayment(stmtLease.id, r.id);
                                  setStmtLease(null);
                                },
                              })
                            }
                            className="border-0 bg-transparent p-0.5 text-rose-600 cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-1.5">
                <div className="text-[10.5px] font-bold text-zinc-700 uppercase">Bijli (Electricity) Bill History ({fElec.length})</div>
                {fElec.length === 0 ? (
                  <div className="text-zinc-500">No electricity bills in selected filter.</div>
                ) : (
                  fElec.map((e, i) => {
                    const isPaid = String(e.paymentStatus || '').toUpperCase() === 'PAID';
                    return (
                      <div key={e.id || i} className="flex items-center justify-between gap-2 rounded-lg bg-amber-50/60 border border-amber-100 px-2.5 py-1.5">
                        <span className="truncate">
                          <strong>{e.month || e.date}</strong> • {e.previousReading ?? 0} → {e.currentReading ?? 0} ({e.unitsConsumed ?? 0} U)
                          {e.meterImageUrl ? <a href={e.meterImageUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 ml-1">Photo ↗</a> : null}
                        </span>
                        <div className="inline-flex items-center gap-1.5 shrink-0">
                          <span className="mono-num font-extrabold text-amber-900">
                            ₹{Number(e.electricityBill ?? e.billAmount ?? e.amount ?? 0).toLocaleString('en-IN')}
                          </span>
                          {e.id ? (
                            <>
                              <button
                                type="button"
                                onClick={async () => {
                                  await verticalsService.toggleRentalElectricityPayment(
                                    stmtLease.id,
                                    e.id,
                                    isPaid ? 'UNPAID' : 'PAID',
                                  );
                                  setMsg(`Marked bill ${isPaid ? 'UNPAID' : 'PAID'}.`);
                                  await onRefresh();
                                  setStmtLease(null);
                                }}
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold border cursor-pointer ${
                                  isPaid ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'
                                }`}
                              >
                                {isPaid ? 'PAID' : 'UNPAID'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    title: `Delete Bijli Bill ₹${Number(e.electricityBill ?? e.billAmount ?? e.amount ?? 0).toLocaleString('en-IN')}?`,
                                    description: 'Remove this electricity bill from DB?',
                                    onConfirm: async () => {
                                      await handleDeleteBijliBill(stmtLease.id, e.id);
                                      setStmtLease(null);
                                    },
                                  })
                                }
                                className="border-0 bg-transparent p-0.5 text-rose-600 cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
                          ) : null}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })()}
      </ModernModal>

      <AdminConfirmModal target={deleteTarget} loading={deleting} error={deleteError} onConfirm={confirmDelete} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
