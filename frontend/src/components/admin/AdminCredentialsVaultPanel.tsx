'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CreditCard,
  Globe,
  KeyRound,
  Mail,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { verticalsOpsService } from '@/services/apiServices';

export function AdminCredentialsVaultPanel({ setMsg }: { setMsg: (m: string) => void }) {
  const [form, setForm] = useState<Record<string, any>>({
    appUrl: '',
    frontendUrl: '',
    corsAllowedOrigins: '',
    redisEnabled: false,
    redisHost: '127.0.0.1',
    redisPort: '6379',
    googleClientId: '',
    googleClientSecret: '',
    cloudflareApiUrl: '',
    cloudflareApiToken: '',
    cloudinaryCloudName: '',
    cloudinaryApiKey: '',
    cloudinaryApiSecret: '',
    razorpayKeyId: '',
    razorpayKeySecret: '',
    razorpayWebhookSecret: '',
    razorpayIsLive: false,
    smtpHost: '',
    smtpPort: '587',
    smtpUser: '',
    smtpPass: '',
    smtpFrom: '',
    smsProvider: 'MSG91',
    smsSenderId: 'KASHIS',
    msg91AuthKey: '',
    whatsappApiUrl: '',
    whatsappPhoneId: '',
    whatsappToken: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await verticalsOpsService.getIntegrationCredentials();
      if (res.data) setForm((prev) => ({ ...prev, ...res.data }));
    } catch (e: any) {
      setMsg(e?.message || 'Could not load credentials vault');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await verticalsOpsService.saveIntegrationCredentials(form);
      if (res.data) setForm((prev) => ({ ...prev, ...res.data }));
      setMsg('All Environment & Cloud Integration Credentials saved to PostgreSQL Vault!');
    } catch (err: any) {
      setMsg(err?.message || 'Failed to save credentials');
    } finally {
      setSaving(false);
    }
  }

  const cardCls = 'rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3 shadow-2xs';
  const inputCls = 'w-full rounded-xl border border-[#D4CFC5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#09090B]';
  const labelCls = 'mb-1 block text-[11px] font-bold text-zinc-700';

  if (loading) {
    return (
      <div className={cardCls}>
        <p className="text-xs font-semibold text-zinc-600 m-0">Loading PostgreSQL Credentials Vault...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#09090B]/15 bg-[#09090B] p-5 text-white">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            <ShieldCheck size={14} className="text-emerald-400" /> PostgreSQL-Backed Env &amp; Secrets Vault
          </span>
          <h2 className="mt-1 text-lg font-black m-0">
            All .env Keys, Cloud Storage, OAuth, Payment Gateway &amp; Messaging
          </h2>
          <p className="mt-0.5 text-xs text-zinc-300 m-0">
            Secrets are masked on display (`••••`) — leave untouched to retain existing value, or enter a new key to update DB cleanly.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-black text-[#09090B] border-0 cursor-pointer hover:bg-zinc-100"
        >
          <Save size={14} /> {saving ? 'Persisting to DB...' : 'Save All Env Credentials to DB'}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Card 1: Cloudflare Images & Cloud Storage */}
        <div className={cardCls}>
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#09090B] m-0">
              <Cloud size={16} /> Cloudflare Images &amp; Cloudinary Storage
            </h3>
            {form.hasCloudflareToken && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                <CheckCircle2 size={11} /> Cloudflare Connected
              </span>
            )}
          </div>
          <div>
            <label className={labelCls}>CLOUDFLARE_API_URL</label>
            <input value={form.cloudflareApiUrl || ''} onChange={(e) => setForm({ ...form, cloudflareApiUrl: e.target.value })} placeholder="https://api.cloudflare.com/client/v4/accounts/.../images/v1" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>CLOUDFLARE_API_TOKEN</label>
            <input type="password" value={form.cloudflareApiToken || ''} onChange={(e) => setForm({ ...form, cloudflareApiToken: e.target.value })} placeholder="Enter new Cloudflare token or keep masked" className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>CLOUDINARY_NAME</label>
              <input value={form.cloudinaryCloudName || ''} onChange={(e) => setForm({ ...form, cloudinaryCloudName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>CLOUDINARY_KEY</label>
              <input value={form.cloudinaryApiKey || ''} onChange={(e) => setForm({ ...form, cloudinaryApiKey: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>CLOUDINARY_SECRET</label>
              <input type="password" value={form.cloudinaryApiSecret || ''} onChange={(e) => setForm({ ...form, cloudinaryApiSecret: e.target.value })} className={inputCls} />
            </div>
          </div>
        </div>

        {/* Card 2: Google OAuth & Domain/CORS Env */}
        <div className={cardCls}>
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#09090B] m-0">
              <KeyRound size={16} /> Google OAuth &amp; Runtime URLs
            </h3>
            {form.hasGoogleSecret && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                <CheckCircle2 size={11} /> OAuth Ready
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className={labelCls}>GOOGLE_CLIENT_ID</label>
              <input value={form.googleClientId || ''} onChange={(e) => setForm({ ...form, googleClientId: e.target.value })} placeholder="xxxx.apps.googleusercontent.com" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>GOOGLE_CLIENT_SECRET</label>
              <input type="password" value={form.googleClientSecret || ''} onChange={(e) => setForm({ ...form, googleClientSecret: e.target.value })} placeholder="GOCSPX-..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>APP_URL (Backend)</label>
              <input value={form.appUrl || ''} onChange={(e) => setForm({ ...form, appUrl: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>FRONTEND_URL</label>
              <input value={form.frontendUrl || ''} onChange={(e) => setForm({ ...form, frontendUrl: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>CORS_ALLOWED_ORIGINS</label>
            <input value={form.corsAllowedOrigins || ''} onChange={(e) => setForm({ ...form, corsAllowedOrigins: e.target.value })} className={inputCls} />
          </div>
        </div>

        {/* Card 3: Payment Gateways (Razorpay) */}
        <div className={cardCls}>
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#09090B] m-0">
              <CreditCard size={16} /> Razorpay Payment Gateway Credentials
            </h3>
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#09090B] cursor-pointer">
              <input type="checkbox" checked={Boolean(form.razorpayIsLive)} onChange={(e) => setForm({ ...form, razorpayIsLive: e.target.checked })} className="accent-[#09090B]" />
              Live Mode
            </label>
          </div>
          <div>
            <label className={labelCls}>RAZORPAY_KEY_ID</label>
            <input value={form.razorpayKeyId || ''} onChange={(e) => setForm({ ...form, razorpayKeyId: e.target.value })} placeholder="rzp_live_... or rzp_test_..." className={inputCls} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className={labelCls}>RAZORPAY_KEY_SECRET</label>
              <input type="password" value={form.razorpayKeySecret || ''} onChange={(e) => setForm({ ...form, razorpayKeySecret: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>RAZORPAY_WEBHOOK_SECRET</label>
              <input type="password" value={form.razorpayWebhookSecret || ''} onChange={(e) => setForm({ ...form, razorpayWebhookSecret: e.target.value })} className={inputCls} />
            </div>
          </div>
        </div>

        {/* Card 4: SMTP Email, MSG91 SMS & WhatsApp Cloud API + Redis */}
        <div className={cardCls}>
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#09090B] m-0 border-b border-zinc-100 pb-2.5">
            <Mail size={16} /> SMTP Mail, MSG91 SMS, WhatsApp &amp; Redis
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>SMTP_HOST</label>
              <input value={form.smtpHost || ''} onChange={(e) => setForm({ ...form, smtpHost: e.target.value })} placeholder="smtp.gmail.com" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>SMTP_PORT</label>
              <input value={form.smtpPort || ''} onChange={(e) => setForm({ ...form, smtpPort: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>SMTP_FROM</label>
              <input value={form.smtpFrom || ''} onChange={(e) => setForm({ ...form, smtpFrom: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>SMTP_USER</label>
              <input value={form.smtpUser || ''} onChange={(e) => setForm({ ...form, smtpUser: e.target.value })} className={inputCls} />
            </div>
            <div className="col-span-2">
              <label className={labelCls}>SMTP_PASS</label>
              <input type="password" value={form.smtpPass || ''} onChange={(e) => setForm({ ...form, smtpPass: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            <div>
              <label className={labelCls}>MSG91_AUTH_KEY</label>
              <input type="password" value={form.msg91AuthKey || ''} onChange={(e) => setForm({ ...form, msg91AuthKey: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>WHATSAPP_PHONE_ID</label>
              <input value={form.whatsappPhoneId || ''} onChange={(e) => setForm({ ...form, whatsappPhoneId: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>WHATSAPP_TOKEN</label>
              <input type="password" value={form.whatsappToken || ''} onChange={(e) => setForm({ ...form, whatsappToken: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-[#F8F5F0] p-2.5 text-xs">
            <label className="inline-flex items-center gap-1.5 font-bold cursor-pointer">
              <input type="checkbox" checked={Boolean(form.redisEnabled)} onChange={(e) => setForm({ ...form, redisEnabled: e.target.checked })} className="accent-[#09090B]" />
              REDIS_ENABLED
            </label>
            <input value={form.redisHost || ''} onChange={(e) => setForm({ ...form, redisHost: e.target.value })} placeholder="REDIS_HOST" className="w-28 rounded-lg border border-[#D4CFC5] bg-white px-2 py-1 text-xs" />
            <input value={form.redisPort || ''} onChange={(e) => setForm({ ...form, redisPort: e.target.value })} placeholder="REDIS_PORT" className="w-20 rounded-lg border border-[#D4CFC5] bg-white px-2 py-1 text-xs" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-600">
        <Globe size={13} /> Cloud uploads and payment configs automatically read your saved PostgreSQL Vault values first, falling back to server `.env` only when blank.
      </div>
    </form>
  );
}
