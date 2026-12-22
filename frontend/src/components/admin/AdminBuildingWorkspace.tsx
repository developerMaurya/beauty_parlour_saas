'use client';

import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Printer, RotateCcw, Trash2, UserPlus } from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';

export type BuildingTabKey =
  | 'building-items'
  | 'building-rentals'
  | 'building-customers'
  | 'building-inquiries';

interface Props {
  activeTab: BuildingTabKey;
  customers: any[];
  inquiries: any[];
  onRefresh: () => Promise<void>;
  setMsg: (m: string) => void;
}

type BuildingItem = {
  id: string;
  name: string;
  size: string;
  totalQty: number;
  availableQty: number;
  ratePerDay: number;
  totalValue: number;
  description: string;
  createdDate: string;
};

type RentalCartLine = {
  itemId: string;
  itemName: string;
  itemSize: string;
  qty: number;
  returnedQty: number;
  ratePerDay: number;
};

type RentalReturnLog = {
  id: string;
  date: string;
  itemId: string;
  itemName: string;
  qty: number;
  damagedQty?: number;
};

type RentalPaymentLog = {
  id: string;
  date: string;
  amount: number;
  mode: string;
  note?: string;
};

type BuildingRental = {
  id: string;
  customerName: string;
  customerPhone: string;
  itemId: string;
  itemName: string;
  itemSize: string;
  qty: number;
  returnedQty: number;
  ratePerDay: number;
  items?: RentalCartLine[];
  returnHistory?: RentalReturnLog[];
  paymentHistory?: RentalPaymentLog[];
  advancePaid?: number;
  fromDate: string;
  toDate: string;
  status: 'RENTED' | 'PARTIAL RETURN' | 'RETURNED';
  note: string;
};

const ITEMS_KEY = 'kashi_building_items_v1';
const RENTALS_KEY = 'kashi_building_rentals_v1';

const inputCls =
  'w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white';
const btnPrimaryCls =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800';

function todayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function calcDays(fromDate: string, toDate?: string): number {
  if (!fromDate) return 1;
  const effectiveTo = toDate && toDate.trim() ? toDate.slice(0, 10) : todayLocalIso();
  const [fy, fm, fd] = fromDate.slice(0, 10).split('-').map(Number);
  const [ty, tm, td] = effectiveTo.split('-').map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return 1;
  const a = new Date(fy, fm - 1, fd).getTime();
  const b = new Date(ty, tm - 1, td).getTime();
  if (b <= a) return 1;
  return Math.round((b - a) / 86400000) + 1;
}

