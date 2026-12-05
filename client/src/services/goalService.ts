import { apiRequest } from './apiClient';

export const goalService = {
  createGoal(payload: Record<string, unknown>) {
    return apiRequest<{ goal: Record<string, unknown> }>('/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateGoal(id: string, payload: Record<string, unknown>) {
    return apiRequest<{ goal: Record<string, unknown> }>(`/goals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteGoal(id: string) {
    return apiRequest<{ goalId: string }>(`/goals/${id}`, {
      method: 'DELETE',
    });
  },

  addSavings(id: string, amount: number, clientMutationId?: string) {
    return apiRequest<{ goal: Record<string, unknown> }>(`/goals/${id}/savings`, {
      method: 'POST',
      body: JSON.stringify({ amount, clientMutationId }),
    });
  },

  archiveGoal(id: string) {
    return apiRequest<{ goal: Record<string, unknown> }>(`/goals/${id}/archive`, {
      method: 'PATCH',
    });
  },
};
