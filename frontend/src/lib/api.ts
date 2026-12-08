import type { ApiResponse } from '@/types';

const CONFIGURED_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export function resolveApiBaseUrl(): string {
  // Always use same-origin Next.js rewrite proxy in the browser to avoid CORS and IPv6 localhost issues
  if (typeof window !== 'undefined') {
    return '/api/v1';
  }
  return CONFIGURED_API_BASE.replace('://localhost', '://127.0.0.1');
}

export const API_BASE_URL = CONFIGURED_API_BASE;

export const DEFAULT_TENANT_SLUG =
  process.env.NEXT_PUBLIC_TENANT_SLUG || 'blossom-salon';

const AUTH_STORAGE_KEY = 'kashi_saas_auth';

// Fast client-side GET cache (12s TTL) + inflight deduplication
const clientCache = new Map<string, { ts: number; data: ApiResponse<any> }>();
const inflightRequests = new Map<string, Promise<ApiResponse<any>>>();
const CACHE_TTL_MS = 12_000;

export function invalidateApiCache(prefix?: string) {
  if (!prefix) {
    clientCache.clear();
    return;
  }
  for (const key of clientCache.keys()) {
    if (key.includes(prefix)) clientCache.delete(key);
  }
}

function loadRawSession(): { accessToken?: string; refreshToken?: string; user?: any } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  return loadRawSession()?.accessToken || null;
}

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  if (refreshPromise) return refreshPromise;

  const session = loadRawSession();
  const refreshToken = session?.refreshToken;
  if (!refreshToken) return null;

  refreshPromise = (async () => {
    try {
      const base = resolveApiBaseUrl();
      const res = await fetch(`${base}/admin/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-slug': DEFAULT_TENANT_SLUG,
        },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) throw new Error('Refresh expired');
      const json = await res.json();
      const nextAccess = json?.data?.accessToken;
      const nextRefresh = json?.data?.refreshToken || refreshToken;
      if (!nextAccess) throw new Error('Missing refreshed token');

      const updated = {
        ...session,
        accessToken: nextAccess,
        refreshToken: nextRefresh,
      };
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      return nextAccess;
    } catch {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.dispatchEvent(new Event('kashi-auth-expired'));
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export function getTenantHeaders(extra?: HeadersInit, overrideToken?: string): HeadersInit {
  const token = overrideToken ?? getStoredToken();
  return {
    'Content-Type': 'application/json',
    'x-tenant-slug': DEFAULT_TENANT_SLUG,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra || {}),
  };
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit & { revalidate?: number; bypassCache?: boolean } = {},
): Promise<ApiResponse<T>> {
  const { revalidate, bypassCache, ...fetchOptions } = options;
  const method = (fetchOptions.method || 'GET').toUpperCase();
  const baseUrl = resolveApiBaseUrl();
  const url = path.startsWith('http')
    ? path
    : `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;

  if (method !== 'GET') {
    clientCache.clear();
  }

  const cacheKey = `${getStoredToken() ? 'auth' : 'pub'}:${url}`;
  if (method === 'GET' && !bypassCache && typeof window !== 'undefined') {
    const hit = clientCache.get(cacheKey);
    if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
      return hit.data as ApiResponse<T>;
    }
    const pending = inflightRequests.get(cacheKey);
    if (pending) return pending as Promise<ApiResponse<T>>;
  }

  const doFetch = async (overrideToken?: string) =>
    fetch(url, {
      ...fetchOptions,
      headers: {
        ...getTenantHeaders(undefined, overrideToken),
        ...(fetchOptions.headers || {}),
      },
      ...(revalidate !== undefined ? { next: { revalidate } } : { cache: 'no-store' }),
    });

  const execFetch = (async () => {
    let res: Response;
    try {
      res = await doFetch();
    } catch {
      // Retry once briefly on transient connection reset during dev reload
      await new Promise((r) => setTimeout(r, 250));
      try {
        res = await doFetch();
      } catch {
        throw new Error(
          'Unable to connect to the backend API server (port 5000). Please ensure the backend server is running.',
        );
      }
    }

    // Auto-refresh expired JWT on 401 for non-auth endpoints
    if (
      res.status === 401 &&
      typeof window !== 'undefined' &&
      !path.includes('/auth/login') &&
      !path.includes('/auth/refresh') &&
      getStoredToken()
    ) {
      const refreshedToken = await tryRefreshAccessToken();
      if (refreshedToken) {
        res = await doFetch(refreshedToken);
      }
    }

    const json = await res.json().catch(() => ({
      success: false,
      message: `HTTP ${res.status}`,
      data: null,
    }));

    if (!res.ok) {
      throw new Error(json?.message || `API Error ${res.status}`);
    }

    if (method === 'GET' && typeof window !== 'undefined') {
      clientCache.set(cacheKey, { ts: Date.now(), data: json });
    }
    return json as ApiResponse<T>;
  })();

  if (method === 'GET' && typeof window !== 'undefined') {
    inflightRequests.set(cacheKey, execFetch);
    try {
      return await execFetch;
    } finally {
      inflightRequests.delete(cacheKey);
    }
  }

  return execFetch;
}

/**
 * Fast SSR fetcher with 3s abort timeout + 30s Next.js ISR cache.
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
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    return (json?.data ?? json ?? fallback) as T;
  } catch {
    return fallback;
  }
}