export function AdminBuildingWorkspace({
  activeTab,
  customers,
  inquiries,
  onRefresh,
  setMsg,
}: Props) {
  const [savingForm, setSavingForm] = useState(false);
  const [formError, setFormError] = useState('');
  const [rentalCustFilter, setRentalCustFilter] = useState('ALL');
  const [rentalPeriodFilter, setRentalPeriodFilter] = useState<'ALL' | 'TODAY' | 'MONTH' | 'YEAR'>('ALL');
  const { deleteTarget, setDeleteTarget, deleteError, deleting, confirmDelete } = useCrudRunner(
    setMsg,
    onRefresh,
  );

  // ── 1. ITEMS STATE ─────────────────────────────────────────────────────────
  const [items, setItems] = useState<BuildingItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(ITEMS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [itemForm, setItemForm] = useState({
    id: '',
    name: '',
    size: '',
    totalQty: '',
    ratePerDay: '1',
    totalValue: '',
    description: '',
    createdDate: new Date().toISOString().slice(0, 10),
  });

  function persistItems(next: BuildingItem[]) {
    setItems(next);
    if (typeof window !== 'undefined') window.localStorage.setItem(ITEMS_KEY, JSON.stringify(next));
  }

  function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    const qty = Number(itemForm.totalQty || 0);
    if (!itemForm.name.trim() || qty <= 0) {
      setFormError('Item name and valid quantity are required.');
      return;
    }
    const existing = items.find((x) => x.id === itemForm.id);
    const rentedOut = existing ? Math.max(0, existing.totalQty - existing.availableQty) : 0;
    const entry: BuildingItem = {
      id: itemForm.id || `bld-${Date.now()}`,
      name: itemForm.name.trim(),
      size: itemForm.size.trim(),
      totalQty: qty,
      availableQty: Math.max(0, qty - rentedOut),
      ratePerDay: Number(itemForm.ratePerDay || 1),
      totalValue: Number(itemForm.totalValue || 0),
      description: itemForm.description.trim(),
      createdDate: itemForm.createdDate || new Date().toISOString().slice(0, 10),
    };
    const next = itemForm.id ? items.map((x) => (x.id === itemForm.id ? entry : x)) : [entry, ...items];
    persistItems(next);
    setItemModalOpen(false);
    setMsg(`Saved item "${entry.name}".`);
  }

  // ── 2. RENTALS / RETURNS STATE ─────────────────────────────────────────────
  const [rentals, setRentals] = useState<BuildingRental[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(RENTALS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [rentalModalOpen, setRentalModalOpen] = useState(false);
  const [viewRental, setViewRental] = useState<BuildingRental | null>(null);
  const [returnModalRental, setReturnModalRental] = useState<BuildingRental | null>(null);
  const [returnItemId, setReturnItemId] = useState('');
  const [returnDate, setReturnDate] = useState(new Date().toISOString().slice(0, 10));
  const [returnQtyInput, setReturnQtyInput] = useState('');
  const [returnDamagedInput, setReturnDamagedInput] = useState('0');
  const [returnPayNow, setReturnPayNow] = useState('');
  const [payModalRental, setPayModalRental] = useState<BuildingRental | null>(null);
  const [payForm, setPayForm] = useState({ amount: '', date: new Date().toISOString().slice(0, 10), mode: 'CASH', note: '' });
  const [editRental, setEditRental] = useState<BuildingRental | null>(null);
  const [editRentalForm, setEditRentalForm] = useState({
    customerName: '',
    customerPhone: '',
    fromDate: '',
    toDate: '',
    status: 'RENTED' as BuildingRental['status'],
    note: '',
  });

  function handleSaveEditRental(e: React.FormEvent) {
    e.preventDefault();
    if (!editRental) return;
    persistRentals(
      rentals.map((r) =>
        r.id === editRental.id
          ? {
              ...r,
              customerName: editRentalForm.customerName.trim(),
              customerPhone: editRentalForm.customerPhone.trim(),
              fromDate: editRentalForm.fromDate,
              toDate: editRentalForm.toDate,
              status: editRentalForm.status,
              note: editRentalForm.note.trim(),
            }
          : r,
      ),
    );
    setEditRental(null);
    setMsg(`Updated rental for "${editRentalForm.customerName}".`);
  }
  const [rentalForm, setRentalForm] = useState({
    customerId: '',
    customerName: '',
    customerPhone: '',
    itemId: '',
    qty: '1',
    advancePaid: '0',
    fromDate: new Date().toISOString().slice(0, 10),
    toDate: new Date().toISOString().slice(0, 10),
    note: '',
  });
  const [cartLines, setCartLines] = useState<RentalCartLine[]>([]);

  function persistRentals(next: BuildingRental[]) {
    setRentals(next);
    if (typeof window !== 'undefined') window.localStorage.setItem(RENTALS_KEY, JSON.stringify(next));
  }

  function handleAddToCart() {
    setFormError('');
    const item = items.find((i) => i.id === rentalForm.itemId);
    const qty = Number(rentalForm.qty || 0);
    if (!item || qty <= 0) {
      setFormError('Select an item and valid quantity.');
      return;
    }
    const alreadyInCart = cartLines
      .filter((c) => c.itemId === item.id)
      .reduce((s, c) => s + c.qty, 0);
    if (alreadyInCart + qty > item.availableQty) {
      setFormError(`Only ${item.availableQty - alreadyInCart} more pcs available for ${item.name}.`);
      return;
    }
    setCartLines((prev) => {
      const idx = prev.findIndex((x) => x.itemId === item.id);
      if (idx >= 0) {
        return prev.map((x, i) => (i === idx ? { ...x, qty: x.qty + qty } : x));
      }
      return [
        ...prev,
        {
          itemId: item.id,
          itemName: item.name,
          itemSize: item.size,
          qty,
          returnedQty: 0,
          ratePerDay: item.ratePerDay,
        },
      ];
    });
    setRentalForm((prev) => ({ ...prev, qty: '1' }));
  }

  const cartPerDayTotal = cartLines.reduce((s, c) => s + c.qty * c.ratePerDay, 0);
  const estDays = calcDays(rentalForm.fromDate, rentalForm.toDate);
  const estTotal = cartPerDayTotal * estDays;
  const estDue = Math.max(0, estTotal - Number(rentalForm.advancePaid || 0));

  function handleSaveRental(e: React.FormEvent) {
    e.preventDefault();
    if (cartLines.length === 0) {
      setFormError('Add at least one item to the cart first.');
      return;
    }
    const first = cartLines[0];
    const totalQty = cartLines.reduce((s, c) => s + c.qty, 0);
    const entry: BuildingRental = {
      id: `rnt-${Date.now()}`,
      customerName: rentalForm.customerName.trim(),
      customerPhone: rentalForm.customerPhone.trim(),
      itemId: first.itemId,
      itemName: cartLines.map((c) => `${c.itemName} (${c.qty})`).join(', '),
      itemSize: first.itemSize,
      qty: totalQty,
      returnedQty: 0,
      ratePerDay: cartPerDayTotal / Math.max(1, totalQty),
      items: cartLines,
      returnHistory: [],
      paymentHistory:
        Number(rentalForm.advancePaid || 0) > 0
          ? [
              {
                id: `bpay-${Date.now()}`,
                date: rentalForm.fromDate,
                amount: Number(rentalForm.advancePaid || 0),
                mode: 'CASH',
                note: 'Advance at booking',
              },
            ]
          : [],
      advancePaid: Number(rentalForm.advancePaid || 0),
      fromDate: rentalForm.fromDate,
      toDate: rentalForm.toDate,
      status: 'RENTED',
      note: rentalForm.note.trim(),
    };
    persistRentals([entry, ...rentals]);
    persistItems(
      items.map((x) => {
        const line = cartLines.find((c) => c.itemId === x.id);
        return line ? { ...x, availableQty: Math.max(0, x.availableQty - line.qty) } : x;
      }),
    );
    setCartLines([]);
    setRentalModalOpen(false);
    setMsg(`Rented ${cartLines.length} item(s) (${totalQty} pcs) to ${entry.customerName}.`);
  }

  function handleConfirmReturn(e: React.FormEvent) {
    e.preventDefault();
    if (!returnModalRental) return;
    const lines: RentalCartLine[] =
      Array.isArray(returnModalRental.items) && returnModalRental.items.length > 0
        ? returnModalRental.items
        : [
            {
              itemId: returnModalRental.itemId,
              itemName: returnModalRental.itemName,
              itemSize: returnModalRental.itemSize,
              qty: returnModalRental.qty,
              returnedQty: returnModalRental.returnedQty,
              ratePerDay: returnModalRental.ratePerDay,
            },
          ];
    const targetLine = lines.find((l) => l.itemId === returnItemId) || lines[0];
    const pending = Math.max(0, targetLine.qty - targetLine.returnedQty);
    const goodQty = Math.min(pending, Math.max(0, Number(returnQtyInput || 0)));
    const damagedQty = Math.min(pending - goodQty, Math.max(0, Number(returnDamagedInput || 0)));
    const totalAccounted = goodQty + damagedQty;
    if (totalAccounted <= 0) return;

    const nextLines = lines.map((l) =>
      l.itemId === targetLine.itemId ? { ...l, returnedQty: l.returnedQty + totalAccounted } : l,
    );
    const totalQty = nextLines.reduce((s, l) => s + l.qty, 0);
    const totalReturned = nextLines.reduce((s, l) => s + l.returnedQty, 0);
    const status: BuildingRental['status'] = totalReturned >= totalQty ? 'RETURNED' : 'PARTIAL RETURN';

    const payAmt = Number(returnPayNow || 0);
    const nextReturnLogs: RentalReturnLog[] = [
      ...(returnModalRental.returnHistory || []),
      {
        id: `ret-${Date.now()}`,
        date: returnDate,
        itemId: targetLine.itemId,
        itemName: targetLine.itemName,
        qty: goodQty,
        damagedQty,
      },
    ];
    const nextPayLogs: RentalPaymentLog[] =
      payAmt > 0
        ? [
            ...(returnModalRental.paymentHistory || []),
            { id: `bpay-${Date.now()}`, date: returnDate, amount: payAmt, mode: 'CASH', note: `Paid on return (${targetLine.itemName})` },
          ]
        : returnModalRental.paymentHistory || [];

    persistRentals(
      rentals.map((r) =>
        r.id === returnModalRental.id
          ? {
              ...r,
              items: nextLines,
              returnedQty: totalReturned,
              status,
              ...(status === 'RETURNED' ? { toDate: returnDate } : {}),
              returnHistory: nextReturnLogs,
              paymentHistory: nextPayLogs,
              advancePaid: (r.advancePaid || 0) + payAmt,
            }
          : r,
      ),
    );
    persistItems(
      items.map((i) => {
        if (i.id !== targetLine.itemId) return i;
        const nextTotal = Math.max(0, i.totalQty - damagedQty);
        const nextAvail = Math.min(nextTotal, i.availableQty + goodQty);
        return { ...i, totalQty: nextTotal, availableQty: nextAvail };
      }),
    );
    setReturnModalRental(null);
    setReturnDamagedInput('0');
    setReturnPayNow('');
    setMsg(
      `Returned ${goodQty} good${damagedQty > 0 ? ` (${damagedQty} damaged deducted from total stock)` : ''} of ${targetLine.itemName}.`,
    );
  }

  function handleDeleteReturnLog(rentalId: string, logId: string) {
    const rental = rentals.find((r) => r.id === rentalId);
    if (!rental) return;
    const log = (rental.returnHistory || []).find((x) => x.id === logId);
    if (!log) return;

    const good = Number(log.qty || 0);
    const dmg = Number(log.damagedQty || 0);
    const accounted = good + dmg;

    const lines =
      Array.isArray(rental.items) && rental.items.length > 0
        ? rental.items
        : [{ itemId: rental.itemId, itemName: rental.itemName, itemSize: rental.itemSize, qty: rental.qty, returnedQty: rental.returnedQty, ratePerDay: rental.ratePerDay }];
    const nextLines = lines.map((l) =>
      l.itemId === log.itemId ? { ...l, returnedQty: Math.max(0, l.returnedQty - accounted) } : l,
    );
    const totalReturned = nextLines.reduce((s, l) => s + l.returnedQty, 0);
    const nextStatus: BuildingRental['status'] =
      totalReturned === 0 ? 'RENTED' : totalReturned >= rental.qty ? 'RETURNED' : 'PARTIAL RETURN';

    const nextRental: BuildingRental = {
      ...rental,
      items: nextLines,
      returnedQty: totalReturned,
      status: nextStatus,
      returnHistory: (rental.returnHistory || []).filter((x) => x.id !== logId),
    };
    persistRentals(rentals.map((r) => (r.id === rentalId ? nextRental : r)));
    persistItems(
      items.map((i) => {
        if (i.id !== log.itemId) return i;
        const nextTotal = i.totalQty + dmg;
        const nextAvail = Math.max(0, i.availableQty - good);
        return { ...i, totalQty: nextTotal, availableQty: nextAvail };
      }),
    );
    setViewRental(nextRental);
    setMsg(`Removed return entry for ${log.itemName} and restored stock.`);
  }

  function handleRecordRentalPay(e: React.FormEvent) {
    e.preventDefault();
    if (!payModalRental) return;
    const amt = Number(payForm.amount || 0);
    if (amt <= 0) return;
    const log: RentalPaymentLog = {
      id: `bpay-${Date.now()}`,
      date: payForm.date,
      amount: amt,
      mode: payForm.mode,
      note: payForm.note.trim(),
    };
    persistRentals(
      rentals.map((r) =>
        r.id === payModalRental.id
          ? { ...r, advancePaid: (r.advancePaid || 0) + amt, paymentHistory: [...(r.paymentHistory || []), log] }
          : r,
      ),
    );
    setPayModalRental(null);
    setMsg(`Recorded ₹${amt.toLocaleString('en-IN')} payment from ${payModalRental.customerName}.`);
  }

  function printRentalBill(r: BuildingRental) {
    const win = window.open('', '_blank', 'width=850,height=650');
    if (!win) return;
    const days = calcDays(r.fromDate, r.toDate);
    const lines: RentalCartLine[] =
      Array.isArray(r.items) && r.items.length > 0
        ? r.items
        : [{ itemId: r.itemId, itemName: r.itemName, itemSize: r.itemSize, qty: r.qty, returnedQty: r.returnedQty, ratePerDay: r.ratePerDay }];
    const grandTotal = lines.reduce((s, l) => s + l.qty * l.ratePerDay * days, 0);
    const totalPaid = (r.paymentHistory || []).reduce((s, p) => s + Number(p.amount || 0), 0) || Number(r.advancePaid || 0);
    const due = Math.max(0, grandTotal - totalPaid);
    const itemRows = lines
      .map(
        (l) =>
          `<tr><td>${l.itemName}</td><td>${l.itemSize || '—'}</td><td>${l.qty} pcs</td><td>${l.returnedQty} pcs</td><td>${l.qty - l.returnedQty} pcs</td><td>₹${l.ratePerDay}</td><td style="text-align:right">₹${(l.qty * l.ratePerDay * days).toLocaleString('en-IN')}</td></tr>`,
      )
      .join('');
    const retRows = (r.returnHistory || [])
      .map((x) => `<tr><td>${x.date}</td><td>${x.itemName}</td><td>${x.qty} pcs</td></tr>`)
      .join('');
    const payRows = (r.paymentHistory || [])
      .map((p) => `<tr><td>${p.date}</td><td>${p.mode}</td><td>${p.note || ''}</td><td style="text-align:right">₹${Number(p.amount || 0).toLocaleString('en-IN')}</td></tr>`)
      .join('');
    win.document.write(`<!doctype html><html><head><title>Rental Bill - ${r.customerName}</title>
      <style>body{font-family:Arial,sans-serif;padding:24px;color:#0F172A;font-size:12px}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}th{background:#f1f5f9}.summary{display:flex;gap:12px;margin:12px 0}.box{flex:1;border:1px solid #cbd5e1;padding:8px;border-radius:6px;background:#f8fafc}</style>
      </head><body>
      <h2 style="margin:0">Kashi Service • Building Accessories Rental Bill</h2>
      <div style="color:#475569">kashiservice.com • Nai Bazzar, Sarnath, Varanasi • +91 76519 72973</div>
      <p><strong>Customer:</strong> ${r.customerName} (${r.customerPhone}) • <strong>Period:</strong> ${r.fromDate} to ${r.toDate} (${days} days) • <strong>Status:</strong> ${r.status}</p>
      <div class="summary">
        <div class="box"><strong>Total Rent:</strong> ₹${grandTotal.toLocaleString('en-IN')}</div>
        <div class="box"><strong>Total Paid:</strong> ₹${totalPaid.toLocaleString('en-IN')}</div>
        <div class="box"><strong>Remaining Due:</strong> ₹${due.toLocaleString('en-IN')}</div>
      </div>
      <h4>Rented Items Breakdown</h4>
      <table><thead><tr><th>Item</th><th>Size</th><th>Taken</th><th>Returned</th><th>Pending</th><th>Rate/Day</th><th style="text-align:right">Line Total</th></tr></thead><tbody>${itemRows}</tbody></table>
      ${retRows ? `<h4>Return History</h4><table><thead><tr><th>Date</th><th>Item</th><th>Qty Returned</th></tr></thead><tbody>${retRows}</tbody></table>` : ''}
      ${payRows ? `<h4>Payment History</h4><table><thead><tr><th>Date</th><th>Mode</th><th>Note</th><th style="text-align:right">Amount</th></tr></thead><tbody>${payRows}</tbody></table>` : ''}
      <script>window.print();</script></body></html>`);
    win.document.close();
  }

  // ── 3. CUSTOMERS & INQUIRIES ───────────────────────────────────────────────
  const buildingInquiries = useMemo(
    () =>
      inquiries.filter((i) =>
        /build|constr|patra|balli|ply|shutter|consult/i.test(
          `${i.serviceType || ''} ${i.serviceName || ''}`,
        ),
      ),
    [inquiries],
  );
  const [custModalOpen, setCustModalOpen] = useState(false);
  const [custForm, setCustForm] = useState({ id: '', name: '', phone: '', address: '', notes: '' });
  const [inqModalOpen, setInqModalOpen] = useState(false);
  const [inqForm, setInqForm] = useState({ id: '', customerName: '', customerPhone: '', serviceName: 'Building Consultation', status: 'NEW', notes: '' });

  async function handleSaveCustomer(e: React.FormEvent) {
    e.preventDefault();
    setSavingForm(true);
    try {
      const payload = { ...custForm, notes: custForm.notes || '[Building]' };
      if (custForm.id) await adminService.updateParlourCustomer(custForm.id, payload);
      else await adminService.createParlourCustomer(payload);
      setCustModalOpen(false);
      setMsg(`Saved customer "${custForm.name}".`);
      await onRefresh();
    } finally {
      setSavingForm(false);
    }
  }

  async function handleSaveInquiry(e: React.FormEvent) {
    e.preventDefault();
    setSavingForm(true);
    try {
      const payload = { ...inqForm, serviceType: 'Building Consultation' };
      if (inqForm.id) await adminService.updateParlourInquiry(inqForm.id, payload);
      else await adminService.createParlourInquiry(payload);
      setInqModalOpen(false);
      setMsg(`Saved inquiry for "${inqForm.customerName}".`);
      await onRefresh();
    } finally {
      setSavingForm(false);
    }
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* 1. ITEMS INVENTORY */}
      {activeTab === 'building-items' && (
        <ModernDataList
          title="Building & Shuttering Accessories (Patra, Balli, Ply, Channel)"
          rows={items}
          getRowId={(i) => i.id}
          searchKeys={(i) => `${i.name} ${i.size} ${i.description}`}
          headerRight={
            <button
              type="button"
              onClick={() => {
                setFormError('');
                setItemForm({ id: '', name: '', size: '', totalQty: '', ratePerDay: '1', totalValue: '', description: '', createdDate: new Date().toISOString().slice(0, 10) });
                setItemModalOpen(true);
              }}
              className={btnPrimaryCls}
            >
              <Plus size={14} /> Add Item
            </button>
          }
          columns={[
            { key: 'name', label: 'Item & Size', render: (i) => <div><div className="font-bold text-[#09090B]">{i.name} {i.size ? `(${i.size})` : ''}</div><div className="text-[11px] text-zinc-500">{i.description || i.createdDate}</div></div> },
            { key: 'stock', label: 'Avail / Total', render: (i) => <span className="mono-num font-bold">{i.availableQty} / {i.totalQty} pcs</span> },
            { key: 'rate', label: 'Rate / Day', align: 'right', render: (i) => <span className="mono-num font-bold text-indigo-700">₹{i.ratePerDay}/pc/day</span> },
            { key: 'actions', label: 'Manage', align: 'right', render: (i) => (
              <div className="inline-flex gap-1">
                <button type="button" onClick={() => { setFormError(''); setItemForm({ id: i.id, name: i.name, size: i.size, totalQty: String(i.totalQty), ratePerDay: String(i.ratePerDay), totalValue: String(i.totalValue), description: i.description, createdDate: i.createdDate }); setItemModalOpen(true); }} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /></button>
                <button type="button" onClick={() => persistItems(items.filter((x) => x.id !== i.id))} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            )},
          ]}
        />
      )}

      {/* 2. RENT OUT / RETURN / BILL */}
      {activeTab === 'building-rentals' && (() => {
        const today = todayLocalIso();
        const uniqueCustomers = Array.from(new Set(rentals.map((r) => r.customerName).filter(Boolean)));
        const filteredRentals = rentals.filter((r) => {
          if (rentalCustFilter !== 'ALL' && r.customerName !== rentalCustFilter) return false;
          const d = String(r.fromDate || '').slice(0, 10);
          if (rentalPeriodFilter === 'TODAY' && d !== today) return false;
          if (rentalPeriodFilter === 'MONTH' && d.slice(0, 7) !== today.slice(0, 7)) return false;
          if (rentalPeriodFilter === 'YEAR' && d.slice(0, 4) !== today.slice(0, 4)) return false;
          return true;
        });
        return (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200 bg-white p-2.5">
            <select
              value={rentalCustFilter}
              onChange={(e) => setRentalCustFilter(e.target.value)}
              className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-[#09090B]"
            >
              <option value="ALL">All Customers</option>
              {uniqueCustomers.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <div className="flex flex-wrap gap-1">
              {(['ALL', 'TODAY', 'MONTH', 'YEAR'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setRentalPeriodFilter(p)}
                  className={`rounded-lg px-2.5 py-1 text-[10.5px] font-bold border cursor-pointer ${
                    rentalPeriodFilter === p
                      ? 'bg-[#09090B] text-white border-[#09090B]'
                      : 'bg-white text-zinc-700 border-zinc-300'
                  }`}
                >
                  {p === 'ALL' ? 'All' : p === 'TODAY' ? 'Today' : p === 'MONTH' ? 'This Month' : 'This Year'}
                </button>
              ))}
            </div>
          </div>
          <ModernDataList
            title={`Rent Out, Returns & Bills (${filteredRentals.length})`}
            rows={filteredRentals}
            getRowId={(r) => r.id}
            onViewRow={(r) => setViewRental(r)}
            searchKeys={(r) => `${r.customerName} ${r.customerPhone} ${r.itemName} ${r.status}`}
          headerRight={
            <button
              type="button"
              onClick={() => {
                setFormError('');
                setCartLines([]);
                setRentalForm({ customerId: '', customerName: '', customerPhone: '', itemId: items[0]?.id || '', qty: '1', advancePaid: '0', fromDate: new Date().toISOString().slice(0, 10), toDate: new Date().toISOString().slice(0, 10), note: '' });
                setRentalModalOpen(true);
              }}
              className={btnPrimaryCls}
            >
              <Plus size={14} /> Rent Out Item
            </button>
          }
          columns={[
            { key: 'cust', label: 'Customer & Item', render: (r) => <div><div className="font-bold text-[#09090B]">{r.customerName}</div><div className="text-[11px] text-zinc-500">{r.itemName} {r.itemSize ? `(${r.itemSize})` : ''} • {r.qty} pcs (Returned: {r.returnedQty})</div></div> },
            { key: 'dates', label: 'Period & Bill', render: (r) => { const d = calcDays(r.fromDate, r.status === 'RETURNED' ? r.toDate : undefined); return <div className="text-xs">{r.fromDate} → {r.status === 'RETURNED' ? r.toDate : 'Ongoing'} ({d}d)<div className="font-bold text-emerald-700">₹{(r.qty * r.ratePerDay * d).toLocaleString('en-IN')}</div></div>; } },
            { key: 'status', label: 'Status', render: (r) => <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold border ${r.status === 'RETURNED' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>{r.status}</span> },
            { key: 'actions', label: 'Manage', align: 'right', render: (r) => (
              <div className="inline-flex gap-1">
                <button type="button" onClick={() => { setPayForm({ amount: '', date: new Date().toISOString().slice(0, 10), mode: 'CASH', note: '' }); setPayModalRental(r); }} className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10.5px] font-bold text-indigo-800 cursor-pointer">+ Pay</button>
                {r.status !== 'RETURNED' && (
                  <button
                    type="button"
                    onClick={() => {
                      const lines = Array.isArray(r.items) && r.items.length > 0 ? r.items : [{ itemId: r.itemId, itemName: r.itemName, itemSize: r.itemSize, qty: r.qty, returnedQty: r.returnedQty, ratePerDay: r.ratePerDay }];
                      const firstPending = lines.find((l) => l.qty > l.returnedQty) || lines[0];
                      setReturnModalRental(r);
                      setReturnItemId(firstPending.itemId);
                      setReturnQtyInput(String(Math.max(1, firstPending.qty - firstPending.returnedQty)));
                      setReturnDate(new Date().toISOString().slice(0, 10));
                      setReturnPayNow('');
                    }}
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-800 cursor-pointer inline-flex items-center gap-1"
                  >
                    <RotateCcw size={11} /> Return
                  </button>
                )}
                <button type="button" onClick={() => printRentalBill(r)} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[10.5px] font-bold cursor-pointer inline-flex items-center gap-1"><Printer size={11} /> Bill</button>
                <button type="button" onClick={() => { setEditRental(r); setEditRentalForm({ customerName: r.customerName, customerPhone: r.customerPhone, fromDate: r.fromDate, toDate: r.toDate, status: r.status, note: r.note || '' }); }} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /></button>
                <button type="button" onClick={() => persistRentals(rentals.filter((x) => x.id !== r.id))} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            )},
          ]}
        />
        </div>
        );
      })()}

      {/* 3. CUSTOMERS (Building-Only Filter) */}
      {activeTab === 'building-customers' && (() => {
        const buildingCustomers = customers.filter((c) =>
          /build|constr|patra|balli|ply|shutter|consult/i.test(String(c.notes || '')),
        );
        return (
        <ModernDataList
          title={`Building Customers (${buildingCustomers.length})`}
          rows={buildingCustomers}
          getRowId={(c) => c.id}
          searchKeys={(c) => `${c.name} ${c.phone} ${c.notes || ''}`}
          headerRight={<button type="button" onClick={() => { setCustForm({ id: '', name: '', phone: '', address: '', notes: '[Building]' }); setCustModalOpen(true); }} className={btnPrimaryCls}><UserPlus size={14} /> Add Customer</button>}
          columns={[
            { key: 'name', label: 'Customer', render: (c) => <div className="font-bold text-[#09090B]">{c.name}</div> },
            { key: 'phone', label: 'Phone', render: (c) => <span className="mono-num font-semibold">{c.phone}</span> },
            { key: 'actions', label: 'Manage', align: 'right', render: (c) => (
              <div className="inline-flex gap-1">
                <button type="button" onClick={() => { setCustForm({ id: c.id, name: c.name || '', phone: c.phone || '', address: typeof c.address === 'string' ? c.address : '', notes: c.notes || '' }); setCustModalOpen(true); }} className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={11} /></button>
                <button type="button" onClick={() => setDeleteTarget({ title: `Delete "${c.name}"?`, description: 'Delete customer?', onConfirm: async () => { await adminService.deleteParlourCustomer(c.id); } })} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            )},
          ]}
        />
        );
      })()}

      {/* 4. CONSULTATION INQUIRIES */}
      {activeTab === 'building-inquiries' && (
        <ModernDataList
          title="Building & Consultation Inquiries"
          rows={buildingInquiries}
          getRowId={(iq) => iq.id}
          searchKeys={(iq) => `${iq.customerName} ${iq.customerPhone} ${iq.serviceName}`}
          headerRight={<button type="button" onClick={() => { setInqForm({ id: '', customerName: '', customerPhone: '', serviceName: 'Building Consultation', status: 'NEW', notes: '' }); setInqModalOpen(true); }} className={btnPrimaryCls}><Plus size={14} /> Add Inquiry</button>}
          columns={[
            { key: 'client', label: 'Client', render: (iq) => <div><div className="font-bold text-[#09090B]">{iq.customerName}</div><div className="text-[11px] text-zinc-500">{iq.customerPhone} • {iq.serviceName}</div></div> },
            { key: 'status', label: 'Status', render: (iq) => <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10.5px] font-bold text-indigo-800">{iq.status}</span> },
            { key: 'actions', label: 'Manage', align: 'right', render: (iq) => (
              <button type="button" onClick={() => setDeleteTarget({ title: `Delete inquiry?`, description: 'Remove inquiry?', onConfirm: async () => { await adminService.deleteParlourInquiry(iq.id); } })} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
            )},
          ]}
        />
      )}

      {/* Modals */}
      <ModernModal open={itemModalOpen} onClose={() => setItemModalOpen(false)} title={itemForm.id ? 'Edit Building Item' : 'Add Building Item'}>
        <form onSubmit={handleSaveItem} className="space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700 font-bold">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Item Name (e.g. Patra, Balli, Ply) *" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} className={inputCls} />
            <input placeholder="Size (e.g. 4 ft, 10 ft, 12 ft)" value={itemForm.size} onChange={(e) => setItemForm({ ...itemForm, size: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input required type="number" min={1} placeholder="Total Qty (pcs) *" value={itemForm.totalQty} onChange={(e) => setItemForm({ ...itemForm, totalQty: e.target.value })} className={inputCls} />
            <input required type="number" step="0.5" min={0} placeholder="Rate ₹/pc/day" value={itemForm.ratePerDay} onChange={(e) => setItemForm({ ...itemForm, ratePerDay: e.target.value })} className={inputCls} />
            <input type="number" min={0} placeholder="Total Value ₹" value={itemForm.totalValue} onChange={(e) => setItemForm({ ...itemForm, totalValue: e.target.value })} className={inputCls} />
          </div>
          <input placeholder="Description (Optional)" value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} className={inputCls} />
          <input type="date" value={itemForm.createdDate} onChange={(e) => setItemForm({ ...itemForm, createdDate: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>Save Item</button>
        </form>
      </ModernModal>

      <ModernModal open={rentalModalOpen} onClose={() => setRentalModalOpen(false)} title="Rent Out Building Accessories (Multi-Item Cart)" maxWidth="max-w-2xl">
        <form onSubmit={handleSaveRental} className="space-y-3 text-xs">
          {formError && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700 font-bold">{formError}</div>}
          <select value={rentalForm.customerId} onChange={(e) => { const c = customers.find((x) => x.id === e.target.value); setRentalForm({ ...rentalForm, customerId: e.target.value, customerName: c ? c.name : rentalForm.customerName, customerPhone: c ? c.phone : rentalForm.customerPhone }); }} className={inputCls}>
            <option value="">-- Select Saved Customer (Optional) --</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Customer Name *" value={rentalForm.customerName} onChange={(e) => setRentalForm({ ...rentalForm, customerName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone *" value={rentalForm.customerPhone} onChange={(e) => setRentalForm({ ...rentalForm, customerPhone: e.target.value })} className={inputCls} />
          </div>

          {/* Add to Cart Builder */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="font-bold text-[#09090B]">Add Items to Cart</div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
              <select value={rentalForm.itemId} onChange={(e) => setRentalForm({ ...rentalForm, itemId: e.target.value })} className={`${inputCls} sm:col-span-7 bg-white`}>
                <option value="">Select Item</option>
                {items.map((i) => <option key={i.id} value={i.id}>{i.name} {i.size ? `(${i.size})` : ''} — Avail: {i.availableQty} • ₹{i.ratePerDay}/day</option>)}
              </select>
              <input type="number" min={1} placeholder="Qty" value={rentalForm.qty} onChange={(e) => setRentalForm({ ...rentalForm, qty: e.target.value })} className={`${inputCls} sm:col-span-2 bg-white`} />
              <button type="button" onClick={handleAddToCart} className="sm:col-span-3 rounded-xl bg-indigo-600 border-0 py-2 text-[11px] font-bold text-white cursor-pointer">
                + Add to Cart
              </button>
            </div>
            {cartLines.length > 0 && (
              <div className="space-y-1">
                {cartLines.map((c) => (
                  <div key={c.itemId} className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5">
                    <span><strong>{c.itemName}</strong> {c.itemSize ? `(${c.itemSize})` : ''} • {c.qty} pcs × ₹{c.ratePerDay}/day</span>
                    <div className="inline-flex items-center gap-2">
                      <span className="mono-num font-bold text-indigo-700">₹{(c.qty * c.ratePerDay).toLocaleString('en-IN')}/day</span>
                      <button type="button" onClick={() => setCartLines((p) => p.filter((x) => x.itemId !== c.itemId))} className="border-0 bg-transparent text-rose-600 font-bold cursor-pointer">×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div><label className="block text-[10px] font-bold text-zinc-500">From Date *</label><input required type="date" value={rentalForm.fromDate} onChange={(e) => setRentalForm({ ...rentalForm, fromDate: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500">Advance Paid ₹</label><input type="number" min={0} value={rentalForm.advancePaid} onChange={(e) => setRentalForm({ ...rentalForm, advancePaid: e.target.value })} className={inputCls} /></div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 grid grid-cols-3 gap-2 text-emerald-900">
            <div><div className="text-[10px] font-bold">Per Day</div><div className="mono-num font-extrabold">₹{cartPerDayTotal.toLocaleString('en-IN')}</div></div>
            <div><div className="text-[10px] font-bold">Total ({estDays}d)</div><div className="mono-num font-extrabold">₹{estTotal.toLocaleString('en-IN')}</div></div>
            <div><div className="text-[10px] font-bold text-rose-700">Due After Adv.</div><div className="mono-num font-extrabold text-rose-800">₹{estDue.toLocaleString('en-IN')}</div></div>
          </div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>Confirm Rent Out ({cartLines.length} items)</button>
        </form>
      </ModernModal>

      <ModernModal open={Boolean(returnModalRental)} onClose={() => setReturnModalRental(null)} title={`Return Item — ${returnModalRental?.customerName || ''}`}>
        {returnModalRental && (() => {
          const lines =
            Array.isArray(returnModalRental.items) && returnModalRental.items.length > 0
              ? returnModalRental.items
              : [{ itemId: returnModalRental.itemId, itemName: returnModalRental.itemName, itemSize: returnModalRental.itemSize, qty: returnModalRental.qty, returnedQty: returnModalRental.returnedQty, ratePerDay: returnModalRental.ratePerDay }];
          const sel = lines.find((l) => l.itemId === returnItemId) || lines[0];
          const pend = Math.max(0, sel.qty - sel.returnedQty);
          return (
            <form onSubmit={handleConfirmReturn} className="space-y-3 text-xs">
              <select
                value={returnItemId}
                onChange={(e) => {
                  const found = lines.find((l) => l.itemId === e.target.value);
                  setReturnItemId(e.target.value);
                  if (found) setReturnQtyInput(String(Math.max(1, found.qty - found.returnedQty)));
                }}
                className={inputCls}
              >
                {lines.filter((l) => l.qty > l.returnedQty).map((l) => (
                  <option key={l.itemId} value={l.itemId}>
                    {l.itemName} (Pending: {l.qty - l.returnedQty} pcs)
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <div><label className="block text-[10px] font-bold text-zinc-500">Good Return Qty</label><input required type="number" min={0} max={pend} value={returnQtyInput} onChange={(e) => setReturnQtyInput(e.target.value)} className={inputCls} /></div>
                <div><label className="block text-[10px] font-bold text-rose-600">Damaged Qty</label><input type="number" min={0} max={pend} value={returnDamagedInput} onChange={(e) => setReturnDamagedInput(e.target.value)} className={inputCls} /></div>
                <div><label className="block text-[10px] font-bold text-zinc-500">Return Date</label><input required type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className={inputCls} /></div>
              </div>
              <div><label className="block text-[10px] font-bold text-zinc-500">Payment Received Now ₹ (Optional)</label><input type="number" min={0} placeholder="e.g. 200" value={returnPayNow} onChange={(e) => setReturnPayNow(e.target.value)} className={inputCls} /></div>
              <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>Confirm Return</button>
            </form>
          );
        })()}
      </ModernModal>

      <ModernModal open={Boolean(editRental)} onClose={() => setEditRental(null)} title={`Edit Rental — ${editRental?.customerName || ''}`}>
        <form onSubmit={handleSaveEditRental} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Customer Name *" value={editRentalForm.customerName} onChange={(e) => setEditRentalForm({ ...editRentalForm, customerName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone *" value={editRentalForm.customerPhone} onChange={(e) => setEditRentalForm({ ...editRentalForm, customerPhone: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><label className="block text-[10px] font-bold text-zinc-500">From Date</label><input required type="date" value={editRentalForm.fromDate} onChange={(e) => setEditRentalForm({ ...editRentalForm, fromDate: e.target.value })} className={inputCls} /></div>
            <div><label className="block text-[10px] font-bold text-zinc-500">To Date</label><input required type="date" value={editRentalForm.toDate} onChange={(e) => setEditRentalForm({ ...editRentalForm, toDate: e.target.value })} className={inputCls} /></div>
          </div>
          <select value={editRentalForm.status} onChange={(e) => setEditRentalForm({ ...editRentalForm, status: e.target.value as BuildingRental['status'] })} className={inputCls}>
            <option value="RENTED">RENTED</option>
            <option value="PARTIAL RETURN">PARTIAL RETURN</option>
            <option value="RETURNED">RETURNED</option>
          </select>
          <input placeholder="Note (Optional)" value={editRentalForm.note} onChange={(e) => setEditRentalForm({ ...editRentalForm, note: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>Save Changes</button>
        </form>
      </ModernModal>

      <ModernModal open={Boolean(payModalRental)} onClose={() => setPayModalRental(null)} title={`Add Payment — ${payModalRental?.customerName || ''}`}>
        <form onSubmit={handleRecordRentalPay} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <input required type="number" min={1} placeholder="Amount ₹ *" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className={inputCls} />
            <input required type="date" value={payForm.date} onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} className={inputCls} />
          </div>
          <select value={payForm.mode} onChange={(e) => setPayForm({ ...payForm, mode: e.target.value })} className={inputCls}>
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
          </select>
          <input placeholder="Note (Optional)" value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-2.5`}>Save Payment</button>
        </form>
      </ModernModal>

      {/* Card-Wise Rental View Modal */}
      <ModernModal open={Boolean(viewRental)} onClose={() => setViewRental(null)} title={`Rental Details — ${viewRental?.customerName || ''}`} maxWidth="max-w-2xl">
        {viewRental && (() => {
          const days = calcDays(viewRental.fromDate, viewRental.toDate);
          const lines = Array.isArray(viewRental.items) && viewRental.items.length > 0 ? viewRental.items : [{ itemId: viewRental.itemId, itemName: viewRental.itemName, itemSize: viewRental.itemSize, qty: viewRental.qty, returnedQty: viewRental.returnedQty, ratePerDay: viewRental.ratePerDay }];
          const total = lines.reduce((s, l) => s + l.qty * l.ratePerDay * days, 0);
          const paid = (viewRental.paymentHistory || []).reduce((s, p) => s + Number(p.amount || 0), 0) || Number(viewRental.advancePaid || 0);
          const due = Math.max(0, total - paid);
          return (
            <div className="space-y-3 text-xs max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5"><div className="text-[10px] font-bold text-zinc-500">TOTAL ({days}d)</div><div className="mono-num font-extrabold text-sm">₹{total.toLocaleString('en-IN')}</div></div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5"><div className="text-[10px] font-bold text-emerald-700">PAID</div><div className="mono-num font-extrabold text-sm text-emerald-900">₹{paid.toLocaleString('en-IN')}</div></div>
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5"><div className="text-[10px] font-bold text-rose-700">DUE</div><div className="mono-num font-extrabold text-sm text-rose-900">₹{due.toLocaleString('en-IN')}</div></div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-1.5">
                <div className="text-[10.5px] font-bold text-zinc-600 uppercase">Item-Wise Status</div>
                {lines.map((l) => (
                  <div key={l.itemId} className="flex justify-between rounded-lg bg-zinc-50 border border-zinc-200 px-2.5 py-1.5">
                    <span><strong>{l.itemName}</strong> {l.itemSize ? `(${l.itemSize})` : ''} • Taken: {l.qty} • Ret: {l.returnedQty} • Pend: {l.qty - l.returnedQty}</span>
                    <span className="mono-num font-bold">₹{l.ratePerDay}/day</span>
                  </div>
                ))}
              </div>
              {(viewRental.returnHistory || []).length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 space-y-1">
                  <div className="text-[10.5px] font-bold text-amber-800 uppercase">Return History</div>
                  {(viewRental.returnHistory || []).map((x) => (
                    <div key={x.id} className="flex items-center justify-between gap-2">
                      <span>{x.date} — {x.itemName}</span>
                      <div className="inline-flex items-center gap-2">
                        <strong>{x.qty} good{x.damagedQty ? ` / ${x.damagedQty} dmg` : ''}</strong>
                        <button
                          type="button"
                          onClick={() => handleDeleteReturnLog(viewRental.id, x.id)}
                          className="border-0 bg-transparent p-0.5 text-rose-600 cursor-pointer"
                          title="Delete & restore stock"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {(viewRental.paymentHistory || []).length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-1">
                  <div className="text-[10.5px] font-bold text-emerald-800 uppercase">Payment History</div>
                  {(viewRental.paymentHistory || []).map((p) => (
                    <div key={p.id} className="flex justify-between"><span>{p.date} • {p.mode}{p.note ? ` • ${p.note}` : ''}</span><strong>₹{Number(p.amount || 0).toLocaleString('en-IN')}</strong></div>
                  ))}
                </div>
              )}
              <button type="button" onClick={() => printRentalBill(viewRental)} className={`${btnPrimaryCls} w-full`}><Printer size={13} /> Print Detailed Bill</button>
            </div>
          );
        })()}
      </ModernModal>

      <ModernModal open={custModalOpen} onClose={() => setCustModalOpen(false)} title={custForm.id ? 'Edit Customer' : 'Add Building Customer'}>
        <form onSubmit={handleSaveCustomer} className="space-y-3 text-xs">
          <input required placeholder="Full Name *" value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} className={inputCls} />
          <input required placeholder="Phone *" value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} className={inputCls} />
          <input placeholder="Address" value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>Save Customer</button>
        </form>
      </ModernModal>

      <ModernModal open={inqModalOpen} onClose={() => setInqModalOpen(false)} title="Add Consultation Inquiry">
        <form onSubmit={handleSaveInquiry} className="space-y-3 text-xs">
          <input required placeholder="Client Name *" value={inqForm.customerName} onChange={(e) => setInqForm({ ...inqForm, customerName: e.target.value })} className={inputCls} />
          <input required placeholder="Phone *" value={inqForm.customerPhone} onChange={(e) => setInqForm({ ...inqForm, customerPhone: e.target.value })} className={inputCls} />
          <input placeholder="Requirement" value={inqForm.serviceName} onChange={(e) => setInqForm({ ...inqForm, serviceName: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>Save Inquiry</button>
        </form>
      </ModernModal>

      <AdminConfirmModal target={deleteTarget} loading={deleting} error={deleteError} onConfirm={confirmDelete} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
