export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export interface Meta { page: number; limit: number; total: number; totalPages: number }
export interface ApiEnvelope<T> { success: boolean; message: string; data: T; meta?: Meta }
export interface ApiFailure { success: false; message: string; errorCode: string; errors: { path: string; message: string }[] }

export class ApiError extends Error {
  constructor(public status: number, message: string, public code = "ERROR", public fields: { path: string; message: string }[] = []) {
    super(message);
  }
}

const TOKEN_KEY = "tp_access";
let accessToken: string | null = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
let refreshing: Promise<string | null> | null = null;
const listeners = new Set<() => void>();

export const tokenStore = {
  get: () => accessToken,
  set(token: string | null) {
    accessToken = token;
    if (typeof window !== "undefined") {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    }
    listeners.forEach((l) => l());
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

const refresh = async () => {
  refreshing ??= fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include" })
    .then(async (r) => (r.ok ? ((await r.json()) as ApiEnvelope<{ accessToken: string }>).data.accessToken : null))
    .catch(() => null)
    .finally(() => setTimeout(() => (refreshing = null), 0));
  const token = await refreshing;
  tokenStore.set(token);
  return token;
};

type Query = Record<string, string | number | boolean | undefined | null>;

export const qs = (query?: Query) => {
  if (!query) return "";
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

export async function request<T>(path: string, init: { method?: string; body?: unknown; query?: Query; form?: FormData; retry?: boolean; headers?: Record<string, string> } = {}): Promise<ApiEnvelope<T>> {
  const headers: Record<string, string> = { ...init.headers };
  if (accessToken) headers.authorization = `Bearer ${accessToken}`;
  if (init.body !== undefined) headers["content-type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}${qs(init.query)}`, {
      method: init.method ?? "GET",
      headers,
      credentials: "include",
      body: init.form ?? (init.body !== undefined ? JSON.stringify(init.body) : undefined),
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check your connection and try again", "NETWORK");
  }
  if (res.status === 401 && init.retry !== false && !path.startsWith("/auth/")) {
    const token = await refresh();
    if (token) return request<T>(path, { ...init, retry: false });
  }
  const json = (await res.json().catch(() => ({}))) as ApiEnvelope<T> & Partial<ApiFailure>;
  if (!res.ok) throw new ApiError(res.status, json.message ?? "Something went wrong", json.errorCode, json.errors ?? []);
  return json;
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>(path, { query }),
  post: <T>(path: string, body?: unknown, headers?: Record<string, string>) => request<T>(path, { method: "POST", body: body ?? {}, headers }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body: body ?? {} }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: "PUT", body: body ?? {} }),
  del: <T>(path: string, query?: Query) => request<T>(path, { method: "DELETE", query }),
  upload: <T>(path: string, form: FormData) => request<T>(path, { method: "POST", form }),
};

/** Report a client error to the backend log (shown on Admin › Logs). */
export const reportError = (message: string, extra: { stack?: string; context?: Record<string, unknown> } = {}) => {
  if (typeof window === "undefined") return;
  fetch(`${API_URL}/logs/client`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}) },
    body: JSON.stringify({ level: "ERROR", message: message.slice(0, 1900), path: window.location.pathname, stack: extra.stack?.slice(0, 7900), context: { ...extra.context, userAgent: navigator.userAgent } }),
    keepalive: true,
  }).catch(() => undefined);
};
