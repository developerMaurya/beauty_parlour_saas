'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleLogin } from '@react-oauth/google';
import {
  Crown,
  Lock,
  Mail,
  Sparkles,
  Code2,
  GraduationCap,
  UserCheck,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { authService } from '@/services/apiServices';
import { useAuth } from '@/components/Providers';
import { resolvePortalHome } from '@/lib/auth';

type PortalMode = 'admin' | 'staff' | 'student' | 'customer' | 'superadmin';

const QUICK_PROFILES: Array<{
  label: string;
  portal: PortalMode;
  email: string;
  badge: string;
  icon: typeof Crown;
  accent: string;
}> = [
  {
    label: 'Owner Admin',
    portal: 'admin',
    email: 'admin@blossomsalon.com',
    badge: 'All 5 Verticals',
    icon: Crown,
    accent: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  {
    label: 'Parlour Staff',
    portal: 'staff',
    email: 'priya@blossomsalon.com',
    badge: 'Golden Beauty',
    icon: Sparkles,
    accent: 'border-pink-200 bg-pink-50 text-pink-700',
  },
  {
    label: 'RB Software Staff',
    portal: 'staff',
    email: 'aman@rbsoftware.in',
    badge: 'Aman Verma • Tech',
    icon: Code2,
    accent: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  {
    label: 'Tech Intern / Student',
    portal: 'student',
    email: 'aarav.intern@rbsoftware.in',
    badge: 'LMS Portal',
    icon: GraduationCap,
    accent: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  {
    label: 'Customer Client',
    portal: 'customer',
    email: 'meera.kapoor@example.com',
    badge: 'VIP Bookings',
    icon: UserCheck,
    accent: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  {
    label: 'Platform SuperAdmin',
    portal: 'superadmin',
    email: 'superadmin@kashiservice.in',
    badge: 'SaaS Control',
    icon: ShieldCheck,
    accent: 'border-slate-300 bg-slate-100 text-slate-800',
  },
];

export function LoginPortalClient() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [portal, setPortal] = useState<PortalMode>('admin');
  const [identifier, setIdentifier] = useState('admin@blossomsalon.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = identifier.includes('@')
        ? { email: identifier, password }
        : { username: identifier, phone: identifier, password };
      const res = await authService.login(portal, payload);
      if (!res?.data?.accessToken) {
        throw new Error(res?.message || 'Invalid credentials');
      }
      setSession({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        user: res.data.user,
      });
      router.push(resolvePortalHome(res.data.user));
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Check email/password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[82vh] bg-gradient-to-br from-rose-50/70 via-white to-sky-50/60 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-12">
        {/* Left: Role / Portal Picker */}
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Multi-Portal RBAC Auth
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            Unified Workspace Sign-In
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Select your role workspace to auto-configure login endpoint &amp; theme.
          </p>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {QUICK_PROFILES.map((item) => {
              const Icon = item.icon;
              const selected = portal === item.portal && identifier === item.email;
              return (
                <button
                  key={item.email}
                  type="button"
                  onClick={() => {
                    setPortal(item.portal);
                    setIdentifier(item.email);
                    setError('');
                  }}
                  className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                    selected
                      ? 'border-rose-500 bg-white ring-2 ring-rose-500/20 shadow-sm'
                      : 'border-slate-200 bg-white/80 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${item.accent}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{item.label}</p>
                      <p className="text-[11px] text-slate-500">{item.email}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Login Form */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
                  {portal} Portal
                </p>
                <h2 className="text-xl font-extrabold text-slate-900">Sign In with JWT Session</h2>
              </div>
              <select
                value={portal}
                onChange={(e) => setPortal(e.target.value as PortalMode)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <option value="admin">Admin</option>
                <option value="staff">Staff (Parlour &amp; Software)</option>
                <option value="student">Student / Intern</option>
                <option value="customer">Customer</option>
                <option value="superadmin">SuperAdmin</option>
              </select>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Email, Username or Phone
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="email@domain.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none focus:border-rose-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none focus:border-rose-500 focus:bg-white"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 py-3 text-sm font-bold text-white shadow-md shadow-rose-200 transition hover:brightness-110 disabled:opacity-60"
              >
                {loading ? 'Verifying Session...' : 'Sign In to Workspace'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {portal !== 'superadmin' && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="mb-3 text-center text-xs font-semibold text-slate-500">
                  Or continue securely with Google OAuth
                </p>
                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={async (cred) => {
                      if (!cred.credential) return;
                      try {
                        const res = await authService.googleLogin(portal, cred.credential);
                        setSession({
                          accessToken: res.data.accessToken,
                          refreshToken: res.data.refreshToken,
                          user: res.data.user,
                        });
                        router.push(resolvePortalHome(res.data.user));
                      } catch (err: any) {
                        setError(err?.message || 'Google Sign-In failed');
                      }
                    }}
                    onError={() => setError('Google Sign-In popup failed or cancelled')}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

