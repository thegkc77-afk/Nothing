import React, { useState } from 'react';
import { Plus, Trash2, Sprout, CheckCircle2 } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore, useActiveDataset } from '../../store/useAppStore';
import { useBackendSync } from '../../hooks/useBackendSync';
import { harvestService } from '../../services/plannerService';
import { formatDisplayDate, formatINR } from '../../utils/calculations';

export const HarvestJourneyPage: React.FC = () => {
  const dataset = useActiveDataset();
  const sessionMode = useAppStore((s) => s.sessionMode);
  const { refreshDashboard } = useBackendSync();
  const addHarvestRecord = useAppStore((s) => s.addHarvestRecord);
  const deleteHarvestRecord = useAppStore((s) => s.deleteHarvestRecord);

  const [showForm, setShowForm] = useState(false);
  const [seasonLabel, setSeasonLabel] = useState('Rabi 2027');
  const [crop, setCrop] = useState(dataset.farmPlan.crop || 'Wheat');
  const [actualYieldQuintals, setActualYieldQuintals] = useState(25);
  const [actualSalesRevenue, setActualSalesRevenue] = useState(60000);
  const [actualPaymentsReceived, setActualPaymentsReceived] = useState(60000);
  const [actualSavingsAdded, setActualSavingsAdded] = useState(30000);
  const [completedGoalTitle, setCompletedGoalTitle] = useState('');
  const [recordedDate, setRecordedDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sessionMode === 'user') {
      const pricePerQuintal =
        actualYieldQuintals > 0 ? Math.round(actualSalesRevenue / actualYieldQuintals) : 0;
      await harvestService.createRecord({
        seasonId: dataset.activeSeasonId,
        seasonLabel: seasonLabel.trim() || 'Harvest Season',
        cropName: crop.trim() || 'Crop',
        actualYield: Math.max(0, actualYieldQuintals),
        soldQuantity: Math.max(0, actualYieldQuintals),
        actualSellingPrice: pricePerQuintal,
        saleDate: recordedDate,
        paymentReceived: Math.max(0, actualPaymentsReceived),
        paymentDate: recordedDate,
        actualGoalContribution: Math.max(0, actualSavingsAdded),
        completedGoalTitle: completedGoalTitle.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      await refreshDashboard();
    } else {
      addHarvestRecord({
        seasonLabel: seasonLabel.trim() || 'Harvest Season',
        crop: crop.trim() || 'Crop',
        actualYieldQuintals: Math.max(0, actualYieldQuintals),
        actualSalesRevenue: Math.max(0, actualSalesRevenue),
        actualPaymentsReceived: Math.max(0, actualPaymentsReceived),
        actualSavingsAdded: Math.max(0, actualSavingsAdded),
        completedGoalTitle: completedGoalTitle.trim() || undefined,
        recordedDate,
        notes: notes.trim() || undefined,
      });
    }
    setShowForm(false);
    setCompletedGoalTitle('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <PageMeta title="Harvest Journey — FasalSapna" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
            Harvest Journey
          </h1>
          <p className="mt-1 text-base text-ink-secondary">
            Record actual harvest quantities, sales, payments, and savings across seasons.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
        >
          <Plus className="h-4 w-4" />
          Record Harvest Outcome
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-forest/30 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-ink">Record Seasonal Harvest</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-semibold text-ink">Season Label</label>
              <input
                type="text"
                required
                value={seasonLabel}
                onChange={(e) => setSeasonLabel(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Crop</label>
              <input
                type="text"
                required
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">
                Actual Harvest (quintals)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={actualYieldQuintals}
                onChange={(e) => setActualYieldQuintals(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Actual Sales (₹)</label>
              <input
                type="number"
                min={0}
                step={500}
                value={actualSalesRevenue}
                onChange={(e) => setActualSalesRevenue(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">
                Actual Payments Received (₹)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={actualPaymentsReceived}
                onChange={(e) =>
                  setActualPaymentsReceived(Math.max(0, Number(e.target.value) || 0))
                }
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">
                Actual Savings Added (₹)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={actualSavingsAdded}
                onChange={(e) => setActualSavingsAdded(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">
                Completed Goal (optional)
              </label>
              <input
                type="text"
                value={completedGoalTitle}
                onChange={(e) => setCompletedGoalTitle(e.target.value)}
                placeholder="Only if goal was actually completed"
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Date</label>
              <input
                type="date"
                value={recordedDate}
                onChange={(e) => setRecordedDate(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Notes (optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="min-h-[48px] rounded-md bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
            >
              Save Record
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[48px] rounded-md border border-border px-5 py-2.5 text-sm font-semibold text-ink"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {dataset.harvestRecords.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-ink-secondary">
          No seasonal harvest records logged yet. After harvest, record your actual yield and
          savings to build your family&apos;s seasonal timeline.
        </div>
      ) : (
        <div className="space-y-4">
          {dataset.harvestRecords.map((rec) => (
            <div
              key={rec.id}
              className="rounded-xl border border-border bg-white p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sage text-forest">
                    <Sprout className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-heading text-lg font-bold text-ink">
                      {rec.seasonLabel} — {rec.crop}
                    </h2>
                    <p className="text-xs text-ink-secondary">
                      Recorded on {formatDisplayDate(rec.recordedDate)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (sessionMode === 'user') {
                      await harvestService.deleteRecord(rec.id);
                      await refreshDashboard();
                    } else {
                      deleteHarvestRecord(rec.id);
                    }
                  }}
                  aria-label="Delete harvest record"
                  className="rounded p-2 text-status-error hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
                <div className="rounded-lg bg-cream/60 p-3">
                  <span className="text-xs text-ink-secondary block">Actual Yield</span>
                  <span className="font-heading font-bold text-ink">
                    {rec.actualYieldQuintals} quintals
                  </span>
                </div>
                <div className="rounded-lg bg-cream/60 p-3">
                  <span className="text-xs text-ink-secondary block">Actual Sales</span>
                  <span className="font-heading font-bold text-ink">
                    {formatINR(rec.actualSalesRevenue)}
                  </span>
                </div>
                <div className="rounded-lg bg-cream/60 p-3">
                  <span className="text-xs text-ink-secondary block">Payments Received</span>
                  <span className="font-heading font-bold text-ink">
                    {formatINR(rec.actualPaymentsReceived)}
                  </span>
                </div>
                <div className="rounded-lg bg-sage/60 p-3">
                  <span className="text-xs text-forest block">Savings Added</span>
                  <span className="font-heading font-bold text-forest">
                    {formatINR(rec.actualSavingsAdded)}
                  </span>
                </div>
              </div>

              {rec.completedGoalTitle && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded bg-sage px-3 py-1 text-xs font-semibold text-status-success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completed Goal: {rec.completedGoalTitle}
                </div>
              )}
              {rec.notes && <p className="mt-2 text-sm text-ink-secondary">{rec.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
