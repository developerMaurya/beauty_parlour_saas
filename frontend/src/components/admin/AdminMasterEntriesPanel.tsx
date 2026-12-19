'use client';

import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList, type DataColumn } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';

export type AdminMasterEntryType = 'branches' | 'departments' | 'designations' | 'skills' | 'roles' | 'holidays';

interface EntryForm {
  id: string;
  name: string;
  code: string;
  phone: string;
  email: string;
  openingTime: string;
  closingTime: string;
  description: string;
  category: string;
  targetBusiness: string;
  permissionsText: string;
  date: string;
  status: string;
}

const LABELS: Record<AdminMasterEntryType, string> = {
  branches: 'Branches',
  departments: 'Departments',
  designations: 'Designations',
  skills: 'Skills',
  roles: 'Roles & Permissions',
  holidays: 'Holidays',
};

const SINGULAR_LABELS: Record<AdminMasterEntryType, string> = {
  branches: 'Branch',
  departments: 'Department',
  designations: 'Designation',
  skills: 'Skill',
  roles: 'Role',
  holidays: 'Holiday',
};

const EMPTY_FORM: Omit<EntryForm, 'date'> = {
  id: '',
  name: '',
  code: '',
  phone: '',
  email: '',
  openingTime: '09:00',
  closingTime: '20:30',
  description: '',
  category: 'General',
  targetBusiness: 'ALL',
  permissionsText: 'VIEW_DASHBOARD, MANAGE_RECORDS',
  status: 'active',
};

async function fetchEntries(type: AdminMasterEntryType): Promise<any[]> {
  const response = await {
    branches: adminService.getBranches,
    departments: adminService.getDepartments,
    designations: adminService.getDesignations,
    skills: adminService.getSkills,
    roles: adminService.getRoles,
    holidays: adminService.getHolidays,
  }[type]();
  if (!Array.isArray(response?.data)) throw new Error(`Could not load ${LABELS[type].toLowerCase()}.`);
  return response.data;
}

