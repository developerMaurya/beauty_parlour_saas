'use client';

import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2, UserPlus } from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';

export type OtherTabKey = 'other-inquiries' | 'other-customers';

interface Props {
  activeTab: OtherTabKey;
  inquiries: any[];
  customers: any[];
  onRefresh: () => Promise<void>;
  setMsg: (m: string) => void;
}

const SERVICE_OPTIONS = [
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
              label: 'Service / Notes',
              render: (c) => <span className="text-xs text-zinc-700">{c.notes || '—'}</span>,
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
            <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Service For *</label>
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
