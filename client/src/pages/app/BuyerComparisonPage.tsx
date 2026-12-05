import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';
import { useCalculations } from '../../hooks/useCalculations';
import { useBackendSync } from '../../hooks/useBackendSync';
import { buyerService } from '../../services/plannerService';
import {
  calculateBuyerNetIncome,
  calculateDeadlineMismatchDays,
  formatDisplayDate,
  formatINR,
} from '../../utils/calculations';

export const BuyerComparisonPage: React.FC = () => {
  const { dataset, primaryGoal, calculations } = useCalculations();
  const sessionMode = useAppStore((s) => s.sessionMode);
  const { refreshDashboard } = useBackendSync();
  const addBuyerOffer = useAppStore((s) => s.addBuyerOffer);
  const deleteBuyerOffer = useAppStore((s) => s.deleteBuyerOffer);

  const [showForm, setShowForm] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [pricePerQuintal, setPricePerQuintal] = useState(dataset.farmPlan.expectedSellingPrice);
  const [quantityQuintals, setQuantityQuintals] = useState(calculations.expectedTotalYield || 25);
  const [transportCost, setTransportCost] = useState(1000);
  const [otherSellingExpenses, setOtherSellingExpenses] = useState(0);
  const [expectedPaymentDate, setExpectedPaymentDate] = useState(
    dataset.farmPlan.expectedPaymentDate
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) return;
    if (sessionMode === 'user') {
      await buyerService.createOffer({
        seasonId: dataset.activeSeasonId,
        buyerName: buyerName.trim(),
        pricePerQuintal: Math.max(0, pricePerQuintal),
        quantityQuintals: Math.max(0, quantityQuintals),
        transportationCost: Math.max(0, transportCost),
        handlingCost: 0,
        otherSellingExpenses: Math.max(0, otherSellingExpenses),
        expectedPaymentDate,
      });
      await refreshDashboard();
    } else {
      addBuyerOffer({
        buyerName: buyerName.trim(),
        pricePerQuintal: Math.max(0, pricePerQuintal),
        quantityQuintals: Math.max(0, quantityQuintals),
        transportCost: Math.max(0, transportCost),
        otherSellingExpenses: Math.max(0, otherSellingExpenses),
        expectedPaymentDate,
      });
    }
    setBuyerName('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <PageMeta title="Buyer Comparison — FasalSapna" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
            Compare Buyer Offers
          </h1>
          <p className="mt-1 text-base text-ink-secondary">
            Enter buyer offers you receive to compare net selling income after transport costs and
            payment timing against your goal deadline.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
        >
          <Plus className="h-4 w-4" />
          Add Buyer Offer
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-forest/30 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-ink">Enter Buyer Offer</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-sm font-semibold text-ink">Buyer Name</label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="e.g. Local Mandi Trader"
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">
                Price per Quintal (₹)
              </label>
              <input
                type="number"
                min={0}
                step={25}
                value={pricePerQuintal}
                onChange={(e) => setPricePerQuintal(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink">Quantity (quintals)</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={quantityQuintals}
                onChange={(e) => setQuantityQuintals(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">
                Transportation Expenses (₹)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={transportCost}
                onChange={(e) => setTransportCost(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">
                Other Selling Expenses (₹)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={otherSellingExpenses}
                onChange={(e) => setOtherSellingExpenses(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">
                Expected Payment Date
              </label>
              <input
                type="date"
                value={expectedPaymentDate}
                onChange={(e) => setExpectedPaymentDate(e.target.value)}
                className="mt-1 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3 text-base text-ink"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="min-h-[48px] rounded-md bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
            >
              Save Offer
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

      {dataset.buyerOffers.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center text-ink-secondary">
          No buyer offers added yet. Add offers manually to compare net income and payment dates.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {dataset.buyerOffers.map((offer) => {
            const net = calculateBuyerNetIncome(offer);
            const mismatch = calculateDeadlineMismatchDays(
              offer.expectedPaymentDate,
              primaryGoal?.deadline
            );
            const isLate = mismatch !== null && mismatch > 0;

            return (
              <div key={offer.id} className="rounded-xl border border-border bg-white p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-ink">{offer.buyerName}</h2>
                    <p className="text-xs text-ink-secondary">
                      {formatINR(offer.pricePerQuintal)}/qtl × {offer.quantityQuintals} quintals
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (sessionMode === 'user') {
                        await buyerService.deleteOffer(offer.id);
                        await refreshDashboard();
                      } else {
                        deleteBuyerOffer(offer.id);
                      }
                    }}
                    aria-label={`Remove ${offer.buyerName}`}
                    className="rounded p-2 text-status-error hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                  <div className="rounded-lg bg-cream/60 p-3">
                    <span className="text-xs text-ink-secondary block">Gross Value</span>
                    <span className="font-heading font-bold text-ink">
                      {formatINR(net.grossRevenue)}
                    </span>
                  </div>
                  <div className="rounded-lg bg-cream/60 p-3">
                    <span className="text-xs text-ink-secondary block">Selling Costs</span>
                    <span className="font-heading font-bold text-ink">
                      {formatINR(net.totalSellingCosts)}
                    </span>
                  </div>
                  <div className="rounded-lg bg-sage/60 p-3">
                    <span className="text-xs text-forest block">Net Income</span>
                    <span className="font-heading font-bold text-forest">
                      {formatINR(net.netSellingIncome)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-sm border-t border-border pt-3">
                  <span className="text-ink-secondary">
                    Payment Date: <strong>{formatDisplayDate(offer.expectedPaymentDate)}</strong>
                  </span>
                  {primaryGoal && mismatch !== null && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        isLate ? 'text-status-warning' : 'text-status-success'
                      }`}
                    >
                      {isLate ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {mismatch}d after goal deadline
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {Math.abs(mismatch)}d before deadline
                        </>
                      )}
                    </span>
                  )}
                </div>
                {offer.notes && (
                  <p className="mt-2 text-xs text-ink-secondary">{offer.notes}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
