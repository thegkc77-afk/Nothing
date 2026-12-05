import { apiRequest } from './apiClient';

export const expenseService = {
  createExpense(payload: Record<string, unknown>) {
    return apiRequest<{ expense: Record<string, unknown> }>('/expenses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateExpense(id: string, payload: Record<string, unknown>) {
    return apiRequest<{ expense: Record<string, unknown> }>(`/expenses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteExpense(id: string) {
    return apiRequest<{ expenseId: string }>(`/expenses/${id}`, {
      method: 'DELETE',
    });
  },

  syncOfflineExpenses(expenses: Record<string, unknown>[]) {
    return apiRequest<{
      syncedCount: number;
      deduplicatedCount: number;
      synced: Record<string, unknown>[];
    }>('/sync/expenses', {
      method: 'POST',
      body: JSON.stringify({ expenses }),
    });
  },
};
