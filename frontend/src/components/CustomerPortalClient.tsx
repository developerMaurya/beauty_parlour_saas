'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, LogOut, Sparkles, UserCheck } from 'lucide-react';
import { customerService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';

export function CustomerPortalClient() {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [dash, setDash] = useState<any>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.push('/login');
      return;
    }
    customerService
      .getDashboard()
      .then((res) => setDash(res.data))
      .catch(() => undefined);
  }, [ready, user, router]);

  const appointments = dash?.appointments || [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-rose-600 to-pink-600 p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <UserCheck className="h-10 w-10 text-amber-200" />
          <div>
            <h1 className="text-xl font-extrabold">{user?.name || 'VIP Client'}</h1>
            <p className="text-xs text-rose-100">
              Loyalty Points: <strong>{dash?.customer?.loyaltyPoints ?? 0} pts</strong>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/book" className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-rose-700">
            New Booking
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-rose-100 bg-white p-6">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <Calendar className="h-4 w-4 text-rose-600" /> My Appointments &amp; Tokens
        </h2>
        <div className="mt-4 space-y-3 text-xs">
          {appointments.map((a: any) => (
            <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5">
              <div>
                <span className="rounded bg-rose-50 px-2 py-0.5 font-extrabold text-rose-700">
                  {a.tokenDisplay || a.appointmentNumber}
                </span>
                <p className="mt-1 font-bold text-slate-900">{a.date} • {a.scheduledStartTime}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-bold uppercase">{a.status}</span>
            </div>
          ))}
          {appointments.length === 0 && (
            <p className="text-slate-500 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-rose-500" /> No appointments yet. Book your first luxury session!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

