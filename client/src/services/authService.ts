import { apiRequest } from './apiClient';

export interface BackendUser {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  onboardingCompleted: boolean;
}

export const authService = {
  register(payload: { name: string; email?: string; phone?: string; password: string }) {
    return apiRequest<{ user: BackendUser; redirectTo: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { identifier: string; password: string }) {
    return apiRequest<{ user: BackendUser; redirectTo: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMe() {
    return apiRequest<{ user: BackendUser; profile: Record<string, unknown> | null }>('/auth/me');
  },

  logout() {
    return apiRequest<Record<string, never>>('/auth/logout', { method: 'POST' });
  },

  updateProfile(payload: { name?: string; email?: string; phone?: string }) {
    return apiRequest<{ user: BackendUser }>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteAccount() {
    return apiRequest<Record<string, never>>('/auth/account', { method: 'DELETE' });
  },
};
