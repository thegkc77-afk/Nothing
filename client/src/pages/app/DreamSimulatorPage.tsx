import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Check, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';
import { useCalculations } from '../../hooks/useCalculations';
import { useBackendSync } from '../../hooks/useBackendSync';
import { simulatorService } from '../../services/plannerService';
import { calculateHarvestPlan, formatDisplayDate, formatINR, toAcres } from '../../utils/calculations';

export const DreamSimulatorPage: React.FC = () => {
  const { dataset, primaryGoal, actualExpenses, calculations: baseline } = useCalculations();
  const sessionMode = useAppStore((s) => s.sessionMode);
  const { refreshDashboard } = useBackendSync();
  const updateFarmPlan = useAppStore((s) => s.updateFarmPlan);
  const { farmPlan } = dataset;

  const landAcres = toAcres(farmPlan.landSize, farmPlan.landUnit);

  const [simYieldPerAcre, setSimYieldPerAcre] = useState(farmPlan.expectedYieldPerAcre);
  const [simPrice, setSimPrice] = useState(farmPlan.expectedSellingPrice);
  const [simRemainingCost, setSimRemainingCost] = useState(farmPlan.estimatedRemainingExpenses);
  const [simHousehold, setSimHousehold] = useState(farmPlan.householdExpenses);
  const [simLoans, setSimLoans] = useState(farmPlan.loanRepayments);
  const [simEmergency, setSimEmergency] = useState(farmPlan.emergencyReserve);
  const [simPaymentDate, setSimPaymentDate] = useState(farmPlan.expectedPaymentDate);
  const [activePreset, setActivePreset] = useState<string>('Current Plan');
  const [appliedBanner, setAppliedBanner] = useState(false);

  const simulated = calculateHarvestPlan({
    landArea: landAcres,
    expectedYieldPerAcre: simYieldPerAcre,
    expectedSellingPrice: simPrice,
    actualExpenses,
    estimatedRemainingExpenses: simRemainingCost,
    householdExpenses: simHousehold,
    loanRepayments: simLoans,
    emergencyReserve: simEmergency,
    targetAmount: primaryGoal ? primaryGoal.targetAmount : 0,
    actualSavings: primaryGoal ? primaryGoal.actualSavings : 0,
    expectedPaymentDate: simPaymentDate,
    goalDeadline: primaryGoal?.deadline,
  });

  const resetScenario = () => {
    setSimYieldPerAcre(farmPlan.expectedYieldPerAcre);
    setSimPrice(farmPlan.expectedSellingPrice);
    setSimRemainingCost(farmPlan.estimatedRemainingExpenses);
    setSimHousehold(farmPlan.householdExpenses);
    setSimLoans(farmPlan.loanRepayments);
    setSimEmergency(farmPlan.emergencyReserve);
    setSimPaymentDate(farmPlan.expectedPaymentDate);
    setActivePreset('Current Plan');
    setAppliedBanner(false);
  };

  const applyPreset = (preset: string) => {
    resetScenario();
    setActivePreset(preset);
    if (preset === 'Lower Market Price') {
      setSimPrice(Math.max(0, Math.round(farmPlan.expectedSellingPrice * 0.8333 / 50) * 50));
    } else if (preset === 'Lower Crop Yield') {
      setSimYieldPerAcre(Number((farmPlan.expectedYieldPerAcre * 0.8).toFixed(1)));
    } else if (preset === 'Higher Cultivation Cost') {
      setSimRemainingCost(farmPlan.estimatedRemainingExpenses + 6000);
    } else if (preset === 'Delayed Payment') {
      const baseDate = new Date(`${farmPlan.expectedPaymentDate}T00:00:00`);
      if (!Number.isNaN(baseDate.getTime())) {
        baseDate.setDate(baseDate.getDate() + 25);
        setSimPaymentDate(baseDate.toISOString().slice(0, 10));
      }
    }
  };

  const handleApplyToPlan = async () => {
    if (sessionMode === 'user') {
      await simulatorService.apply({
        seasonId: dataset.activeSeasonId,
        expectedYieldPerAcre: simYieldPerAcre,
        expectedPricePerQuintal: simPrice,
        estimatedRemainingExpenses: simRemainingCost,
        householdExpenses: simHousehold,
        loanRepayment: simLoans,
        emergencyReserve: simEmergency,
        expectedPaymentDate: simPaymentDate,
      });
      await refreshDashboard();
    } else {
      updateFarmPlan({
        expectedYieldPerAcre: simYieldPerAcre,
        expectedSellingPrice: simPrice,
        estimatedRemainingExpenses: simRemainingCost,
        householdExpenses: simHousehold,
        loanRepayments: simLoans,
        emergencyReserve: simEmergency,
        expectedPaymentDate: simPaymentDate,
      });
    }
    setAppliedBanner(true);
    setTimeout(() => setAppliedBanner(false), 3500);
  };

  return (
    <div className="space-y-6">
      <PageMeta title="Dream Impact Simulator — FasalSapna" />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
            Dream Impact Simulator
          </h1>
          <p className="mt-1 text-base text-ink-secondary">
            Test &ldquo;what-if&rdquo; scenarios safely. Your active farm plan stays unchanged until
            you click Apply Scenario.
          </p>
        </div>
      </div>

      {/* Scenario Presets */}
      <div className="flex flex-wrap gap-2">
        {[
          'Current Plan',
          'Lower Market Price',
          'Lower Crop Yield',
          'Higher Cultivation Cost',
          'Delayed Payment',
        ].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => applyPreset(preset)}
            className={`min-h-[42px] rounded-md border px-4 py-2 text-xs font-semibold transition-colors ${
              activePreset === preset
                ? 'border-forest bg-forest text-white'
                : 'border-border bg-white text-ink hover:bg-sage/50'
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      {appliedBanner && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-status-success/30 bg-sage p-4 text-sm font-medium text-forest-deep"
        >
          <CheckCircle2 className="h-5 w-5 text-status-success" />
          <span>Simulated values have been applied to your active farm plan.</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-5 rounded-xl border border-border bg-white p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold text-ink">Adjust Variables</h2>

          <div>
            <div className="flex justify-between text-sm font-semibold text-ink">
              <label htmlFor="sim-price">Selling Price (₹ / qtl)</label>
              <span className="text-forest">{formatINR(simPrice)}</span>
            </div>
            <input
              id="sim-price"
              type="range"
              min={1000}
              max={4000}
              step={50}
              value={Math.min(4000, Math.max(1000, simPrice))}
              onChange={(e) => setSimPrice(Number(e.target.value))}
              className="fs-slider mt-2 w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm font-semibold text-ink">
              <label htmlFor="sim-yield">Expected Yield (qtl / acre)</label>
              <span className="text-forest">
                {simYieldPerAcre} qtl/acre ({simulated.expectedTotalYield} qtl total)
              </span>
            </div>
            <input
              id="sim-yield"
              type="range"
              min={2}
              max={30}
              step={0.5}
              value={Math.min(30, Math.max(2, simYieldPerAcre))}
              onChange={(e) => setSimYieldPerAcre(Number(e.target.value))}
              className="fs-slider mt-2 w-full"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
            <div>
              <label htmlFor="sim-rem-cost" className="block text-xs font-semibold text-ink">
                Remaining Cultivation Cost (₹)
              </label>
              <input
                id="sim-rem-cost"
                type="number"
                min={0}
                step={500}
                value={simRemainingCost}
                onChange={(e) => setSimRemainingCost(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[44px] rounded-md border border-border bg-cream/40 px-3 text-sm font-semibold text-ink"
              />
            </div>

            <div>
              <label htmlFor="sim-household" className="block text-xs font-semibold text-ink">
                Household Expenses (₹)
              </label>
              <input
                id="sim-household"
                type="number"
                min={0}
                step={500}
                value={simHousehold}
                onChange={(e) => setSimHousehold(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[44px] rounded-md border border-border bg-cream/40 px-3 text-sm font-semibold text-ink"
              />
            </div>

            <div>
              <label htmlFor="sim-loans" className="block text-xs font-semibold text-ink">
                Loan Repayments (₹)
              </label>
              <input
                id="sim-loans"
                type="number"
                min={0}
                step={500}
                value={simLoans}
                onChange={(e) => setSimLoans(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[44px] rounded-md border border-border bg-cream/40 px-3 text-sm font-semibold text-ink"
              />
            </div>

            <div>
              <label htmlFor="sim-emergency" className="block text-xs font-semibold text-ink">
                Emergency Reserve (₹)
              </label>
              <input
                id="sim-emergency"
                type="number"
                min={0}
                step={500}
                value={simEmergency}
                onChange={(e) => setSimEmergency(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full min-h-[44px] rounded-md border border-border bg-cream/40 px-3 text-sm font-semibold text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="sim-paydate" className="block text-xs font-semibold text-ink">
                Expected Payment Date
              </label>
              <input
                id="sim-paydate"
                type="date"
                value={simPaymentDate}
                onChange={(e) => setSimPaymentDate(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-md border border-border bg-cream/40 px-3 text-sm font-semibold text-ink"
              />
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-border bg-white p-6">
            <h2 className="font-heading text-lg font-bold text-ink">
              Original Plan vs. Simulated Plan
            </h2>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-ink-secondary">
                  <tr>
                    <th className="py-3 pr-4">Metric</th>
                    <th className="py-3 px-4 text-right">Original</th>
                    <th className="py-3 pl-4 text-right">Simulated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-3.5 pr-4 text-ink-secondary">Expected Revenue</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-ink">
                      {formatINR(baseline.expectedRevenue)}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-heading font-bold text-ink">
                      {formatINR(simulated.expectedRevenue)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-ink-secondary">Expected Farm Profit</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-ink">
                      {formatINR(baseline.expectedProfit)}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-heading font-bold text-ink">
                      {formatINR(simulated.expectedProfit)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-ink-secondary">Projected Goal Contribution</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-forest">
                      {formatINR(baseline.availableForGoal)}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-heading font-bold text-forest">
                      {formatINR(simulated.availableForGoal)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-ink-secondary">Goal Funding Gap</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-ink">
                      {formatINR(baseline.fundingGap)}
                    </td>
                    <td
                      className={`py-3.5 pl-4 text-right font-heading font-bold ${
                        simulated.fundingGap > 0 ? 'text-status-warning' : 'text-status-success'
                      }`}
                    >
                      {formatINR(simulated.fundingGap)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 text-ink-secondary">Payment vs. Deadline</td>
                    <td className="py-3.5 px-4 text-right text-ink">
                      {formatDisplayDate(farmPlan.expectedPaymentDate)}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-semibold text-ink">
                      {formatDisplayDate(simPaymentDate)}
                      {simulated.deadlineMismatchDays !== null && (
                        <span
                          className={`ml-1.5 text-xs ${
                            simulated.isPaymentAfterDeadline
                              ? 'text-status-warning'
                              : 'text-status-success'
                          }`}
                        >
                          ({simulated.isPaymentAfterDeadline
                            ? `${simulated.deadlineMismatchDays}d late`
                            : `${Math.abs(simulated.deadlineMismatchDays)}d early`})
                        </span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {primaryGoal && (
              <div
                className={`mt-5 flex items-start gap-3 rounded-lg border p-4 text-sm ${
                  simulated.fundingGap > 0 || simulated.isPaymentAfterDeadline
                    ? 'border-status-warning/40 bg-harvest/15 text-forest-deep'
                    : 'border-status-success/30 bg-sage/60 text-forest-deep'
                }`}
              >
                {simulated.fundingGap > 0 || simulated.isPaymentAfterDeadline ? (
                  <AlertTriangle className="h-5 w-5 shrink-0 text-status-warning mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-status-success mt-0.5" />
                )}
                <p>
                  Under this simulated scenario, your projected contribution for{' '}
                  <strong>{primaryGoal.title}</strong> is{' '}
                  <strong>{formatINR(simulated.availableForGoal)}</strong>
                  {simulated.fundingGap > 0
                    ? ` — leaving a ${formatINR(simulated.fundingGap)} funding gap.`
                    : ' — covering your remaining target.'}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={resetScenario}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Scenario
            </button>
            <button
              type="button"
              onClick={handleApplyToPlan}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
            >
              <Check className="h-4 w-4" />
              Apply Scenario
            </button>
            <Link
              to="/app/saathi"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-forest bg-sage/60 px-5 py-2.5 text-sm font-semibold text-forest hover:bg-sage"
            >
              <Sparkles className="h-4 w-4" />
              Review Planning Insights
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
