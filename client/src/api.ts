// Tiny fetch wrapper. In dev, paths are relative and the Vite proxy forwards
// /api -> localhost:backend. In prod (Layout B) the tunnel routes /api to the
// backend on the same hostname, so same-origin is correct everywhere.
import { auth } from './firebase';
import { perf } from '@widget_manager/utils/perf';

const API_BASE =
  ((import.meta as any).env?.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') || '';

// Every request carries the signed-in user's Firebase ID token; the server verifies it.
export async function idToken(): Promise<string | null> {
  await auth.authStateReady().catch(() => {});
  try {
    return (await auth.currentUser?.getIdToken()) || null;
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  status: number;
  body: any;
  constructor(status: number, body: any) {
    const page = typeof body === 'string' && /^\s*</.test(body);
    const down =
      status === 502 ||
      status === 503 ||
      status === 504 ||
      status === 520 ||
      status === 522 ||
      status === 524;
    super(
      status === 0
        ? body
        : page
          ? down
            ? '__PROJECT_NAME__ is not answering right now (it may be restarting). Try again in a moment.'
            : `The server answered ${status} with a web page instead of data.`
          : `${status}: ${typeof body === 'string' ? body.slice(0, 300) : body?.error || 'request failed'}`,
    );
    this.status = status;
    this.body = body;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) || {}),
  };
  const asked = performance.now();
  const token = await idToken();
  perf.recordSpan('sign-in token, before a request', performance.now() - asked);
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(API_BASE + path, {
    ...init,
    headers,
    signal: AbortSignal.timeout(WAIT_MS),
  }).catch((e) => {
    throw new ApiError(
      0,
      e?.name === 'TimeoutError'
        ? '__PROJECT_NAME__ did not answer in time.'
        : '__PROJECT_NAME__ could not be reached.',
    );
  });
  if (!res.ok) {
    let body: any = await res.text().catch(() => '');
    try {
      body = JSON.parse(body);
    } catch {
      /* keep text */
    }
    throw new ApiError(res.status, body);
  }
  if (res.status === 204) return undefined as T;
  const read = performance.now();
  const body = await res.json();
  perf.recordSpan('reading an answer (JSON)', performance.now() - read);
  return body;
}

/** How long a request waits for an answer. */
const WAIT_MS = 20000;

/** A read that could not reach the server is asked again, a few times, a moment apart. */
async function read<T>(path: string, tries = 3): Promise<T> {
  try {
    return await request<T>(path);
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 0 || tries <= 1) throw e;
    await new Promise((r) => setTimeout(r, 1500));
    return read<T>(path, tries - 1);
  }
}

/** A read that answers only when it changed since `etag`: `same` when it did not. */
async function readIfChanged<T>(
  path: string,
  etag: string | null,
): Promise<{ same: true } | { same: false; data: T; etag: string | null }> {
  const headers: Record<string, string> = {};
  const token = await idToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (etag) headers['If-None-Match'] = etag;
  const res = await fetch(API_BASE + path, {
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(WAIT_MS),
  }).catch(() => {
    throw new ApiError(0, '__PROJECT_NAME__ could not be reached.');
  });
  if (res.status === 304) return { same: true };
  if (!res.ok) throw new ApiError(res.status, await res.text().catch(() => ''));
  const read = performance.now();
  const data = (await res.json()) as T;
  perf.recordSpan('reading an answer (JSON)', performance.now() - read);
  return { same: false, data, etag: res.headers.get('etag') };
}

export const api = {
  get: <T>(path: string) => read<T>(path),
  getIfChanged: readIfChanged,
  post: <T>(path: string, body: any) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: any) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: any) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export function wsUrl(token: string): string {
  const base = API_BASE || window.location.origin;
  return base.replace(/^http/, 'ws') + '/api/ws?token=' + encodeURIComponent(token);
}
