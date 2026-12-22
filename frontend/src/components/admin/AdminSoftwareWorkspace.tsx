'use client';

import React, { useMemo, useState } from 'react';
import {
  Code2,
  Edit3,
  ExternalLink,
  Globe,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { adminService, verticalsService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { AdminConfirmModal, useCrudRunner } from '@/components/shell/AdminConfirmModal';
import { PriceCutDisplay } from '@/components/shell/PriceCutDisplay';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';

export type SoftwareTabKey =
  | 'software-dashboard'
  | 'software-projects'
  | 'software-customers'
  | 'software-inquiries';

interface Props {
  activeTab: SoftwareTabKey;
  onSelectTab: (next: SoftwareTabKey) => void;
  projects: any[];
  inquiries: any[];
  customers: any[];
  onRefresh: () => Promise<void>;
  setMsg: (m: string) => void;
}

const inputCls =
  'w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-[#09090B] outline-none focus:border-[#09090B] focus:bg-white';
const btnPrimaryCls =
  'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800';

const PROJECT_STATUSES = [
  { value: 'ACTIVE', label: 'ACTIVE (Live)' },
  { value: 'MAINTENANCE', label: 'MAINTENANCE' },
  { value: 'TECHNICAL_ISSUE', label: 'TECHNICAL ISSUE' },
  { value: 'CLOSED', label: 'CLOSED' },
];

function getProjectStatusCls(status: string) {
  const s = String(status || 'ACTIVE').toUpperCase();
  if (s === 'ACTIVE' || s === 'LIVE_PRODUCTION') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  if (s === 'MAINTENANCE') return 'bg-amber-100 text-amber-800 border-amber-200';
  if (s === 'TECHNICAL_ISSUE') return 'bg-rose-100 text-rose-800 border-rose-200';
  return 'bg-zinc-200 text-zinc-700 border-zinc-300';
}

function normalizeProjectStatus(status?: string) {
  const s = String(status || 'ACTIVE').toUpperCase();
  if (s === 'LIVE_PRODUCTION') return 'ACTIVE';
  return s;
}

export function AdminSoftwareWorkspace({
  activeTab,
  onSelectTab,
  projects,
  inquiries,
  customers,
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
      description: `This will permanently delete ${selectedRows.length} ${label.toLowerCase()} from your database.`,
      onConfirm: async () => {
        await Promise.all(selectedRows.map((row) => deleteOne(row.id)));
        clearSelection();
        setMsg(`Deleted ${selectedRows.length} ${label.toLowerCase()}.`);
      },
    });
  }

  const activeCount = useMemo(
    () => projects.filter((p) => ['ACTIVE', 'LIVE_PRODUCTION'].includes(String(p.status || 'ACTIVE').toUpperCase())).length,
    [projects],
  );
  const maintenanceCount = useMemo(
    () => projects.filter((p) => String(p.status || '').toUpperCase() === 'MAINTENANCE').length,
    [projects],
  );
  const issueCount = useMemo(
    () => projects.filter((p) => String(p.status || '').toUpperCase() === 'TECHNICAL_ISSUE').length,
    [projects],
  );
  const closedCount = useMemo(
    () => projects.filter((p) => String(p.status || '').toUpperCase() === 'CLOSED').length,
    [projects],
  );

  // ── 1. PROJECT CRUD STATE ──────────────────────────────────────────────────
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [viewProject, setViewProject] = useState<any | null>(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projectForm, setProjectForm] = useState<{
    id: string;
    name: string;
    softwareType: string;
    technology: string;
    purpose: string;
    totalDashboards: string;
    redirectUrl: string;
    description: string;
    extraDescriptions: string[];
    features: string[];
    price: string;
    discount: string;
    amcFee: string;
    imageUrl: string;
    status: string;
  }>({
    id: '',
    name: '',
    softwareType: 'SaaS',
    technology: 'Next.js, NestJS, PostgreSQL',
    purpose: '',
    totalDashboards: '',
    redirectUrl: '',
    description: '',
    extraDescriptions: [],
    features: [],
    price: '',
    discount: '',
    amcFee: '',
    imageUrl: '',
    status: 'ACTIVE',
  });

  function openNewProjectModal() {
    setFormError('');
    setProjectForm({
      id: '',
      name: '',
      softwareType: 'SaaS',
      technology: 'Next.js, NestJS, PostgreSQL',
      purpose: '',
      totalDashboards: '',
      redirectUrl: '',
      description: '',
      extraDescriptions: [],
      features: [],
      price: '',
      discount: '',
      amcFee: '',
      imageUrl: '',
      status: 'ACTIVE',
    });
    setProjectModalOpen(true);
  }

  function openEditProjectModal(p: any) {
    setFormError('');
    const industryRaw = String(p.clientIndustry || '');
    const [purposePart, dashPart] = industryRaw.includes('||DASH:')
      ? industryRaw.split('||DASH:')
      : [industryRaw, ''];

    setProjectForm({
      id: p.id,
      name: p.name || '',
      softwareType: p.licenseType || p.categoryName || 'SaaS',
      technology: p.hostingProvider || '',
      purpose: purposePart.trim(),
      totalDashboards: dashPart.trim(),
      redirectUrl: p.redirectUrl || p.domainName || '',
      description: p.description || '',
      extraDescriptions: Array.isArray(p.services) ? p.services : [],
      features: Array.isArray(p.features) ? p.features : [],
      price: Number(p.price || 0) > 0 ? String(Number(p.price)) : '',
      discount: Number(p.discount || 0) > 0 ? String(Number(p.discount)) : '',
      amcFee: Number(p.amcFee || 0) > 0 ? String(Number(p.amcFee)) : '',
      imageUrl: p.imageUrl || '',
      status: normalizeProjectStatus(p.status),
    });
    setProjectModalOpen(true);
  }

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!projectForm.name.trim()) {
      setFormError('Project Name is required.');
      return;
    }
    setFormError('');
    setSavingForm(true);
    try {
      const clientIndustry = [
        projectForm.purpose.trim(),
        projectForm.totalDashboards.trim() ? `||DASH:${projectForm.totalDashboards.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' ');

      const payload = {
        name: projectForm.name.trim(),
        categoryName: projectForm.softwareType.trim() || 'SaaS',
        licenseType: projectForm.softwareType.trim() || 'SaaS',
        hostingProvider: projectForm.technology.trim(),
        clientIndustry,
        redirectUrl: projectForm.redirectUrl.trim(),
        domainName: projectForm.redirectUrl
          .trim()
          .replace(/^https?:\/\//i, '')
          .replace(/\/.*$/, ''),
        description: projectForm.description.trim(),
        services: projectForm.extraDescriptions,
        features: projectForm.features,
        price: Number(projectForm.price || 0),
        discount: Number(projectForm.discount || 0),
        amcFee: Number(projectForm.amcFee || 0),
        imageUrl: projectForm.imageUrl,
        status: projectForm.status,
      };
      if (projectForm.id) {
        await verticalsService.updateSoftwareProject(projectForm.id, payload);
        setMsg(`Updated project "${payload.name}".`);
      } else {
        await verticalsService.createSoftwareProject(payload);
        setMsg(`Created project "${payload.name}".`);
      }
      setProjectModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save project');
    } finally {
      setSavingForm(false);
    }
  }

  // ── 2. SOFTWARE CUSTOMERS CRUD ─────────────────────────────────────────────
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
      const payload = { ...customerForm };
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

  // ── 3. SOFTWARE INQUIRIES CRUD ─────────────────────────────────────────────
  const [inqModalOpen, setInqModalOpen] = useState(false);
  const [inqForm, setInqForm] = useState({
    id: '',
    clientName: '',
    phone: '',
    email: '',
    projectType: 'Web / SaaS Application',
    budget: '',
    details: '',
    status: 'NEW',
  });

  function openNewInqModal() {
    setFormError('');
    setInqForm({
      id: '',
      clientName: '',
      phone: '',
      email: '',
      projectType: 'Web / SaaS Application',
      budget: '',
      details: '',
      status: 'NEW',
    });
    setInqModalOpen(true);
  }

  function openEditInqModal(iq: any) {
    setFormError('');
    setInqForm({
      id: iq.id,
      clientName: iq.clientName || '',
      phone: iq.phone || '',
      email: iq.email || '',
      projectType: iq.projectType || 'Web / SaaS Application',
      budget: iq.budget || '',
      details: iq.details || '',
      status: iq.status || 'NEW',
    });
    setInqModalOpen(true);
  }

  async function handleSaveInquiry(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSavingForm(true);
    try {
      if (inqForm.id) {
        await verticalsService.updateSoftwareInquiry(inqForm.id, inqForm);
        setMsg(`Updated inquiry for ${inqForm.clientName}.`);
      } else {
        await verticalsService.submitSoftwareInquiry(inqForm);
        setMsg(`Created inquiry for ${inqForm.clientName}.`);
      }
      setInqModalOpen(false);
      await onRefresh();
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save inquiry');
    } finally {
      setSavingForm(false);
    }
  }

  function parseProjectMeta(p: any) {
    const raw = String(p.clientIndustry || '');
    const [purpose, dashInfo] = raw.includes('||DASH:') ? raw.split('||DASH:') : [raw, ''];
    return { purpose: purpose.trim(), dashInfo: dashInfo.trim() };
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* 1. SOFTWARE DASHBOARD */}
      {activeTab === 'software-dashboard' && (
        <div className="space-y-4 min-w-0">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Total Projects', value: projects.length, sub: `${activeCount} Active`, tab: 'software-projects' as SoftwareTabKey },
              { label: 'Maintenance', value: maintenanceCount, sub: 'Under upkeep', tab: 'software-projects' as SoftwareTabKey },
              { label: 'Tech Issues', value: issueCount, sub: 'Needs attention', tab: 'software-projects' as SoftwareTabKey },
              { label: 'Closed', value: closedCount, sub: 'Archived builds', tab: 'software-projects' as SoftwareTabKey },
              { label: 'Customers', value: customers.length, sub: 'Saved clients', tab: 'software-customers' as SoftwareTabKey },
              { label: 'Inquiries', value: inquiries.length, sub: `${inquiries.filter((i) => i.status === 'NEW').length} new`, tab: 'software-inquiries' as SoftwareTabKey },
            ].map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => onSelectTab(k.tab)}
                className="rounded-xl border border-[#E2E8F0] bg-white p-3 text-left cursor-pointer hover:border-indigo-400 transition min-w-0"
              >
                <span className="text-[10px] font-bold uppercase text-slate-500 block truncate">{k.label}</span>
                <p className="mono-num mt-1 text-lg font-extrabold text-[#0F172A] m-0">{k.value}</p>
                <span className="mt-0.5 block text-[10.5px] text-slate-500 truncate">{k.sub}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={openNewProjectModal} className={btnPrimaryCls}>
              <Plus size={14} /> Create Project
            </button>
            <button type="button" onClick={openNewCustomerModal} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100">
              <UserPlus size={14} /> Create Customer
            </button>
            <button type="button" onClick={openNewInqModal} className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 cursor-pointer hover:bg-indigo-100">
              <Plus size={14} /> Add Inquiry
            </button>
          </div>
        </div>
      )}

      {/* 2. SOFTWARE PROJECTS CRUD */}
      {activeTab === 'software-projects' && (
        <div className="w-full min-w-0">
          <ModernDataList
            title="Software Projects & SaaS"
            rows={projects}
            getRowId={(p) => p.id}
            onViewRow={(p) => setViewProject(p)}
            onBulkDelete={(selected, clear) => promptBulkDelete('Projects', selected, clear, verticalsService.deleteSoftwareProject)}
            searchKeys={(p) => `${p.name} ${p.licenseType || ''} ${p.hostingProvider || ''} ${p.clientIndustry || ''} ${p.description || ''}`}
            filterOptions={PROJECT_STATUSES}
            getFilterValue={(p) => normalizeProjectStatus(p.status)}
            headerRight={
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`rounded-lg px-2.5 py-1 font-bold border-0 cursor-pointer ${
                      billingCycle === 'monthly' ? 'bg-[#09090B] text-white' : 'bg-transparent text-zinc-600'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('yearly')}
                    className={`rounded-lg px-2.5 py-1 font-bold border-0 cursor-pointer ${
                      billingCycle === 'yearly' ? 'bg-[#09090B] text-white' : 'bg-transparent text-zinc-600'
                    }`}
                  >
                    Yearly
                  </button>
                </div>
                <button type="button" onClick={openNewProjectModal} className={btnPrimaryCls}>
                  <Plus size={14} /> Create Project
                </button>
              </div>
            }
            columns={[
              {
                key: 'image',
                label: 'Img',
                render: (p) =>
                  p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="h-11 w-14 rounded-xl border border-zinc-200 object-cover shrink-0" />
                  ) : (
                    <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-indigo-50 text-indigo-700">
                      <Code2 size={18} />
                    </div>
                  ),
              },
              {
                key: 'name',
                label: 'Project & Type',
                sortValue: (p) => p.name,
                render: (p) => (
                  <div className="min-w-[180px] max-w-[300px]">
                    <div className="font-bold text-[13px] text-[#09090B]">{p.name}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1">
                      <span className="rounded bg-indigo-50 border border-indigo-200/70 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800">
                        {p.licenseType || p.categoryName || 'SaaS'}
                      </span>
                      {p.hostingProvider && (
                        <span className="text-[10px] text-zinc-500 truncate max-w-[180px]">{p.hostingProvider}</span>
                      )}
                    </div>
                  </div>
                ),
              },
              {
                key: 'price',
                label: billingCycle === 'yearly' ? 'Yearly Price' : 'Monthly Price',
                align: 'right',
                sortValue: (p) => Number(billingCycle === 'yearly' ? p.amcFee || Number(p.price || 0) * 12 : p.price || 0),
                render: (p) => {
                  const monthly = Number(p.price || 0);
                  const yearly = Number(p.amcFee || 0) > 0 ? Number(p.amcFee) : monthly * 12;
                  const val = billingCycle === 'yearly' ? yearly : monthly;
                  if (val <= 0) return <span className="text-[11px] font-semibold text-zinc-500">Custom</span>;
                  return (
                    <div className="text-right whitespace-nowrap">
                      <span className="mono-num font-extrabold text-[#09090B]">
                        ₹{val.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-500 ml-1">
                        /{billingCycle === 'yearly' ? 'yr' : 'mo'}
                      </span>
                    </div>
                  );
                },
              },
              {
                key: 'redirect',
                label: 'Link',
                align: 'center',
                render: (p) =>
                  p.redirectUrl ? (
                    <a
                      href={p.redirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10.5px] font-bold text-indigo-800 no-underline hover:bg-indigo-100 whitespace-nowrap"
                    >
                      <Globe size={11} /> Open <ExternalLink size={10} />
                    </a>
                  ) : (
                    <span className="text-[10.5px] text-zinc-400">—</span>
                  ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (p) => (
                  <select
                    value={normalizeProjectStatus(p.status)}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      void runAction(async () => {
                        await verticalsService.updateSoftwareProject(p.id, { status: nextStatus });
                        return `"${p.name}" marked ${nextStatus}.`;
                      });
                    }}
                    className={`rounded-lg border px-2 py-1 text-[10.5px] font-bold cursor-pointer ${getProjectStatusCls(p.status)}`}
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st.value} value={st.value}>{st.label}</option>
                    ))}
                  </select>
                ),
              },
              {
                key: 'actions',
                label: 'Manage',
                align: 'right',
                render: (p) => (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditProjectModal(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                    >
                      <Edit3 size={11} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          title: `Delete "${p.name}"?`,
                          description: 'Remove this software project permanently?',
                          onConfirm: async () => {
                            await verticalsService.deleteSoftwareProject(p.id);
                            setMsg(`Deleted "${p.name}".`);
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

      {/* 3. SOFTWARE CUSTOMERS CRUD */}
      {activeTab === 'software-customers' && (
        <ModernDataList
          title="Software Customers"
          rows={customers}
          getRowId={(c) => c.id}
          onBulkDelete={(selected, clear) => promptBulkDelete('Customers', selected, clear, adminService.deleteParlourCustomer)}
          searchKeys={(c) => `${c.name} ${c.phone} ${c.email || ''}`}
          headerRight={
            <button type="button" onClick={openNewCustomerModal} className={btnPrimaryCls}>
              <UserPlus size={14} /> Create Customer
            </button>
          }
          columns={[
            {
              key: 'name',
              label: 'Customer',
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
              key: 'actions',
              label: 'Manage',
              align: 'right',
              render: (c) => (
                <div className="inline-flex items-center gap-1">
                  <button type="button" onClick={() => openEditCustomerModal(c)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer">
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete "${c.name}"?`,
                        description: 'Remove this customer permanently?',
                        onConfirm: async () => {
                          await adminService.deleteParlourCustomer(c.id);
                          setMsg(`Deleted "${c.name}".`);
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

      {/* 4. SOFTWARE INQUIRIES CRUD */}
      {activeTab === 'software-inquiries' && (
        <ModernDataList
          title="Software Inquiries"
          rows={inquiries}
          getRowId={(iq) => iq.id}
          onBulkDelete={(selected, clear) => promptBulkDelete('Inquiries', selected, clear, verticalsService.deleteSoftwareInquiry)}
          searchKeys={(iq) => `${iq.clientName} ${iq.phone || ''} ${iq.projectType || ''} ${iq.details || ''}`}
          filterOptions={[
            { value: 'NEW', label: 'New' },
            { value: 'CONTACTED', label: 'Contacted' },
            { value: 'CONVERTED', label: 'Converted' },
            { value: 'CLOSED', label: 'Closed' },
          ]}
          getFilterValue={(iq) => String(iq.status || 'NEW').toUpperCase()}
          headerRight={
            <button type="button" onClick={openNewInqModal} className={btnPrimaryCls}>
              <Plus size={14} /> Add Inquiry
            </button>
          }
          columns={[
            {
              key: 'client',
              label: 'Client & Project',
              sortValue: (iq) => iq.clientName,
              render: (iq) => (
                <div>
                  <div className="font-bold text-[#09090B]">{iq.clientName}</div>
                  <div className="text-[11px] text-zinc-500">{iq.phone} • {iq.projectType}</div>
                </div>
              ),
            },
            {
              key: 'budget',
              label: 'Budget',
              render: (iq) => <span className="mono-num font-bold text-indigo-700">{iq.budget ? `₹${iq.budget}` : '—'}</span>,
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
                      await verticalsService.updateSoftwareInquiry(iq.id, nextStatus);
                      return `Inquiry marked ${nextStatus}.`;
                    });
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B]"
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
                <div className="inline-flex items-center gap-1">
                  <button type="button" onClick={() => openEditInqModal(iq)} className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer">
                    <Edit3 size={11} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        title: `Delete Inquiry "${iq.clientName}"?`,
                        description: 'Remove this software inquiry permanently?',
                        onConfirm: async () => {
                          await verticalsService.deleteSoftwareInquiry(iq.id);
                          setMsg(`Deleted inquiry for "${iq.clientName}".`);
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

      {/* ── MODALS ─────────────────────────────────────────────────────────── */}
      {/* Create / Edit Software Project Modal */}
      <ModernModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title={projectForm.id ? `Edit Project: ${projectForm.name}` : 'Create Software Project'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveProject} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}

          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Project Name *</label>
              <input required placeholder="e.g. Kashi Salon & Billing SaaS" value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Software Type (SaaS / Admin / Custom)</label>
              <input placeholder="e.g. SaaS / Admin Panel / ERP" value={projectForm.softwareType} onChange={(e) => setProjectForm({ ...projectForm, softwareType: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['SaaS', 'Admin Panel', 'Web App', 'Mobile App', 'E-Commerce', 'ERP'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setProjectForm((prev) => ({ ...prev, softwareType: t }))}
                className={`rounded-lg border px-2 py-0.5 text-[10.5px] font-bold cursor-pointer ${
                  projectForm.softwareType === t ? 'bg-[#09090B] text-white border-[#09090B]' : 'bg-white text-zinc-600 border-zinc-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Technology Stack</label>
              <input placeholder="Next.js, NestJS, PostgreSQL" value={projectForm.technology} onChange={(e) => setProjectForm({ ...projectForm, technology: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Redirect URL (Own or 3rd Party)</label>
              <input placeholder="https://example.com" value={projectForm.redirectUrl} onChange={(e) => setProjectForm({ ...projectForm, redirectUrl: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Purpose / Goal</label>
              <input placeholder="e.g. Complete salon, POS & billing automation" value={projectForm.purpose} onChange={(e) => setProjectForm({ ...projectForm, purpose: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-zinc-600 mb-0.5">Dashboards (Count &amp; Names)</label>
              <input placeholder="e.g. 3 Dashboards: Admin, Staff, Customer" value={projectForm.totalDashboards} onChange={(e) => setProjectForm({ ...projectForm, totalDashboards: e.target.value })} className={inputCls} />
            </div>
          </div>

          <textarea rows={2} placeholder="Main Project Description..." value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} className={inputCls} />

          <MultiFeatureInput
            label="Additional Descriptions / Modules (1+)"
            values={projectForm.extraDescriptions}
            onChange={(next) => setProjectForm({ ...projectForm, extraDescriptions: next })}
            placeholder="Add extra description or module..."
          />

          <MultiFeatureInput
            label="Project Features (Added by Admin)"
            values={projectForm.features}
            onChange={(next) => setProjectForm({ ...projectForm, features: next })}
            placeholder="Add feature..."
            suggestions={['Multi-Tenant SaaS', 'Role-Based Admin', 'PDF Billing', 'Mobile Responsive']}
          />

          <div className="grid gap-2 sm:grid-cols-4">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Monthly Price (₹/mo)</label>
              <input type="number" min={0} placeholder="e.g. 999" value={projectForm.price} onChange={(e) => setProjectForm({ ...projectForm, price: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Yearly Price (₹/yr)</label>
              <input type="number" min={0} placeholder="e.g. 9999" value={projectForm.amcFee} onChange={(e) => setProjectForm({ ...projectForm, amcFee: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Discount ₹ (Opt)</label>
              <input type="number" min={0} placeholder="0" value={projectForm.discount} onChange={(e) => setProjectForm({ ...projectForm, discount: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Status</label>
              <select value={projectForm.status} onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })} className={inputCls}>
                {PROJECT_STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>{st.label}</option>
                ))}
              </select>
            </div>
          </div>

          <CloudinaryImagePicker
            label="Project Cover Photo"
            folder="software-projects"
            value={projectForm.imageUrl}
            onChange={(url) => setProjectForm({ ...projectForm, imageUrl: url })}
          />

          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>
            {savingForm ? 'Saving...' : projectForm.id ? 'Update Project' : 'Save Project'}
          </button>
        </form>
      </ModernModal>

      {/* Project Full View Modal */}
      <ModernModal open={Boolean(viewProject)} onClose={() => setViewProject(null)} title={viewProject?.name || 'Project Details'} maxWidth="max-w-xl">
        {viewProject && (() => {
          const meta = parseProjectMeta(viewProject);
          return (
            <div className="space-y-3 text-xs">
              {viewProject.imageUrl && <img src={viewProject.imageUrl} alt={viewProject.name} className="w-full aspect-[16/9] object-cover rounded-2xl border border-zinc-200" />}
              <div className="flex flex-wrap gap-2">
                <span className={`rounded-full border px-2.5 py-0.5 font-bold uppercase ${getProjectStatusCls(viewProject.status)}`}>
                  {normalizeProjectStatus(viewProject.status)}
                </span>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-bold text-indigo-800">
                  {viewProject.licenseType || viewProject.categoryName || 'SaaS'}
                </span>
                {viewProject.hostingProvider && (
                  <span className="rounded-full bg-zinc-100 border border-zinc-200 px-2.5 py-0.5 font-semibold text-zinc-700">
                    {viewProject.hostingProvider}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-emerald-700">Monthly Plan</div>
                  <div className="mono-num text-sm font-extrabold text-emerald-800">
                    {Number(viewProject.price || 0) > 0 ? `₹${Number(viewProject.price).toLocaleString('en-IN')} / mo` : 'Custom'}
                  </div>
                </div>
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-2.5">
                  <div className="text-[10px] font-bold uppercase text-indigo-700">Yearly Plan</div>
                  <div className="mono-num text-sm font-extrabold text-indigo-900">
                    {Number(viewProject.amcFee || 0) > 0
                      ? `₹${Number(viewProject.amcFee).toLocaleString('en-IN')} / yr`
                      : Number(viewProject.price || 0) > 0
                        ? `₹${(Number(viewProject.price) * 12).toLocaleString('en-IN')} / yr`
                        : 'Custom'}
                  </div>
                </div>
              </div>
              {(meta.purpose || meta.dashInfo) && (
                <div className="grid sm:grid-cols-2 gap-2">
                  {meta.purpose && <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-2.5"><div className="text-[10px] font-bold uppercase text-zinc-500">Purpose</div><div className="font-semibold text-[#09090B] mt-0.5">{meta.purpose}</div></div>}
                  {meta.dashInfo && <div className="rounded-xl bg-indigo-50/50 border border-indigo-200 p-2.5"><div className="text-[10px] font-bold uppercase text-indigo-700">Dashboards</div><div className="font-semibold text-indigo-950 mt-0.5">{meta.dashInfo}</div></div>}
                </div>
              )}
              {viewProject.description && <p className="m-0 text-zinc-700 rounded-xl border border-zinc-200 p-3">{viewProject.description}</p>}
              {Array.isArray(viewProject.services) && viewProject.services.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase text-zinc-500">Additional Descriptions</div>
                  {viewProject.services.map((s: string, i: number) => (
                    <div key={i} className="rounded-lg bg-zinc-50 border border-zinc-200 px-2.5 py-1.5">{s}</div>
                  ))}
                </div>
              )}
              {Array.isArray(viewProject.features) && viewProject.features.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {viewProject.features.map((f: string, i: number) => (
                    <span key={i} className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-semibold text-emerald-800">✓ {f}</span>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                {viewProject.redirectUrl && (
                  <a href={viewProject.redirectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 no-underline">
                    <Globe size={13} /> Open Live URL <ExternalLink size={12} />
                  </a>
                )}
                <button type="button" onClick={() => { const t = viewProject; setViewProject(null); openEditProjectModal(t); }} className={btnPrimaryCls}>
                  <Edit3 size={13} /> Edit Project
                </button>
              </div>
            </div>
          );
        })()}
      </ModernModal>

      {/* Customer Modal */}
      <ModernModal open={customerModalOpen} onClose={() => setCustomerModalOpen(false)} title={customerForm.id ? 'Edit Customer' : 'Create Software Customer'}>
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

      {/* Software Inquiry Modal */}
      <ModernModal open={inqModalOpen} onClose={() => setInqModalOpen(false)} title={inqForm.id ? 'Edit Inquiry' : 'Add Software Inquiry'}>
        <form onSubmit={handleSaveInquiry} className="space-y-3">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{formError}</div>}
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Client Name *" value={inqForm.clientName} onChange={(e) => setInqForm({ ...inqForm, clientName: e.target.value })} className={inputCls} />
            <input required placeholder="Phone *" value={inqForm.phone} onChange={(e) => setInqForm({ ...inqForm, phone: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Project Type" value={inqForm.projectType} onChange={(e) => setInqForm({ ...inqForm, projectType: e.target.value })} className={inputCls} />
            <input placeholder="Budget ₹" value={inqForm.budget} onChange={(e) => setInqForm({ ...inqForm, budget: e.target.value })} className={inputCls} />
          </div>
          <select value={inqForm.status} onChange={(e) => setInqForm({ ...inqForm, status: e.target.value })} className={inputCls}>
            <option value="NEW">NEW</option>
            <option value="CONTACTED">CONTACTED</option>
            <option value="CONVERTED">CONVERTED</option>
            <option value="CLOSED">CLOSED</option>
          </select>
          <textarea rows={2} placeholder="Project requirements..." value={inqForm.details} onChange={(e) => setInqForm({ ...inqForm, details: e.target.value })} className={inputCls} />
          <button type="submit" disabled={savingForm} className={`${btnPrimaryCls} w-full py-2.5`}>{savingForm ? 'Saving...' : 'Save Inquiry'}</button>
        </form>
      </ModernModal>

      <AdminConfirmModal target={deleteTarget} loading={deleting} error={deleteError} onConfirm={confirmDelete} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
