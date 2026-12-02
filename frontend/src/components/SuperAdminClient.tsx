'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Building2, LogOut } from 'lucide-react';
import { superAdminService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';

export function SuperAdminClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [dash, setDash] = useState<any>(null);
  const [tenants, setTenants] = useState<any[]>([]);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push('/superadmin/login');
      return;
    }
    Promise.all([superAdminService.getDashboard(), superAdminService.getTenants()])
      .then(([d, t]) => {
        setDash(d.data);
        setTenants(Array.isArray(t.data) ? t.data : []);
      })
      .catch(() => undefined);
  }, [ready, user, router]);

  return (
    <div className="kashi-container py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-950 p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-10 w-10 text-emerald-400" />
          <div>
            <h1 className="text-xl font-extrabold">Master SaaS Control Plane</h1>
            <p className="text-xs text-slate-400">Multi-Tenant Supabase Organizations &amp; Subscription Plans</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push('/superadmin/login');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Registered Tenants</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{dash?.tenantsCount ?? tenants.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Platform Plans</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-600">{dash?.plansCount ?? 2}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Database Engine</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600">Supabase PG 17</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <Building2 className="h-4 w-4 text-rose-600" /> Active White-Label Organizations
        </h2>
        <div className="mt-4 space-y-3 text-xs">
          {tenants.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-4">
              <div>
                <p className="text-sm font-bold text-slate-900">{t.name}</p>
                <p className="text-slate-500">Slug: <strong>{t.slug}</strong> • Owner: {t.ownerName}</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold uppercase text-emerald-800">{t.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

