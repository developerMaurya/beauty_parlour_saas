'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Building2, LogOut, LayoutDashboard } from 'lucide-react';
import { superAdminService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { MobileBottomNav } from '@/components/shell/MobileBottomNav';

export function SuperAdminClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [section, setSection] = useState<'control' | 'tenants'>('control');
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

  const handleLogout = () => {
    logout();
    router.push('/superadmin/login');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC' }} className="pb-24 lg:pb-12">
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
        <div className="kashi-container flex h-14 sm:h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/kashi-logo.png" alt="Kashi" className="h-8 w-auto object-contain" />
            <div className="leading-tight">
              <p className="text-xs font-extrabold text-[#09090B]">Master Control Plane</p>
              <p className="text-[11px] font-medium text-[#6B7280]">Multi-Tenant SaaS Governance</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#09090B] transition hover:bg-[#F4F4F5]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="kashi-container pt-5 sm:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E5E7EB] bg-gradient-to-br from-[#09090B] via-[#09090B] to-[#09090B] p-5 sm:p-6 text-white shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-[#18181B]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold">Master SaaS Control Plane</h1>
              <p className="text-xs text-white/75">Multi-Tenant PostgreSQL Organizations &amp; Subscription Plans</p>
            </div>
          </div>
          <span className="rounded-full bg-[#FAFAFA] px-3 py-1 text-[11px] font-bold text-[#9c6306]">
            {tenants.length} Active Tenants
          </span>
        </div>

        <div className={`mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 ${section === 'tenants' ? 'hidden lg:grid' : ''}`}>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-sm">
            <p className="text-xs text-[#6B7280]">Registered Tenants</p>
            <p className="mt-1 text-2xl font-extrabold text-[#1F2937]">{dash?.tenantsCount ?? tenants.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-sm">
            <p className="text-xs text-[#6B7280]">Platform Plans</p>
            <p className="mt-1 text-2xl font-extrabold text-[#09090B]">{dash?.plansCount ?? 2}</p>
          </div>
          <div className="col-span-2 md:col-span-1 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-sm">
            <p className="text-xs text-[#6B7280]">Database Engine</p>
            <p className="mt-1 text-xl font-extrabold text-emerald-700">PostgreSQL SaaS</p>
          </div>
        </div>

        <div className={`mt-6 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-sm ${section === 'control' ? 'block' : 'block'}`}>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1F2937]">
            <Building2 className="h-4 w-4 text-[#18181B]" /> Active White-Label Organizations
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            {tenants.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
                <div>
                  <p className="text-sm font-bold text-[#1F2937]">{t.name}</p>
                  <p className="text-[#6B7280]">Slug: <strong>{t.slug}</strong> • Owner: {t.ownerName}</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold uppercase text-emerald-800">{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <MobileBottomNav
        items={[
          { id: 'control', label: 'Control', icon: LayoutDashboard, active: section === 'control', onClick: () => setSection('control') },
          { id: 'tenants', label: 'Tenants', icon: Building2, active: section === 'tenants', onClick: () => setSection('tenants'), badge: tenants.length || undefined },
          { id: 'exit', label: 'Sign Out', icon: LogOut, onClick: handleLogout },
        ]}
      />
    </div>
  );
}

