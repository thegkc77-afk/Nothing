import React, { useState } from 'react';
import {
  GraduationCap,
  Home,
  Landmark,
  PiggyBank,
  Tractor,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Archive,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useAppStore } from '../../store/useAppStore';
import { useCalculations } from '../../hooks/useCalculations';
import { useBackendSync } from '../../hooks/useBackendSync';
import { goalService } from '../../services/goalService';
import type { GoalCategory, SapnaGoal } from '../../types';
import { formatDisplayDate, formatINR } from '../../utils/calculations';

const CATEGORY_META: Record<
  GoalCategory,
  { label: string; icon: React.FC<{ className?: string }> }
> = {
  education: { label: 'Education', icon: GraduationCap },
  home: { label: 'Home', icon: Home },
  loan: { label: 'Loan Repayment', icon: Landmark },
  savings: { label: 'Family Savings', icon: PiggyBank },
  equipment: { label: 'Equipment', icon: Tractor },
  custom: { label: 'Custom Goal', icon: Sparkles },
};

export const MySapnaPage: React.FC = () => {
  const { dataset, calculations } = useCalculations();
  const sessionMode = useAppStore((s) => s.sessionMode);
  const { refreshDashboard } = useBackendSync();
  const addGoal = useAppStore((s) => s.addGoal);
  const updateGoal = useAppStore((s) => s.updateGoal);
  const deleteGoal = useAppStore((s) => s.deleteGoal);
  const setPrimaryGoal = useAppStore((s) => s.setPrimaryGoal);
  const addSavingsToGoal = useAppStore((s) => s.addSavingsToGoal);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalCategory>('education');
  const [targetAmount, setTargetAmount] = useState(30000);
  const [actualSavings, setActualSavings] = useState(0);
  const [deadline, setDeadline] = useState('2027-05-15');
  const [notes, setNotes] = useState('');

  const [savingsGoalId, setSavingsGoalId] = useState<string | null>(null);
  const [savingsAddAmount, setSavingsAddAmount] = useState(1000);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const activeGoals = dataset.goals.filter((g) => !g.isArchived);
  const archivedGoals = dataset.goals.filter((g) => g.isArchived);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setCategory('education');
    setTargetAmount(30000);
    setActualSavings(0);
    setDeadline('2027-05-15');
    setNotes('');
    setShowForm(true);
  };

  const openEdit = (g: SapnaGoal) => {
    setEditingId(g.id);
    setTitle(g.title);
    setCategory(g.category);
    setTargetAmount(g.targetAmount);
    setActualSavings(g.actualSavings);
    setDeadline(g.deadline);
    setNotes(g.notes || '');
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (sessionMode === 'user') {
      const apiCat = category === 'savings' ? 'family-savings' : category;
      if (editingId) {
        await goalService.updateGoal(editingId, {
          title: title.trim(),
          category: apiCat,
          targetAmount: Math.max(0, targetAmount),
          actualSavings: Math.max(0, actualSavings),
          deadline,
          notes: notes.trim(),
        });
      } else {
        await goalService.createGoal({
          seasonId: dataset.activeSeasonId,
          title: title.trim(),
          category: apiCat,
          targetAmount: Math.max(0, targetAmount),
          actualSavings: Math.max(0, actualSavings),
          deadline,
          notes: notes.trim(),
          isPrimary: activeGoals.length === 0,
        });
      }
      await refreshDashboard();
      setShowForm(false);
      return;
    }

    if (editingId) {
      updateGoal(editingId, {
        title: title.trim(),
        category,
        targetAmount: Math.max(0, targetAmount),
        actualSavings: Math.max(0, actualSavings),
        deadline,
        notes: notes.trim(),
      });
    } else {
      addGoal({
        title: title.trim(),
        category,
        targetAmount: Math.max(0, targetAmount),
        actualSavings: Math.max(0, actualSavings),
        deadline,
        notes: notes.trim(),
        isPrimary: activeGoals.length === 0,
      });
    }
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <PageMeta title="My Sapna — FasalSapna" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">My Sapna</h1>
          <p className="mt-1 text-base text-ink-secondary">
            Manage personal family goals. Actual recorded savings are always kept separate from
            projected harvest income.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
        >
          <Plus className="h-4 w-4" />
          Add New Goal
        </button>
      </div>

      {/* Create / Edit Modal Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-forest/30 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-ink">
            {editingId ? 'Edit Personal Goal' : 'Create Personal Goal'}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-ink">Goal Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Daughter's College Education"
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GoalCategory)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
              >
                {Object.entries(CATEGORY_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Target Amount (₹)</label>
              <input
                type="number"
                min={0}
                step={500}
                value={targetAmount}
                onChange={(e) => setTargetAmount(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">
                Actual Savings So Far (₹)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={actualSavings}
                onChange={(e) => setActualSavings(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Target Deadline</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Notes (optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Admission fees and books"
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="min-h-[48px] rounded-md bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
            >
              {editingId ? 'Save Changes' : 'Create Goal'}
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

      {/* Active Goals */}
      {activeGoals.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center">
          <p className="text-base text-ink-secondary">
            You don&apos;t have any active personal goals yet. Create your first goal to connect
            your harvest plan with your family&apos;s priorities.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {activeGoals.map((goal) => {
            const Meta = CATEGORY_META[goal.category] || CATEGORY_META.custom;
            const Icon = Meta.icon;
            const remaining = Math.max(0, goal.targetAmount - goal.actualSavings);
            const projectedForThis = goal.isPrimary ? calculations.availableForGoal : 0;
            const gapForThis = goal.isPrimary
              ? calculations.fundingGap
              : Math.max(0, remaining - calculations.availableForGoal);
            const isActuallyComplete =
              goal.targetAmount > 0 && goal.actualSavings >= goal.targetAmount;
            const actualPct =
              goal.targetAmount > 0
                ? Math.min(100, Math.round((goal.actualSavings / goal.targetAmount) * 100))
                : 0;

            return (
              <div
                key={goal.id}
                className={`rounded-xl border bg-white p-6 ${
                  goal.isPrimary ? 'border-forest shadow-sm' : 'border-border'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-sage text-forest">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-lg font-bold text-ink">{goal.title}</h2>
                        {goal.isPrimary && (
                          <span className="rounded bg-forest px-2 py-0.5 text-[11px] font-semibold text-white">
                            Primary Goal
                          </span>
                        )}
                        {isActuallyComplete && (
                          <span className="inline-flex items-center gap-1 rounded bg-sage px-2 py-0.5 text-[11px] font-semibold text-status-success">
                            <CheckCircle2 className="h-3 w-3" /> Completed
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {Meta.label} • Deadline: {formatDisplayDate(goal.deadline)}
                      </p>
                    </div>
                  </div>
                </div>

                {goal.notes && (
                  <p className="mt-3 text-sm text-ink-secondary">{goal.notes}</p>
                )}

                <div className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div className="rounded-lg bg-cream/60 p-3">
                    <span className="text-xs text-ink-secondary block">Target</span>
                    <span className="font-heading font-bold text-ink">
                      {formatINR(goal.targetAmount)}
                    </span>
                  </div>
                  <div className="rounded-lg bg-cream/60 p-3">
                    <span className="text-xs text-ink-secondary block">Actual Saved</span>
                    <span className="font-heading font-bold text-ink">
                      {formatINR(goal.actualSavings)}
                    </span>
                  </div>
                  <div className="rounded-lg bg-sage/60 p-3">
                    <span className="text-xs text-forest block">Projected Harvest</span>
                    <span className="font-heading font-bold text-forest">
                      {goal.isPrimary ? formatINR(projectedForThis) : 'Set Primary'}
                    </span>
                  </div>
                  <div className="rounded-lg bg-cream/60 p-3">
                    <span className="text-xs text-ink-secondary block">Funding Gap</span>
                    <span
                      className={`font-heading font-bold ${
                        gapForThis > 0 ? 'text-status-warning' : 'text-status-success'
                      }`}
                    >
                      {formatINR(gapForThis)}
                    </span>
                  </div>
                </div>

                {/* Actual Savings Progress Bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-ink-secondary">
                    <span>Actual Savings Progress</span>
                    <span>{actualPct}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full bg-forest transition-all"
                      style={{ width: `${actualPct}%` }}
                    />
                  </div>
                </div>

                {/* Record Actual Savings Inline */}
                {savingsGoalId === goal.id ? (
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-cream/60 p-3">
                    <input
                      type="number"
                      min={1}
                      step={500}
                      value={savingsAddAmount}
                      onChange={(e) => setSavingsAddAmount(Math.max(0, Number(e.target.value) || 0))}
                      className="w-32 min-h-[42px] rounded-md border border-border bg-white px-3 text-sm font-semibold text-ink"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (sessionMode === 'user') {
                          await goalService.addSavings(
                            goal.id,
                            savingsAddAmount,
                            `sav-${Date.now()}`
                          );
                          await refreshDashboard();
                        } else {
                          addSavingsToGoal(goal.id, savingsAddAmount);
                        }
                        setSavingsGoalId(null);
                      }}
                      className="min-h-[42px] rounded-md bg-forest px-3.5 text-xs font-semibold text-white hover:bg-forest-deep"
                    >
                      Save Deposit
                    </button>
                    <button
                      type="button"
                      onClick={() => setSavingsGoalId(null)}
                      className="min-h-[42px] rounded-md border border-border bg-white px-3 text-xs font-semibold text-ink"
                    >
                      Cancel
                    </button>
                  </div>
                ) : null}

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() => setSavingsGoalId(goal.id)}
                    className="min-h-[42px] rounded-md bg-sage px-3.5 py-2 text-xs font-semibold text-forest hover:bg-sage-dark"
                  >
                    + Record Actual Savings
                  </button>
                  {!goal.isPrimary && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (sessionMode === 'user') {
                          await goalService.updateGoal(goal.id, { isPrimary: true });
                          await refreshDashboard();
                        } else {
                          setPrimaryGoal(goal.id);
                        }
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1 rounded-md border border-border px-3 py-2 text-xs font-semibold text-ink hover:bg-cream"
                    >
                      <Star className="h-3.5 w-3.5" /> Set Primary
                    </button>
                  )}
                  {isActuallyComplete && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (sessionMode === 'user') {
                          await goalService.archiveGoal(goal.id);
                          await refreshDashboard();
                        } else {
                          updateGoal(goal.id, { isArchived: true, isPrimary: false });
                        }
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1 rounded-md border border-border px-3 py-2 text-xs font-semibold text-forest hover:bg-sage/50"
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive Completed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(goal)}
                    aria-label={`Edit ${goal.title}`}
                    className="ml-auto inline-flex min-h-[42px] items-center gap-1 rounded-md border border-border px-3 py-2 text-xs font-semibold text-ink-secondary hover:bg-cream"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(goal.id)}
                    aria-label={`Delete ${goal.title}`}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-md border border-border px-3 py-2 text-xs font-semibold text-status-error hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Archived Completed Goals */}
      {archivedGoals.length > 0 && (
        <section className="pt-4">
          <h2 className="font-heading text-lg font-bold text-ink">Archived Completed Goals</h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {archivedGoals.map((g) => (
              <div key={g.id} className="rounded-xl border border-border bg-white/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-heading font-semibold text-ink">{g.title}</span>
                  <span className="text-xs font-semibold text-status-success">
                    Saved {formatINR(g.actualSavings)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={deleteTargetId !== null}
        title="Delete Personal Goal?"
        description="This will remove the goal from your local records. You can always create a new goal later."
        confirmLabel="Delete Goal"
        onConfirm={async () => {
          if (deleteTargetId) {
            if (sessionMode === 'user') {
              await goalService.deleteGoal(deleteTargetId);
              await refreshDashboard();
            } else {
              deleteGoal(deleteTargetId);
            }
          }
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