export function AdminMasterEntriesPanel({
  entryType,
  defaultBusiness,
  setMsg,
}: {
  entryType: AdminMasterEntryType;
  defaultBusiness?: string;
  setMsg: (message: string) => void;
}) {
  const [entries, setEntries] = useState<any[]>([]);
  const normalizedDefaultBiz = defaultBusiness ? String(defaultBusiness).toUpperCase() : 'ALL';
  const [form, setForm] = useState<EntryForm>({
    ...EMPTY_FORM,
    targetBusiness: normalizedDefaultBiz === 'BEAUTY' ? 'PARLOUR' : normalizedDefaultBiz,
    date: new Date().toISOString().slice(0, 10),
  });
  const [modalOpen, setModalOpen] = useState(false);

  async function loadEntries() {
    try {
      setEntries(await fetchEntries(entryType));
    } catch (error) {
      setMsg(error instanceof Error ? error.message : `Could not load ${LABELS[entryType].toLowerCase()}.`);
    }
  }

  useEffect(() => {
    void loadEntries();
  }, [entryType]);

  function startCreate() {
    const defaultCat =
      normalizedDefaultBiz === 'BEAUTY' || normalizedDefaultBiz === 'PARLOUR'
        ? 'Parlour'
        : normalizedDefaultBiz === 'EVENTS' || normalizedDefaultBiz === 'EVENT'
          ? 'Events'
          : normalizedDefaultBiz === 'SOFTWARE'
            ? 'Software'
            : normalizedDefaultBiz === 'PLOTTING'
              ? 'Plotting'
              : 'General';
    setForm({
      ...EMPTY_FORM,
      category: defaultCat,
      targetBusiness: normalizedDefaultBiz === 'BEAUTY' ? 'PARLOUR' : normalizedDefaultBiz === 'EVENT' ? 'EVENTS' : normalizedDefaultBiz,
      date: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  }

  function startEdit(entry: any) {
    setForm({
      ...EMPTY_FORM,
      id: entry.id,
      name: entry.name || '',
      code: entry.code || '',
      phone: entry.phone || '',
      email: entry.email || '',
      openingTime: entry.openingTime || '09:00',
      closingTime: entry.closingTime || '20:30',
      description: entry.description || '',
      category: entry.category || 'General',
      targetBusiness: entry.targetBusiness || 'ALL',
      permissionsText: Array.isArray(entry.permissions) ? entry.permissions.join(', ') : '',
      date: entry.date ? String(entry.date).slice(0, 10) : new Date().toISOString().slice(0, 10),
      status: entry.status || 'active',
    });
    setModalOpen(true);
  }

  async function saveEntry(event: React.FormEvent) {
    event.preventDefault();
    const editing = Boolean(form.id);
    try {
      switch (entryType) {
        case 'branches': {
          const payload = {
            name: form.name,
            code: form.code,
            phone: form.phone,
            email: form.email,
            openingTime: form.openingTime,
            closingTime: form.closingTime,
            ...(editing ? { status: form.status } : {}),
          };
          if (editing) await adminService.updateBranch(form.id, payload);
          else await adminService.createBranch(payload);
          break;
        }
        case 'departments': {
          const payload = { name: form.name, description: form.description, ...(editing ? { status: form.status } : {}) };
          if (editing) await adminService.updateDepartment(form.id, payload);
          else await adminService.createDepartment(payload);
          break;
        }
        case 'designations': {
          const payload = { name: form.name, description: form.description, ...(editing ? { status: form.status } : {}) };
          if (editing) await adminService.updateDesignation(form.id, payload);
          else await adminService.createDesignation(payload);
          break;
        }
        case 'skills': {
          const payload = { name: form.name, category: form.category, ...(editing ? { status: form.status } : {}) };
          if (editing) await adminService.updateSkill(form.id, payload);
          else await adminService.createSkill(payload);
          break;
        }
        case 'roles': {
          const payload = {
            name: form.name,
            targetBusiness: form.targetBusiness,
            permissions: form.permissionsText.split(',').map((permission) => permission.trim()).filter(Boolean),
            ...(editing ? { status: form.status } : {}),
          };
          if (editing) await adminService.updateRole(form.id, payload);
          else await adminService.createRole(payload);
          break;
        }
        case 'holidays': {
          const payload = { name: form.name, date: form.date, description: form.description, ...(editing ? { status: form.status } : {}) };
          if (editing) await adminService.updateHoliday(form.id, payload);
          else await adminService.createHoliday(payload);
          break;
        }
      }
      setMsg(`${SINGULAR_LABELS[entryType]} ${form.name} ${editing ? 'updated' : 'added'}.`);
      setModalOpen(false);
      await loadEntries();
    } catch (error) {
      setMsg(error instanceof Error ? error.message : `Could not save ${LABELS[entryType].toLowerCase()}.`);
    }
  }

  async function deleteEntry(entry: any) {
    try {
      switch (entryType) {
        case 'branches':
          await adminService.deleteBranch(entry.id);
          break;
        case 'departments':
          await adminService.deleteDepartment(entry.id);
          break;
        case 'designations':
          await adminService.deleteDesignation(entry.id);
          break;
        case 'skills':
          await adminService.deleteSkill(entry.id);
          break;
        case 'roles':
          await adminService.deleteRole(entry.id);
          break;
        case 'holidays':
          await adminService.deleteHoliday(entry.id);
          break;
      }
      setMsg(`${SINGULAR_LABELS[entryType]} ${entry.name} deleted.`);
      await loadEntries();
    } catch (error) {
      setMsg(error instanceof Error ? error.message : `Could not delete ${LABELS[entryType].toLowerCase()}.`);
    }
  }

  async function updateStatus(entry: any, status: string) {
    try {
      if (entryType === 'branches') await adminService.updateBranch(entry.id, { status });
      if (entryType === 'departments') await adminService.updateDepartment(entry.id, { status });
      if (entryType === 'designations') await adminService.updateDesignation(entry.id, { status });
      if (entryType === 'skills') await adminService.updateSkill(entry.id, { status });
      if (entryType === 'roles') await adminService.updateRole(entry.id, { status });
      if (entryType === 'holidays') await adminService.updateHoliday(entry.id, { status });
      setMsg(`${entry.name} marked ${status}.`);
      await loadEntries();
    } catch (error) {
      setMsg(error instanceof Error ? error.message : `Could not update ${entry.name} status.`);
    }
  }

  function statusColumn(): DataColumn<any> {
    return {
      key: 'status',
      label: 'Status',
      render: (entry) => entry.isSystem
        ? <span className="text-[11px] font-bold text-zinc-500">{entry.status || 'active'} · System</span>
        : (
          <select
            aria-label={`Change status for ${entry.name}`}
            value={entry.status || 'active'}
            onChange={(event) => void updateStatus(entry, event.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B]"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        ),
    };
  }

  const columns: DataColumn<any>[] = [
    ...(entryType === 'branches'
      ? [
          { key: 'name', label: 'Branch', render: (entry: any) => <div><p className="m-0 font-bold text-[#09090B]">{entry.name}</p><p className="m-0 text-[11px] text-zinc-500">{entry.code || 'No code'} · {entry.phone || 'No phone'}</p></div> },
          { key: 'hours', label: 'Hours', render: (entry: any) => <span>{entry.openingTime}–{entry.closingTime}</span> },
        ]
      : entryType === 'departments' || entryType === 'designations'
        ? [{ key: 'name', label: entryType === 'departments' ? 'Department' : 'Designation', render: (entry: any) => <div><p className="m-0 font-bold text-[#09090B]">{entry.name}</p><p className="m-0 text-[11px] text-zinc-500">{entry.description || '—'}</p></div> }]
        : entryType === 'skills'
          ? [{ key: 'name', label: 'Skill', render: (entry: any) => <span className="font-bold text-[#09090B]">{entry.name}</span> }, { key: 'category', label: 'Category', render: (entry: any) => <span>{entry.category || 'General'}</span> }]
          : entryType === 'roles'
            ? [{ key: 'name', label: 'Role & Permissions', render: (entry: any) => <div><p className="m-0 font-bold text-[#09090B]">{entry.name} <span className="text-[10px] text-zinc-500">({entry.code})</span></p><p className="m-0 text-[11px] text-zinc-500">{Array.isArray(entry.permissions) ? entry.permissions.join(', ') : ''}</p></div> }, { key: 'vertical', label: 'Business', render: (entry: any) => <span className="font-semibold">{entry.targetBusiness}</span> }]
            : [{ key: 'holiday', label: 'Holiday', render: (entry: any) => <div><p className="m-0 font-bold text-[#09090B]">{entry.name}</p><p className="m-0 text-[11px] text-zinc-500">{entry.description || '—'}</p></div> }, { key: 'date', label: 'Date', render: (entry: any) => <span className="mono-num font-semibold">{entry.date}</span> }]),
    statusColumn(),
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (entry) => entry.isSystem
        ? <span className="text-[11px] text-zinc-400">Protected</span>
        : (
          <div className="inline-flex items-center gap-1.5">
            <button type="button" aria-label={`Edit ${entry.name}`} onClick={() => startEdit(entry)} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-[#09090B] cursor-pointer"><Edit3 size={12} /></button>
            <button type="button" aria-label={`Delete ${entry.name}`} onClick={() => void deleteEntry(entry)} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
          </div>
        ),
    },
  ];

  const title = LABELS[entryType];

  return (
    <>
      <ModernDataList
        title={title}
        rows={entries}
        getRowId={(entry) => entry.id}
        searchKeys={(entry) => `${entry.name || ''} ${entry.code || ''} ${entry.description || ''} ${entry.targetBusiness || ''} ${entry.category || ''}`}
        headerRight={
          <button type="button" onClick={startCreate} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
            <Plus size={14} /> Add {SINGULAR_LABELS[entryType]}
          </button>
        }
        columns={columns}
        emptyText={`No ${title.toLowerCase()} found. Add one to get started.`}
      />

      <ModernModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${form.id ? 'Edit' : 'Add'} ${entryType === 'roles' ? 'Role & Permissions' : SINGULAR_LABELS[entryType]}`}
      >
        <form onSubmit={saveEntry} className="space-y-3">
          <input required placeholder="Name *" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          {entryType === 'branches' && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <input placeholder="Branch code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input placeholder="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
              <input type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <div className="grid gap-2 sm:grid-cols-2">
                <input aria-label="Opening time" type="time" value={form.openingTime} onChange={(event) => setForm({ ...form, openingTime: event.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <input aria-label="Closing time" type="time" value={form.closingTime} onChange={(event) => setForm({ ...form, closingTime: event.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              </div>
            </>
          )}
          {(entryType === 'departments' || entryType === 'designations' || entryType === 'holidays') && (
            <input placeholder="Description (optional)" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          )}
          {entryType === 'skills' && (
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="Parlour">Parlour</option>
              <option value="Events">Events</option>
              <option value="Software">Software</option>
              <option value="Plotting">Plotting</option>
              <option value="General">General</option>
            </select>
          )}
          {entryType === 'roles' && (
            <>
              <select value={form.targetBusiness} onChange={(event) => setForm({ ...form, targetBusiness: event.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                <option value="ALL">All business verticals</option>
                <option value="PARLOUR">Beauty Parlour</option>
                <option value="EVENTS">Events</option>
                <option value="PLOTTING">Plotting</option>
                <option value="RENT">Office Rent</option>
                <option value="SOFTWARE">Software</option>
                <option value="ELECTRONICS">Electronics & Solar</option>
                <option value="CONSTRUCTION">Construction</option>
                <option value="VIDEOGRAPHY">Videography</option>
                <option value="CAR_BOOKING">Car Booking</option>
              </select>
              <textarea rows={3} placeholder="Permissions (comma-separated)" value={form.permissionsText} onChange={(event) => setForm({ ...form, permissionsText: event.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </>
          )}
          {entryType === 'holidays' && <input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />}
          {form.id && (
            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#09090B] px-4 py-2 text-xs font-bold text-white border-0 cursor-pointer">{form.id ? 'Update' : 'Add'} {SINGULAR_LABELS[entryType]}</button>
          </div>
        </form>
      </ModernModal>
    </>
  );
}

export function AdminVerticalOrgSetupPanel({
  verticalLabel,
  defaultBusiness,
  setMsg,
}: {
  verticalLabel: string;
  defaultBusiness?: string;
  setMsg: (message: string) => void;
}) {
  const [entryType, setEntryType] = useState<AdminMasterEntryType>('branches');
  const tabs: Array<{ id: AdminMasterEntryType; label: string }> = [
    { id: 'branches', label: 'Branches' },
    { id: 'departments', label: 'Departments' },
    { id: 'designations', label: 'Designations' },
    { id: 'skills', label: 'Skills' },
    { id: 'roles', label: 'Roles & Permissions' },
    { id: 'holidays', label: 'Holidays' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E0D5] bg-white p-4">
        <div>
          <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-zinc-500">{verticalLabel}</p>
          <h3 className="m-0 mt-0.5 text-sm font-extrabold text-[#09090B]">
            Branches, Departments, Designations, Skills, Roles &amp; Holidays
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const active = entryType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setEntryType(t.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  active ? 'border-0 bg-[#09090B] text-white' : 'border border-zinc-300 bg-zinc-50 text-[#09090B]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <AdminMasterEntriesPanel entryType={entryType} defaultBusiness={defaultBusiness} setMsg={setMsg} />
    </div>
  );
}
