import { apiRequest } from './apiClient';

export const seasonService = {
  createSeason(payload: Record<string, unknown>) {
    return apiRequest<{ season: Record<string, unknown> }>('/seasons', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  listSeasons() {
    return apiRequest<{ seasons: Record<string, unknown>[] }>('/seasons');
  },

  updateSeason(id: string, payload: Record<string, unknown>) {
    return apiRequest<{ season: Record<string, unknown> }>(`/seasons/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
