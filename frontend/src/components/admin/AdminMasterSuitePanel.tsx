'use client';

import React, { useEffect, useState } from 'react';
import {
  Users,
  Plus,
  Trash2,
  KeyRound,
  Palette,
  MessageSquare,
  Zap,
  Save,
  Upload,
  CheckCircle2,
  Edit3,
  Shield,
} from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';

interface UsersPanelProps {
  users: any[];
  businessVerticals?: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminMasterUsersPanel({ users, businessVerticals = [], onRefresh, setMsg }: UsersPanelProps) {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<any | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: 'Password@123',
    role: 'STAFF',
    targetBusiness: 'PARLOUR',
    designation: 'Executive',
  });

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    await adminService.createUser({
      ...form,
      businessVertical: form.targetBusiness,
    });
    setForm({
      name: '',
      email: '',
      phone: '',
      password: 'Password@123',
      role: 'STAFF',
      targetBusiness: 'PARLOUR',
      designation: 'Executive',
    });
    setAddModalOpen(false);
    setMsg('User & login credentials created!');
    onRefresh();
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editUser) return;
    await adminService.updateUser(editUser.id, {
      name: editUser.name,
      phone: editUser.phone,
      role: editUser.role,
      targetBusiness: editUser.targetBusiness,
      status: editUser.status,
      ...(editUser.newPassword ? { password: editUser.newPassword } : {}),
    });
    setEditUser(null);
    setMsg('User details & access updated!');
    onRefresh();
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Portal Users', value: users.length },
          { label: 'Admins / Managers', value: users.filter((u) => ['ADMIN', 'TENANT_ADMIN', 'OWNER', 'MANAGER'].includes(String(u.role).toUpperCase())).length },
          { label: 'Staff Members', value: users.filter((u) => String(u.role).toUpperCase() === 'STAFF').length },
          { label: 'Students / Trainees', value: users.filter((u) => String(u.role).toUpperCase() === 'STUDENT').length },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-[#E6E0D5] bg-white p-4">
            <span className="text-[11px] font-bold uppercase text-zinc-500">{kpi.label}</span>
            <p className="mono-num mt-1 text-2xl font-extrabold text-[#09090B] m-0">{kpi.value}</p>
          </div>
        ))}
      </div>

      <ModernDataList
        title="Master User Directory & Access Credentials"
        subtitle="Unified access ledger across Admins, Staff, Students & Business Portals"
        rows={users}
        getRowId={(u) => u.id}
        searchKeys={(u) => `${u.name || ''} ${u.email || ''} ${u.phone || ''} ${u.role || ''} ${u.targetBusiness || ''}`}
        filterOptions={[
          { value: 'ADMIN', label: 'Admins' },
          { value: 'STAFF', label: 'Staff' },
          { value: 'STUDENT', label: 'Students' },
          { value: 'CUSTOMER', label: 'Customers' },
        ]}
        getFilterValue={(u) => String(u.role || 'STAFF').toUpperCase()}
        headerRight={
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
          >
            <Plus size={14} /> Add Portal User
          </button>
        }
        columns={[
          {
            key: 'user',
            label: 'Name & Contact',
            sortValue: (u) => u.name || '',
            render: (u) => (
              <div>
                <p className="font-bold text-[#09090B] m-0">{u.name}</p>
                <p className="text-[11px] text-zinc-500 m-0">{u.email} • {u.phone || 'No phone'}</p>
              </div>
            ),
          },
          {
            key: 'role',
            label: 'Role & Vertical',
            render: (u) => (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-[#09090B] px-2 py-0.5 text-[10px] font-extrabold text-white">
                  {u.role}
                </span>
                <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-bold text-[#09090B]">
                  {u.targetBusiness || 'ALL'}
                </span>
              </div>
            ),
          },
          {
            key: 'status',
            label: 'Status',
            render: (u) => (
              <select
                aria-label={`Change status for ${u.name || u.email}`}
                value={u.status || 'active'}
                onChange={async (e) => {
                  const status = e.target.value;
                  try {
                    await adminService.updateUser(u.id, { status });
                    setMsg(`${u.name || u.email} marked ${status}.`);
                    onRefresh();
                  } catch (error) {
                    setMsg(error instanceof Error ? error.message : 'Could not update user status.');
                  }
                }}
                className={`rounded-full border-0 px-2.5 py-1 text-[10px] font-bold uppercase ${
                  u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700'
                }`}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            ),
          },
          {
            key: 'actions',
            label: 'Manage',
            align: 'right',
            render: (u) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditUser({ ...u })}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                >
                  <Edit3 size={12} /> Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.deleteUser(u.id);
                    setMsg(`Removed user ${u.name}`);
                    onRefresh();
                  }}
                  className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"
                  title="Remove User"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ),
          },
        ]}
      />

      <ModernModal open={addModalOpen} onClose={() => setAddModalOpen(false)} title="Create Portal User" subtitle="Assign login role & vertical access">
        <form onSubmit={handleCreateUser} className="space-y-3">
          <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
          <div className="grid grid-cols-2 gap-2.5">
            <input required type="email" placeholder="Login Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
            <input required placeholder="Mobile Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
              <option value="ADMIN">ADMIN (Full Access)</option>
              <option value="STAFF">STAFF (Operations)</option>
              <option value="MANAGER">MANAGER</option>
              <option value="STUDENT">STUDENT</option>
            </select>
            <select value={form.targetBusiness} onChange={(e) => setForm({ ...form, targetBusiness: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
              <option value="ALL">ALL Verticals</option>
              {(businessVerticals.length ? businessVerticals : [
                { code: 'BEAUTY', name: 'Golden Beauty Parlour' },
                { code: 'EVENT', name: 'Jay Gurudev Events' },
                { code: 'PLOTTING', name: 'Plotting & Lands' },
                { code: 'RENT', name: 'Office Rent & Bijli' },
                { code: 'SOFTWARE', name: 'RB Software' },
              ]).map((vertical) => {
                const code = String(vertical.code).toUpperCase();
                const value = code === 'BEAUTY' ? 'PARLOUR' : code === 'EVENT' ? 'EVENTS' : code;
                return <option key={code} value={value}>{vertical.name}</option>;
              })}
            </select>
          </div>
          <input required placeholder="Initial Password *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
            Create User Account
          </button>
        </form>
      </ModernModal>

      <ModernModal open={Boolean(editUser)} onClose={() => setEditUser(null)} title="Update User Permissions & Status">
        {editUser && (
          <form onSubmit={handleSaveEdit} className="space-y-3">
            <input required placeholder="Name" value={editUser.name} onChange={(e) => setEditUser({ ...editUser, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
            <input placeholder="Phone" value={editUser.phone || ''} onChange={(e) => setEditUser({ ...editUser, phone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs" />
            <div className="grid grid-cols-3 gap-2">
              <select value={editUser.role} onChange={(e) => setEditUser({ ...editUser, role: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs">
                <option value="ADMIN">ADMIN</option>
                <option value="MANAGER">MANAGER</option>
                <option value="STAFF">STAFF</option>
                <option value="STUDENT">STUDENT</option>
                <option value="CUSTOMER">CUSTOMER</option>
              </select>
              <select value={editUser.targetBusiness || 'ALL'} onChange={(e) => setEditUser({ ...editUser, targetBusiness: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs">
                <option value="ALL">ALL</option>
                <option value="PARLOUR">PARLOUR</option>
                <option value="EVENTS">EVENTS</option>
                <option value="PLOTTING">PLOTTING</option>
                <option value="RENT">RENT</option>
                <option value="SOFTWARE">SOFTWARE</option>
              </select>
              <select value={editUser.status || 'active'} onChange={(e) => setEditUser({ ...editUser, status: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs">
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </div>
            <input
              type="password"
              placeholder="New Password (Optional - leave blank to keep unchanged)"
              value={editUser.newPassword || ''}
              onChange={(e) => setEditUser({ ...editUser, newPassword: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs"
            />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Save User Changes
            </button>
          </form>
        )}
      </ModernModal>
    </div>
  );
}

interface SettingsPanelProps {
  initialSettings: any;
  onRefresh: () => void;
  setMsg: (m: string) => void;
}

export function AdminMasterSettingsPanel({ initialSettings, onRefresh, setMsg }: SettingsPanelProps) {
  const [form, setForm] = useState<any>({
    brandName: 'Kashi Service',
    tagline: 'Four Dedicated Portals — Public, Customer, Student & Admin',
    logoUrl: '/kashi-logo.png',
    primaryColor: '#09090B',
    accentColor: '#F4B400',
    backgroundColor: '#F8F5F0',
    contactPhone: '+91 76519 72973',
    whatsappPhone: '+91 76519 72973',
    contactEmail: 'info@kashiservice.in',
    openingTime: '09:00',
    closingTime: '20:30',
    taxRate: 18,
    smsProvider: 'MSG91',
    smsApiKey: '',
    smsSenderId: 'KASHIS',
    whatsappApiUrl: '',
    whatsappToken: '',
    autoSmsEnabled: true,
    autoWhatsappEnabled: true,
    autoEnquiryEnabled: true,
    autoAssignCoordinator: 'Admin Desk',
    autoReplyTemplate: 'Namaste! Thank you for contacting Kashi Service. Our coordinator will reach out within 15 minutes.',
    instantLeadAlertEmail: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    if (initialSettings) {
      setForm((prev: any) => ({ ...prev, ...initialSettings }));
    }
  }, [initialSettings]);

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await adminService.uploadMediaFile(file, 'brand-logos');
      if (res?.url) {
        setForm((prev: any) => ({ ...prev, logoUrl: res.url }));
        setMsg('Brand logo uploaded! Click Save Master Settings to apply.');
      }
    } catch (err: any) {
      setMsg(err?.message || 'Logo upload error');
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.updateMasterSettings(form);
      setMsg('Master Settings (SMS, Credentials, Theme Color, Logo & Auto-Enquiry) saved to PostgreSQL!');
      onRefresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E0D5] bg-white p-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
            <Shield size={13} /> Master Global Configuration
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-[#09090B] m-0">
            SMS Credentials, Brand Logo, Theme Colors &amp; Auto-Enquiry
          </h2>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#09090B] px-5 py-2.5 text-xs font-bold text-white border-0 cursor-pointer hover:bg-zinc-800"
        >
          <Save size={14} /> {saving ? 'Saving...' : 'Save Master Settings'}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Card 1: Branding, Logo & Theme Colors */}
        <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3.5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#09090B] m-0 border-b border-zinc-100 pb-2.5">
            <Palette size={16} /> Brand Identity, Logo &amp; Theme Colors
          </h3>

          <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3">
            <img
              src={form.logoUrl || '/kashi-logo.png'}
              alt="Brand Logo Preview"
              className="h-12 w-auto max-w-[110px] rounded-lg border border-zinc-200 bg-white p-1 object-contain"
            />
            <div className="flex-1 min-w-0">
              <label className="mb-1 block text-[11px] font-bold text-[#09090B]">Upload New Logo or Paste URL</label>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                  <Upload size={12} /> {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <input
                  value={form.logoUrl}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  placeholder="/kashi-logo.png"
                  className="flex-1 min-w-0 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">Brand Name</label>
              <input value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">Tagline</label>
              <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">Primary Color</label>
              <div className="flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-50 px-2 py-1.5">
                <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="h-6 w-7 border-0 bg-transparent cursor-pointer" />
                <span className="mono-num text-[11px] font-bold">{form.primaryColor}</span>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">Accent Color</label>
              <div className="flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-50 px-2 py-1.5">
                <input type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="h-6 w-7 border-0 bg-transparent cursor-pointer" />
                <span className="mono-num text-[11px] font-bold">{form.accentColor}</span>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">Canvas Tint</label>
              <div className="flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-50 px-2 py-1.5">
                <input type="color" value={form.backgroundColor} onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })} className="h-6 w-7 border-0 bg-transparent cursor-pointer" />
                <span className="mono-num text-[11px] font-bold">{form.backgroundColor}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">Support Phone</label>
              <input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">WhatsApp No.</label>
              <input value={form.whatsappPhone} onChange={(e) => setForm({ ...form, whatsappPhone: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">Official Email</label>
              <input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
            </div>
          </div>
        </div>

        {/* Card 2: SMS & WhatsApp Gateway Credentials */}
        <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3.5">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#09090B] m-0 border-b border-zinc-100 pb-2.5">
            <KeyRound size={16} /> SMS &amp; WhatsApp API Credentials
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">SMS Provider</label>
              <select value={form.smsProvider} onChange={(e) => setForm({ ...form, smsProvider: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
                <option value="MSG91">MSG91 DLT India</option>
                <option value="FAST2SMS">Fast2SMS Quick</option>
                <option value="TWILIO">Twilio Programmable SMS</option>
                <option value="CUSTOM">Custom HTTP Webhook</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">DLT Sender ID</label>
              <input value={form.smsSenderId} onChange={(e) => setForm({ ...form, smsSenderId: e.target.value })} placeholder="KASHIS" className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs uppercase" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-zinc-700">SMS Gateway Auth Key / Secret</label>
            <input type="password" value={form.smsApiKey} onChange={(e) => setForm({ ...form, smsApiKey: e.target.value })} placeholder="Paste MSG91 / Fast2SMS Auth Key" className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">WhatsApp Cloud Webhook URL</label>
              <input value={form.whatsappApiUrl} onChange={(e) => setForm({ ...form, whatsappApiUrl: e.target.value })} placeholder="https://graph.facebook.com/v19.0/..." className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-700">WhatsApp Bearer Token</label>
              <input type="password" value={form.whatsappToken} onChange={(e) => setForm({ ...form, whatsappToken: e.target.value })} placeholder="EAAG..." className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 text-xs font-bold text-[#09090B]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(form.autoSmsEnabled)} onChange={(e) => setForm({ ...form, autoSmsEnabled: e.target.checked })} className="accent-[#09090B]" />
              Auto-Send Booking Token SMS
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(form.autoWhatsappEnabled)} onChange={(e) => setForm({ ...form, autoWhatsappEnabled: e.target.checked })} className="accent-[#09090B]" />
              Auto-Send WhatsApp Confirmation
            </label>
          </div>
        </div>
      </div>

      {/* Card 3: Auto-Enquiry & Business Operations */}
      <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3.5">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#09090B] m-0 border-b border-zinc-100 pb-2.5">
          <Zap size={16} /> Auto-Enquiry Capture, Lead Routing &amp; Billing Controls
        </h3>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#09090B] m-0">Auto-Enquiry Desk</p>
              <p className="text-[10.5px] text-zinc-500 m-0">Capture &amp; auto-acknowledge</p>
            </div>
            <input type="checkbox" checked={Boolean(form.autoEnquiryEnabled)} onChange={(e) => setForm({ ...form, autoEnquiryEnabled: e.target.checked })} className="h-4 w-4 accent-[#09090B] cursor-pointer" />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-zinc-700">Auto-Assign Coordinator</label>
            <input value={form.autoAssignCoordinator} onChange={(e) => setForm({ ...form, autoAssignCoordinator: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-zinc-700">Instant Alert Email</label>
            <input value={form.instantLeadAlertEmail} onChange={(e) => setForm({ ...form, instantLeadAlertEmail: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-zinc-700">Default GST / Tax %</label>
            <input type="number" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-zinc-700">
            <MessageSquare size={12} /> Auto-Enquiry Response Message Template
          </label>
          <textarea
            rows={2}
            value={form.autoReplyTemplate}
            onChange={(e) => setForm({ ...form, autoReplyTemplate: e.target.value })}
            className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
          />
        </div>

        <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-500">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 size={13} className="text-emerald-700" /> Synced with Kashi Service PostgreSQL Master Config
          </span>
          <span>Hours: {form.openingTime} – {form.closingTime}</span>
        </div>
      </div>
    </form>
  );
}
