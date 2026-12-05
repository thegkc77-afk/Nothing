import { useCallback, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { dashboardService } from '../services/plannerService';
import { expenseService } from '../services/expenseService';
import {
  getPendingExpenses,
  removePendingExpenses,
} from '../services/offlineSyncService';
import { useOnlineStatus } from './useOnlineStatus';
import { setOnUnauthorizedHandler } from '../services/apiClient';

export function useBackendSync() {
  const sessionMode = useAppStore((s) => s.sessionMode);
  const userId = useAppStore((s) => s.userData.userId);
  const hydrateFromDashboard = useAppStore((s) => s.hydrateFromDashboard);
  const setPendingSyncCount = useAppStore((s) => s.setPendingSyncCount);
  const logout = useAppStore((s) => s.logout);
  const isOnline = useOnlineStatus();

  const refreshDashboard = useCallback(async () => {
    if (sessionMode !== 'user') return;
    try {
      const data = await dashboardService.getDashboard();
      hydrateFromDashboard(data);
    } catch {
      // If offline or network fails, cached state remains available
    }
  }, [sessionMode, hydrateFromDashboard]);

  const syncPendingExpenses = useCallback(async () => {
    if (sessionMode !== 'user' || !userId || !isOnline) return;
    const pending = await getPendingExpenses(userId);
    setPendingSyncCount(pending.length);
    if (pending.length === 0) return;

    try {
      const payload = pending.map((p) => ({
        seasonId: p.seasonId,
        category: p.category,
        amount: p.amount,
        description: p.description,
        expenseDate: p.expenseDate,
        clientMutationId: p.clientMutationId,
      }));
      await expenseService.syncOfflineExpenses(payload);
      await removePendingExpenses(pending.map((p) => p.clientMutationId));
      setPendingSyncCount(0);
      await refreshDashboard();
    } catch {
      // Keep pending in IndexedDB until next online sync
    }
  }, [sessionMode, userId, isOnline, setPendingSyncCount, refreshDashboard]);

  useEffect(() => {
    setOnUnauthorizedHandler(() => {
      logout();
    });
  }, [logout]);

  useEffect(() => {
    if (sessionMode === 'user' && isOnline) {
      syncPendingExpenses().then(() => refreshDashboard());
    }
  }, [sessionMode, isOnline, syncPendingExpenses, refreshDashboard]);

  return { refreshDashboard, syncPendingExpenses };
}
