import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PageMeta } from '../../components/ui/PageMeta';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useAppStore } from '../../store/useAppStore';
import { useCalculations } from '../../hooks/useCalculations';
import { useBackendSync } from '../../hooks/useBackendSync';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { expenseService } from '../../services/expenseService';
import {
  queuePendingExpense,
  toBackendExpenseCategory,
} from '../../services/offlineSyncService';
import type { ExpenseCategory, KhataExpense } from '../../types';
import { formatDisplayDate, formatINR } from '../../utils/calculations';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Seeds',
  'Fertilisers',
  'Irrigation',
  'Labour',
  'Machinery',
  'Transportation',
  'Crop Protection',
  'Storage',
  'Other',
];

export const DigitalKhataPage: React.FC = () => {
  const { dataset, actualExpenses, remainingBudget } = useCalculations();
  const sessionMode = useAppStore((s) => s.sessionMode);
  const setPendingSyncCount = useAppStore((s) => s.setPendingSyncCount);
  const pendingSyncCount = useAppStore((s) => s.pendingSyncCount);
  const isOnline = useOnlineStatus();
  const { refreshDashboard } = useBackendSync();
  const addExpense = useAppStore((s) => s.addExpense);
  const updateExpense = useAppStore((s) => s.updateExpense);
  const deleteExpense = useAppStore((s) => s.deleteExpense);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<ExpenseCategory>('Seeds');
  const [amount, setAmount] = useState<number>(1000);
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterDateFrom, setFilterDateFrom] = useState<string>('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filteredExpenses = useMemo(() => {
    return [...dataset.expenses]
      .filter((exp) => {
        if (filterCategory !== 'All' && exp.category !== filterCategory) return false;
        if (filterDateFrom && exp.date < filterDateFrom) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            exp.category.toLowerCase().includes(q) ||
            exp.note.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [dataset.expenses, filterCategory, filterDateFrom, search]);

  const breakdownData = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const exp of dataset.expenses) {
      totals[exp.category] = (totals[exp.category] || 0) + exp.amount;
    }
    return Object.entries(totals)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total);
  }, [dataset.expenses]);

  const openAdd = () => {
    setEditingId(null);
    setCategory('Seeds');
    setAmount(1000);
    setDate(new Date().toISOString().slice(0, 10));
    setNote('');
    setShowForm(true);
  };

  const openEdit = (exp: KhataExpense) => {
    setEditingId(exp.id);
    setCategory(exp.category);
    setAmount(exp.amount);
    setDate(exp.date);
    setNote(exp.note);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    if (sessionMode === 'user') {
      const apiCat = toBackendExpenseCategory(category);
      if (editingId) {
        await expenseService.updateExpense(editingId, {
          category: apiCat,
          amount: Math.round(amount),
          expenseDate: date,
          description: note.trim(),
        });
        await refreshDashboard();
      } else {
        const clientMutationId = `exp-mut-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        if (isOnline) {
          try {
            await expenseService.createExpense({
              seasonId: dataset.activeSeasonId,
              category: apiCat,
              amount: Math.round(amount),
              expenseDate: date,
              description: note.trim(),
              clientMutationId,
            });
            await refreshDashboard();
          } catch {
            // Queue offline if network request fails
            if (dataset.userId) {
              await queuePendingExpense({
                clientMutationId,
                userId: dataset.userId,
                seasonId: dataset.activeSeasonId,
                category: apiCat,
                amount: Math.round(amount),
                description: note.trim(),
                expenseDate: date,
                createdAt: new Date().toISOString(),
              });
              setPendingSyncCount(pendingSyncCount + 1);
            }
            addExpense({
              id: clientMutationId,
              category,
              amount: Math.round(amount),
              date,
              note: note.trim(),
            });
          }
        } else {
          if (dataset.userId) {
            await queuePendingExpense({
              clientMutationId,
              userId: dataset.userId,
              seasonId: dataset.activeSeasonId,
              category: apiCat,
              amount: Math.round(amount),
              description: note.trim(),
              expenseDate: date,
              createdAt: new Date().toISOString(),
            });
            setPendingSyncCount(pendingSyncCount + 1);
          }
          addExpense({
            id: clientMutationId,
            category,
            amount: Math.round(amount),
            date,
            note: note.trim(),
          });
        }
      }
      setShowForm(false);
      return;
    }

    if (editingId) {
      updateExpense(editingId, {
        category,
        amount: Math.round(amount),
        date,
        note: note.trim(),
      });
    } else {
      addExpense({
        category,
        amount: Math.round(amount),
        date,
        note: note.trim(),
      });
    }
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <PageMeta title="Digital Khata — FasalSapna" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">Digital Khata</h1>
          <p className="mt-1 text-base text-ink-secondary">
            Record cultivation expenses offline or online. Dashboard totals update automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            Total Recorded Expenses
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-ink">
            {formatINR(actualExpenses)}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {dataset.expenses.length} entries in Khata
          </p>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            Seasonal Budget
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-ink">
            {formatINR(dataset.farmPlan.availableBudget)}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">Initial planned budget</p>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            Budget Remaining
          </p>
          <p
            className={`mt-1 font-heading text-2xl font-bold ${
              remainingBudget < 0 ? 'text-status-error' : 'text-forest'
            }`}
          >
            {formatINR(remainingBudget)}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {remainingBudget < 0 ? 'Over planned budget' : 'Available within budget'}
          </p>
        </div>
      </div>

      {/* Add / Edit Expense Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-forest/30 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-ink">
            {editingId ? 'Edit Expense' : 'Record New Cultivation Expense'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-sm font-semibold text-ink">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink focus:border-forest focus:outline-none"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Amount (₹)</label>
              <input
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Note</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Urea 2 bags"
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="min-h-[48px] rounded-md bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
            >
              {editingId ? 'Save Changes' : 'Save Expense'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[48px] rounded-md border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Breakdown Chart */}
      {breakdownData.length > 0 && (
        <section className="rounded-xl border border-border bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-ink">Expense Breakdown</h2>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E0E5DB" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#667065' }} />
                <YAxis tick={{ fontSize: 12, fill: '#667065' }} />
                <Tooltip
                  formatter={(value) => formatINR(Number(value))}
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: '#E0E5DB',
                    backgroundColor: '#FFFFFF',
                  }}
                />
                <Bar dataKey="total" fill="#214B34" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by note or category..."
            className="w-full min-h-[44px] rounded-md border border-border bg-cream/40 pl-9 pr-3 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          aria-label="Filter by category"
          className="min-h-[44px] rounded-md border border-border bg-cream/40 px-3 text-sm text-ink"
        >
          <option value="All">All Categories</option>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filterDateFrom}
          onChange={(e) => setFilterDateFrom(e.target.value)}
          aria-label="Filter from date"
          className="min-h-[44px] rounded-md border border-border bg-cream/40 px-3 text-sm text-ink"
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-cream/60 text-xs uppercase tracking-wider text-ink-secondary">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Date</th>
              <th className="px-5 py-3.5 font-semibold">Category</th>
              <th className="px-5 py-3.5 font-semibold">Note</th>
              <th className="px-5 py-3.5 font-semibold text-right">Amount</th>
              <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredExpenses.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-ink-secondary">
                  No matching expenses found.
                </td>
              </tr>
            ) : (
              filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-cream/30">
                  <td className="px-5 py-3.5 text-ink-secondary">
                    {formatDisplayDate(exp.date)}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-ink">{exp.category}</td>
                  <td className="px-5 py-3.5 text-ink-secondary">{exp.note || '—'}</td>
                  <td className="px-5 py-3.5 text-right font-heading font-bold text-ink">
                    {formatINR(exp.amount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(exp)}
                        aria-label={`Edit ${exp.category} expense`}
                        className="rounded p-1.5 text-ink-secondary hover:bg-sage hover:text-forest"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(exp.id)}
                        aria-label={`Delete ${exp.category} expense`}
                        className="rounded p-1.5 text-status-error hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filteredExpenses.map((exp) => (
          <div key={exp.id} className="rounded-xl border border-border bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-heading text-base font-bold text-ink">{exp.category}</p>
                <p className="text-xs text-ink-secondary">{formatDisplayDate(exp.date)}</p>
              </div>
              <span className="font-heading text-lg font-bold text-ink">
                {formatINR(exp.amount)}
              </span>
            </div>
            {exp.note && <p className="mt-2 text-sm text-ink-secondary">{exp.note}</p>}
            <div className="mt-3 flex justify-end gap-2 border-t border-border pt-2.5">
              <button
                type="button"
                onClick={() => openEdit(exp)}
                className="min-h-[40px] rounded-md border border-border px-3 text-xs font-semibold text-ink"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTargetId(exp.id)}
                className="min-h-[40px] rounded-md border border-border px-3 text-xs font-semibold text-status-error"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={deleteTargetId !== null}
        title="Delete Expense Record?"
        description="Removing this expense will immediately update your Digital Khata total and projected farm profit."
        confirmLabel="Delete Expense"
        onConfirm={async () => {
          if (deleteTargetId) {
            if (sessionMode === 'user') {
              await expenseService.deleteExpense(deleteTargetId);
              await refreshDashboard();
            } else {
              deleteExpense(deleteTargetId);
            }
          }
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
