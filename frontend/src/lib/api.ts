import type { ApiResponse } from '@/types';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export const DEFAULT_TENANT_SLUG =
  process.env.NEXT_PUBLIC_TENANT_SLUG || 'blossom-salon';

const AUTH_STORAGE_KEY = 'kashi_saas_auth';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.accessToken || null;
  } catch {
    return null;
  }
}

export function getTenantHeaders(extra?: HeadersInit): HeadersInit {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    'x-tenant-slug': DEFAULT_TENANT_SLUG,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra || {}),
  };
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit & { revalidate?: number } = {},
): Promise<ApiResponse<T>> {
  const { revalidate, ...fetchOptions } = options;
  const url = path.startsWith('http')
    ? path
    : `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;

  const res = await fetch(url, {
    ...fetchOptions,
    headers: {
      ...getTenantHeaders(),
      ...(fetchOptions.headers || {}),
    },
    ...(revalidate !== undefined ? { next: { revalidate } } : { cache: 'no-store' }),
  });

  const json = await res.json().catch(() => ({
    success: false,
    message: `HTTP ${res.status}`,
    data: null,
  }));

  if (!res.ok) {
    throw new Error(json?.message || `API Error ${res.status}`);
  }
  return json as ApiResponse<T>;
}

/**
 * Safe Server-Component fetcher that never crashes SSR build/page render if API is cold.
 */
export async function ssrFetch<T = any>(path: string, fallback: T): Promise<T> {
  try {
    const backendOrigin =
      process.env.INTERNAL_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://127.0.0.1:5000/api/v1';
    const url = `${backendOrigin}${path.startsWith('/') ? '' : '/'}${path}`;
    const res = await fetch(url, {
      headers: { 'x-tenant-slug': DEFAULT_TENANT_SLUG },
      next: { revalidate: 30 },
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    return (json?.data ?? json ?? fallback) as T;
  } catch {
    return fallback;
  }
}

