import { useAuthStore } from '@/stores/auth-store';

/** Client-side API base (browser). */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

/** Server-side API base (SSR/ISR — may be an internal Docker hostname). */
export const SERVER_API_BASE = `${process.env.API_URL ?? 'http://localhost:4000'}/api`;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

interface ApiOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

/** Browser fetch wrapper: JSON, cookies, bearer token, one silent refresh on 401. */
export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const result = await request(path, options);
  if (result.status === 401 && !path.startsWith('/auth/')) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      const retried = await request(path, options);
      return parse<T>(retried);
    }
  }
  return parse<T>(result);
}

async function request(path: string, options: ApiOptions): Promise<Response> {
  const token = useAuthStore.getState().accessToken;
  return fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
}

async function parse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data?.message ?? 'Request failed', data?.errors);
  }
  return data as T;
}

async function tryRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return false;
    const data = await res.json();
    useAuthStore.getState().setAuth(data.user, data.accessToken);
    return true;
  } catch {
    return false;
  }
}

/** Server-side fetch that never throws — pages render fallbacks when the API is down. */
export async function serverApi<T>(path: string, revalidate?: number): Promise<T | null> {
  try {
    const res = await fetch(`${SERVER_API_BASE}${path}`, {
      ...(revalidate === undefined ? { cache: 'no-store' } : { next: { revalidate } }),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
