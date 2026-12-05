import { apiRequest, setSessionToken } from './apiClient';

export interface BackendUser {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  onboardingCompleted: boolean;
}

export const authService = {
  async register(payload: { name: string; email?: string; phone?: string; password: string }) {
    const data = await apiRequest<{ user: BackendUser; token?: string; redirectTo: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    if (data.token) setSessionToken(data.token);
    return data;
  },

  async login(payload: { identifier: string; password: string }) {
    const data = await apiRequest<{ user: BackendUser; token?: string; redirectTo: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    if (data.token) setSessionToken(data.token);
    return data;
  },

  getMe() {
    return apiRequest<{ user: BackendUser; profile: Record<string, unknown> | null }>('/auth/me');
  },

  async logout() {
    try {
      return await apiRequest<Record<string, never>>('/auth/logout', { method: 'POST' });
    } finally {
      setSessionToken(null);
    }
  },

  updateProfile(payload: { name?: string; email?: string; phone?: string }) {
    return apiRequest<{ user: BackendUser }>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async deleteAccount() {
    try {
      return await apiRequest<Record<string, never>>('/auth/account', { method: 'DELETE' });
    } finally {
      setSessionToken(null);
    }
  },
};
