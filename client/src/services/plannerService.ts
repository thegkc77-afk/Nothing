import { apiRequest } from './apiClient';

export const plannerService = {
  getSeasonPlan(seasonId: string) {
    return apiRequest<Record<string, unknown>>(`/planner/${seasonId}`);
  },
  getDeadlineAnalysis(seasonId: string) {
    return apiRequest<Record<string, unknown>>(`/planner/${seasonId}/deadline`);
  },
};

export const simulatorService = {
  compare(payload: Record<string, unknown>) {
    return apiRequest<Record<string, unknown>>('/simulator/compare', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  apply(payload: Record<string, unknown>) {
    return apiRequest<Record<string, unknown>>('/simulator/apply', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export const buyerService = {
  createOffer(payload: Record<string, unknown>) {
    return apiRequest<{ offer: Record<string, unknown> }>('/buyers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  deleteOffer(id: string) {
    return apiRequest<{ offerId: string }>(`/buyers/${id}`, { method: 'DELETE' });
  },
  compareOffers(seasonId?: string) {
    return apiRequest<Record<string, unknown>>('/buyers/compare', {
      method: 'POST',
      body: JSON.stringify({ seasonId }),
    });
  },
};

export const harvestService = {
  createRecord(payload: Record<string, unknown>) {
    return apiRequest<{ record: Record<string, unknown> }>('/harvests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  deleteRecord(id: string) {
    return apiRequest<{ recordId: string }>(`/harvests/${id}`, { method: 'DELETE' });
  },
};

export const dashboardService = {
  getDashboard(seasonId?: string) {
    const q = seasonId ? `?seasonId=${encodeURIComponent(seasonId)}` : '';
    return apiRequest<Record<string, unknown>>(`/dashboard${q}`);
  },
};

export const aiService = {
  generatePlan(seasonId?: string, forceRefresh = false) {
    return apiRequest<{
      plan: {
        summary: string;
        riskLevel: 'low' | 'moderate' | 'high' | 'unknown';
        observations: string[];
        recommendedActions: string[];
        deadlineInsight: string;
        assumptions: string[];
        limitations: string[];
        source: 'gemini' | 'calculation-engine';
        modelUsed?: string;
        generatedAt?: string;
      };
      source: 'gemini' | 'calculation-engine';
      cached: boolean;
    }>('/ai/generate-plan', {
      method: 'POST',
      body: JSON.stringify({ seasonId, forceRefresh }),
    });
  },

  chat(question: string, seasonId?: string) {
    return apiRequest<{
      answer: string;
      source: 'gemini' | 'calculation-engine';
      modelUsed?: string;
    }>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ question, seasonId }),
    });
  },

  getLatestPlan(seasonId?: string) {
    const q = seasonId ? `?seasonId=${encodeURIComponent(seasonId)}` : '';
    return apiRequest<{ plan: Record<string, unknown> | null; source: string | null }>(
      `/ai/latest-plan${q}`
    );
  },
};
