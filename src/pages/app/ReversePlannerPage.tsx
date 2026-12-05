import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useCalculations } from '../../hooks/useCalculations';
import { formatINR } from '../../utils/calculations';

export const ReversePlannerPage: React.FC = () => {
  const { dataset, primaryGoal, calculations } = useCalculations();
  const { farmPlan } = dataset;

  const isPriceMet = farmPlan.expectedSellingPrice >= calculations.requiredSellingPrice;

  return (
    <div className="space-y-6">
      <PageMeta title="Reverse Crop Planner — FasalSapna" />

      <div>
        <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
          Reverse Crop Planner
        </h1>
        <p className="mt-1 text-base text-ink-secondary">
          Work backwards from your personal dream to see the exact harvest revenue and selling
          price needed.
        </p>
      </div>

      {/* Visual Flow */}
      <div className="rounded-xl border border-border bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-border bg-cream/60 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              1. Personal Goal
            </span>
            <p className="mt-1 font-heading text-xl font-bold text-ink">
              {formatINR(calculations.remainingGoal)}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              {primaryGoal ? primaryGoal.title : 'No active goal'} (remaining)
            </p>
          </div>

          <div className="rounded-lg border border-border bg-cream/60 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              2. Required Farm Profit
            </span>
            <p className="mt-1 font-heading text-xl font-bold text-ink">
              {formatINR(calculations.remainingGoal + calculations.financialObligations)}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Goal + {formatINR(calculations.financialObligations)} obligations
            </p>
          </div>

          <div className="rounded-lg border border-border bg-sage/60 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              3. Required Harvest Revenue
            </span>
            <p className="mt-1 font-heading text-xl font-bold text-forest">
              {formatINR(calculations.requiredRevenue)}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Includes {formatINR(calculations.estimatedCultivationCost)} cultivation
            </p>
          </div>

          <div className="rounded-lg bg-forest p-4 text-white">
            <span className="text-xs font-semibold uppercase tracking-wider text-harvest">
              4. Required Selling Price
            </span>
            <p className="mt-1 font-heading text-2xl font-bold">
              {formatINR(calculations.requiredSellingPrice)} / qtl
            </p>
            <p className="mt-1 text-xs text-cream/80">
              Across {calculations.expectedTotalYield} quintals
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold text-ink">
            What Your Plan Needs vs. Current Expectation
          </h2>
          <dl className="divide-y divide-border text-sm">
            <div className="flex justify-between py-3">
              <dt className="text-ink-secondary">Required Harvest Revenue</dt>
              <dd className="font-heading font-bold text-ink">
                {formatINR(calculations.requiredRevenue)}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-ink-secondary">Current Expected Revenue</dt>
              <dd className="font-heading font-bold text-ink">
                {formatINR(calculations.expectedRevenue)}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-ink-secondary">Required Selling Price</dt>
              <dd className="font-heading font-bold text-forest">
                {formatINR(calculations.requiredSellingPrice)} / quintal
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-ink-secondary">Your Expected Selling Price</dt>
              <dd className="font-heading font-bold text-ink">
                {formatINR(farmPlan.expectedSellingPrice)} / quintal
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-ink-secondary">Required Production (at current price)</dt>
              <dd className="font-heading font-bold text-ink">
                {calculations.requiredProductionQuintals} quintals
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-ink-secondary">Estimated Financial Shortfall</dt>
              <dd
                className={`font-heading font-bold ${
                  calculations.fundingGap > 0 ? 'text-status-warning' : 'text-status-success'
                }`}
              >
                {formatINR(calculations.fundingGap)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-ink">Plain-Language Summary</h2>
            <div
              className={`mt-4 flex items-start gap-3 rounded-lg border p-4 text-sm leading-relaxed ${
                isPriceMet && calculations.fundingGap === 0
                  ? 'border-status-success/30 bg-sage/60 text-forest-deep'
                  : 'border-status-warning/40 bg-harvest/15 text-forest-deep'
              }`}
            >
              {isPriceMet && calculations.fundingGap === 0 ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-status-success mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 shrink-0 text-status-warning mt-0.5" />
              )}
              <p>
                To cover your {formatINR(calculations.estimatedCultivationCost)} cultivation costs,{' '}
                {formatINR(calculations.financialObligations)} family obligations, and{' '}
                {formatINR(calculations.remainingGoal)} remaining goal, your{' '}
                {calculations.expectedTotalYield} quintals of {farmPlan.crop} need to sell for at
                least <strong>{formatINR(calculations.requiredSellingPrice)} per quintal</strong>.{' '}
                {calculations.fundingGap > 0
                  ? `At your current estimate of ${formatINR(farmPlan.expectedSellingPrice)}/quintal, there is a shortfall of ${formatINR(calculations.fundingGap)}.`
                  : `Your current expected price of ${formatINR(farmPlan.expectedSellingPrice)}/quintal meets this requirement.`}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/app/simulator"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
            >
              Test Scenarios in Dream Simulator
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/app/buyers"
              className="inline-flex min-h-[48px] items-center rounded-md border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
            >
              Compare Buyer Offers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
