import type { KhataExpense } from '../types';

const DB_NAME = 'fasalsapna_offline_db';
const DB_VERSION = 1;
const PENDING_EXPENSES_STORE = 'pending_expenses';
const CACHE_STORE = 'user_cache';

export interface PendingOfflineExpense {
  clientMutationId: string;
  userId: string;
  seasonId?: string;
  category: string;
  amount: number;
  description: string;
  expenseDate: string;
  createdAt: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PENDING_EXPENSES_STORE)) {
        const store = db.createObjectStore(PENDING_EXPENSES_STORE, {
          keyPath: 'clientMutationId',
        });
        store.createIndex('userId', 'userId', { unique: false });
      }
      if (!db.objectStoreNames.contains(CACHE_STORE)) {
        db.createObjectStore(CACHE_STORE, { keyPath: 'userId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function queuePendingExpense(item: PendingOfflineExpense): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PENDING_EXPENSES_STORE, 'readwrite');
    tx.objectStore(PENDING_EXPENSES_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPendingExpenses(userId: string): Promise<PendingOfflineExpense[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PENDING_EXPENSES_STORE, 'readonly');
      const index = tx.objectStore(PENDING_EXPENSES_STORE).index('userId');
      const req = index.getAll(userId);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function removePendingExpenses(mutationIds: string[]): Promise<void> {
  if (mutationIds.length === 0) return;
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PENDING_EXPENSES_STORE, 'readwrite');
    const store = tx.objectStore(PENDING_EXPENSES_STORE);
    for (const id of mutationIds) {
      store.delete(id);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function cacheUserDashboardSnapshot(userId: string, snapshot: unknown): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CACHE_STORE, 'readwrite');
      tx.objectStore(CACHE_STORE).put({
        userId,
        snapshot,
        cachedAt: new Date().toISOString(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore storage errors
  }
}

export async function clearUserCacheOnLogout(userId: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(CACHE_STORE, 'readwrite');
      tx.objectStore(CACHE_STORE).delete(userId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export function toBackendExpenseCategory(cat: KhataExpense['category']): string {
  return cat.toLowerCase().replace(/\s+/g, '-');
}

export function toFrontendExpenseCategory(cat: string): KhataExpense['category'] {
  const map: Record<string, KhataExpense['category']> = {
    seeds: 'Seeds',
    fertilisers: 'Fertilisers',
    irrigation: 'Irrigation',
    labour: 'Labour',
    machinery: 'Machinery',
    transportation: 'Transportation',
    'crop-protection': 'Crop Protection',
    storage: 'Storage',
    other: 'Other',
  };
  return map[cat] || 'Other';
}
