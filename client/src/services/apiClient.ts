const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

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
  const url = `${API_BASE_URL.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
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
    // non-JSON response
  }

  if (!res.ok) {
    if (res.status === 401 && onUnauthorizedCallback && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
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
