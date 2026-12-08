'use client';

import type { AuthUser } from '@/types';

const AUTH_STORAGE_KEY = 'kashi_saas_auth';

export interface StoredAuthSession {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

export function saveAuthSession(session: StoredAuthSession): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function loadAuthSession(): StoredAuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAuthSession;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function resolvePortalHome(user: AuthUser | null | undefined): string {
  if (!user) return '/login';
  const ut = String(user.userType || '').toUpperCase();
  const role = String(user.role || '').toUpperCase();
  if (ut === 'SUPERADMIN' || role === 'SUPERADMIN') return '/superadmin';
  if (ut === 'ADMIN' || ['TENANT_ADMIN', 'ADMIN', 'OWNER', 'MANAGER'].includes(role)) {
    return '/admin';
  }
  if (ut === 'STUDENT' || role === 'STUDENT') return '/student';
  if (ut === 'CUSTOMER' || role === 'CUSTOMER') return '/customer';
  return '/';
}

