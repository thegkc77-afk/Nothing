const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim();

function resolveApiBaseUrl(): string {
  if (!RAW_BASE_URL) {
    return '/api';
  }
  const withoutTrailing = RAW_BASE_URL.replace(/\/+$/, '');
  if (withoutTrailing.startsWith('http://') || withoutTrailing.startsWith('https://')) {
    return withoutTrailing.endsWith('/api') ? withoutTrailing : `${withoutTrailing}/api`;
  }
  return withoutTrailing;
}

export const API_BASE_URL = resolveApiBaseUrl();

const TOKEN_KEY = 'fasalsapna_session_token';

export function setSessionToken(token: string | null) {
  if (typeof sessionStorage === 'undefined') return;
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export function getSessionToken(): string | null {
  if (typeof sessionStorage === 'undefined') return null;
  return sessionStorage.getItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, message: string, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let onUnauthorizedCallback: (() => void) | null = null;

export function setOnUnauthorizedHandler(handler: () => void) {
  onUnauthorizedCallback = handler;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (import.meta.env.PROD && !RAW_BASE_URL) {
    throw new ApiError(
      500,
      'VITE_API_BASE_URL is not configured for production. Set it to your Render backend URL (ending in /api) and redeploy.',
      'MISSING_API_BASE_URL'
    );
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const token = getSessionToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(0, 'Network unavailable. Working in offline mode.', 'NETWORK_ERROR');
  }

  let body: { success?: boolean; message?: string; code?: string; data?: T } = {};
  try {
    body = await res.json();
  } catch {
    // non-JSON response (e.g. host 404 HTML)
  }

  if (!res.ok) {
    if (
      res.status === 401 &&
      onUnauthorizedCallback &&
      !normalizedPath.startsWith('/auth/login') &&
      !normalizedPath.startsWith('/auth/register')
    ) {
      setSessionToken(null);
      onUnauthorizedCallback();
    }
    throw new ApiError(
      res.status,
      body.message || `Request failed with status ${res.status}`,
      body.code || 'API_ERROR'
    );
  }

  return (body.data ?? body) as T;
}
