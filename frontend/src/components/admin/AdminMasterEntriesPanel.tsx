'use client';

import React, { useEffect, useState } from 'react';
import {
  Building,
  Layers,
  Briefcase,
  Sparkles,
  Shield,
  Calendar,
  Plus,
  Trash2,
} from 'lucide-react';
import { adminService } from '@/services/apiServices';

type EntryTab = 'branches' | 'departments' | 'designations' | 'skills' | 'roles' | 'holidays';

export function AdminMasterEntriesPanel({
  initialTab = 'branches',
  setMsg,
}: {
  initialTab?: EntryTab;
  setMsg: (m: string) => void;
}) {
  const [sub, setSub] = useState<EntryTab>(initialTab);
  const [branches, setBranches] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [designations, setDesignations] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);

  const [branchForm, setBranchForm] = useState({ name: '', code: '', phone: '', email: '', openingTime: '09:00', closingTime: '20:30' });
  const [deptForm, setDeptForm] = useState({ name: '', description: '' });
  const [desigForm, setDesigForm] = useState({ name: '', description: '' });
  const [skillForm, setSkillForm] = useState({ name: '', category: 'General' });
  const [roleForm, setRoleForm] = useState({ name: '', targetBusiness: 'ALL', permissionsText: 'VIEW_DASHBOARD, MANAGE_RECORDS' });
  const [holidayForm, setHolidayForm] = useState({ name: '', date: new Date().toISOString().split('T')[0], description: '' });

  async function loadEntries() {
    try {
      const results = await Promise.allSettled([
        adminService.getBranches(),
        adminService.getDepartments(),
        adminService.getDesignations(),
        adminService.getSkills(),
        adminService.getRoles(),
        adminService.getHolidays(),
      ]);
      const pick = (idx: number) =>
        results[idx].status === 'fulfilled' && Array.isArray((results[idx] as PromiseFulfilledResult<any>).value?.data)
          ? (results[idx] as PromiseFulfilledResult<any>).value.data
          : [];
      setBranches(pick(0));
      setDepartments(pick(1));
      setDesignations(pick(2));
      setSkills(pick(3));
      setRoles(pick(4));
      setHolidays(pick(5));
    } catch {
      // handled gracefully
    }
  }

  useEffect(() => {
    loadEntries();
  }, []);

  useEffect(() => {
    setSub(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
        <span className="inline-block rounded-full bg-[#09090B] px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-white">
          Master Folder • Organization Master Entries
        </span>
        <h2 className="mt-1.5 text-lg font-extrabold text-[#09090B] m-0">
          Branches, Departments, Designations, Skills, Roles &amp; Holidays
        </h2>
        <p className="text-xs text-zinc-500 m-0">
          All organization master tables stored cleanly in PostgreSQL and shared across Admin, Staff &amp; Vertical Dashboards.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: 'branches' as EntryTab, label: `Branches (${branches.length})`, icon: Building },
            { id: 'departments' as EntryTab, label: `Departments (${departments.length})`, icon: Layers },
            { id: 'designations' as EntryTab, label: `Designations (${designations.length})`, icon: Briefcase },
            { id: 'skills' as EntryTab, label: `Skills (${skills.length})`, icon: Sparkles },
            { id: 'roles' as EntryTab, label: `Roles & Permissions (${roles.length})`, icon: Shield },
            { id: 'holidays' as EntryTab, label: `Holidays (${holidays.length})`, icon: Calendar },
          ].map((t) => {
            const Icon = t.icon;
            const active = sub === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSub(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  active ? 'border-0 bg-[#09090B] text-white' : 'border border-zinc-300 bg-[#F8F5F0] text-[#09090B]'
                }`}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* BRANCHES */}
      {sub === 'branches' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createBranch(branchForm);
              setBranchForm({ name: '', code: '', phone: '', email: '', openingTime: '09:00', closingTime: '20:30' });
              setMsg('Branch created in Master Entries!');
              loadEntries();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5"><Plus size={14} /> Add Branch Location</h3>
            <input required placeholder="Branch Name * (e.g. Varanasi Ring Road)" value={branchForm.name} onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Code (BR-VNS)" value={branchForm.code} onChange={(e) => setBranchForm({ ...branchForm, code: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Phone" value={branchForm.phone} onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Open (09:00)" value={branchForm.openingTime} onChange={(e) => setBranchForm({ ...branchForm, openingTime: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input placeholder="Close (20:30)" value={branchForm.closingTime} onChange={(e) => setBranchForm({ ...branchForm, closingTime: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Branch</button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Active Branches ({branches.length})</h3>
            {branches.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                <div>
                  <strong className="text-[#09090B]">{b.name}</strong> ({b.code})
                  <div className="text-[11px] text-zinc-500">{b.phone} • {b.openingTime} - {b.closingTime}</div>
                </div>
                <button type="button" onClick={async () => { await adminService.deleteBranch(b.id); setMsg('Branch deleted'); loadEntries(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DEPARTMENTS */}
      {sub === 'departments' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createDepartment(deptForm);
              setDeptForm({ name: '', description: '' });
              setMsg('Department added!');
              loadEntries();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5"><Plus size={14} /> Add Department</h3>
            <input required placeholder="Department Name *" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Description" value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Department</button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Departments ({departments.length})</h3>
            {departments.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                <div><strong className="text-[#09090B]">{d.name}</strong> <span className="text-zinc-500">• {d.description || 'Active Department'}</span></div>
                <button type="button" onClick={async () => { await adminService.deleteDepartment(d.id); setMsg('Department removed'); loadEntries(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DESIGNATIONS */}
      {sub === 'designations' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createDesignation(desigForm);
              setDesigForm({ name: '', description: '' });
              setMsg('Designation added!');
              loadEntries();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5"><Plus size={14} /> Add Designation</h3>
            <input required placeholder="Designation Title *" value={desigForm.name} onChange={(e) => setDesigForm({ ...desigForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Description" value={desigForm.description} onChange={(e) => setDesigForm({ ...desigForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Designation</button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Designations ({designations.length})</h3>
            {designations.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                <div><strong className="text-[#09090B]">{d.name}</strong> <span className="text-zinc-500">• {d.description || 'Staff Role'}</span></div>
                <button type="button" onClick={async () => { await adminService.deleteDesignation(d.id); setMsg('Designation removed'); loadEntries(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SKILLS */}
      {sub === 'skills' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createSkill(skillForm);
              setSkillForm({ name: '', category: 'General' });
              setMsg('Skill added!');
              loadEntries();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5"><Plus size={14} /> Add Master Skill</h3>
            <input required placeholder="Skill Name * (e.g. Airbrush / Cold Pyro / React)" value={skillForm.name} onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <select value={skillForm.category} onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="Parlour">Parlour</option>
              <option value="Events">Jay Gurudev Events</option>
              <option value="Software">RB Software</option>
              <option value="Plotting">Plotting</option>
              <option value="General">General</option>
            </select>
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Skill</button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Skills Catalog ({skills.length})</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <div key={s.id} className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-[#F8F5F0] px-3 py-1.5 text-xs">
                  <span><strong>{s.name}</strong> ({s.category})</span>
                  <button type="button" onClick={async () => { await adminService.deleteSkill(s.id); loadEntries(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={12} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ROLES & PERMISSIONS */}
      {sub === 'roles' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createRole({
                name: roleForm.name,
                targetBusiness: roleForm.targetBusiness,
                permissions: roleForm.permissionsText.split(',').map((s) => s.trim()).filter(Boolean),
              });
              setRoleForm({ name: '', targetBusiness: 'ALL', permissionsText: 'VIEW_DASHBOARD, MANAGE_RECORDS' });
              setMsg('Role created!');
              loadEntries();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5"><Plus size={14} /> Add Custom Role</h3>
            <input required placeholder="Role Name * (e.g. Event Manager)" value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <select value={roleForm.targetBusiness} onChange={(e) => setRoleForm({ ...roleForm, targetBusiness: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="ALL">ALL Business Verticals</option>
              <option value="PARLOUR">Golden Beauty Parlour</option>
              <option value="EVENTS">Jay Gurudev Events</option>
              <option value="PLOTTING">Plotting &amp; Lands</option>
              <option value="RENT">Office Rent</option>
              <option value="SOFTWARE">RB Software</option>
              <option value="ELECTRONICS">Electronics &amp; Solar</option>
              <option value="CONSTRUCTION">Building Construction</option>
              <option value="VIDEOGRAPHY">Photo &amp; Videography</option>
              <option value="CAR_BOOKING">Car Booking &amp; Fleet</option>
            </select>
            <input placeholder="Permissions (comma-separated)" value={roleForm.permissionsText} onChange={(e) => setRoleForm({ ...roleForm, permissionsText: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Role</button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">RBAC Roles ({roles.length})</h3>
            {roles.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                <div>
                  <strong className="text-[#09090B]">{r.name}</strong> ({r.code}) • <span className="font-bold">{r.targetBusiness}</span>
                  <div className="text-[11px] text-zinc-500">{Array.isArray(r.permissions) ? r.permissions.join(', ') : ''}</div>
                </div>
                {!r.isSystem && (
                  <button type="button" onClick={async () => { await adminService.deleteRole(r.id); setMsg('Role removed'); loadEntries(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HOLIDAYS */}
      {sub === 'holidays' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createHoliday(holidayForm);
              setHolidayForm({ name: '', date: new Date().toISOString().split('T')[0], description: '' });
              setMsg('Holiday added to Calendar!');
              loadEntries();
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5"><Plus size={14} /> Add Company Holiday</h3>
            <input required placeholder="Holiday Title * (e.g. Maha Shivratri)" value={holidayForm.name} onChange={(e) => setHolidayForm({ ...holidayForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input required type="date" value={holidayForm.date} onChange={(e) => setHolidayForm({ ...holidayForm, date: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Note / Applicability" value={holidayForm.description} onChange={(e) => setHolidayForm({ ...holidayForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Holiday</button>
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Official Holidays ({holidays.length})</h3>
            {holidays.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs">
                <div><strong className="text-[#09090B]">{h.name}</strong> • <span className="mono-num font-bold">{h.date}</span> {h.description ? `(${h.description})` : ''}</div>
                <button type="button" onClick={async () => { await adminService.deleteHoliday(h.id); setMsg('Holiday deleted'); loadEntries(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
