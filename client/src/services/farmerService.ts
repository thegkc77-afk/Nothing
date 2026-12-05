import { apiRequest } from './apiClient';

export const farmerService = {
  saveProfile(payload: {
    preferredName: string;
    state?: string;
    district: string;
    village?: string;
    landArea: number;
    landUnit: 'acres' | 'hectares' | 'bigha';
    bighaConversionFactor?: number;
    irrigationType: string;
    preferredLanguage?: 'en' | 'hi';
  }) {
    return apiRequest<{ profile: Record<string, unknown> }>('/farmers/profile', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateProfile(payload: Record<string, unknown>) {
    return apiRequest<{ profile: Record<string, unknown> }>('/farmers/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  completeOnboarding() {
    return apiRequest<{ user: { onboardingCompleted: boolean } }>(
      '/farmers/onboarding/complete',
      { method: 'POST' }
    );
  },
};
