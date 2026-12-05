import React from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  SlidersHorizontal,
  Target,
  Scale,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useCalculations } from '../../hooks/useCalculations';
import { formatDisplayDate, formatINR } from '../../utils/calculations';

export const DashboardPage: React.FC = () => {
  const {
    dataset,
    primaryGoal,
    actualExpenses,
    remainingBudget,
    calculations,
  } = useCalculations();

  const { profile, farmPlan, expenses } = dataset;
  const firstName = (profile.name || 'Farmer').split(' ')[0];
  const recentExpenses = [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  const insights: string[] = [];
  if (primaryGoal) {
    if (calculations.fundingGap > 0) {
      insights.push(
        `Your current plan has a ${formatINR(calculations.fundingGap)} funding gap for "${primaryGoal.title}". Reaching ${formatINR(calculations.requiredSellingPrice)}/quintal would close this gap.`
      );
    } else {
      insights.push(
        `Your projected available income (${formatINR(calculations.availableForGoal)}) covers your remaining "${primaryGoal.title}" target (${formatINR(calculations.remainingGoal)}).`
      );
    }
    if (calculations.isPaymentAfterDeadline && calculations.deadlineMismatchDays !== null) {
      insights.push(
        `Timing mismatch: Your expected harvest payment (${formatDisplayDate(farmPlan.expectedPaymentDate)}) arrives ${calculations.deadlineMismatchDays} days after your goal deadline (${formatDisplayDate(primaryGoal.deadline)}).`
      );
    }
  } else {
    insights.push(
      'You have not set a primary personal goal yet. Visit My Sapna to connect your harvest income to a family milestone.'
    );
  }
  if (remainingBudget < 0) {
    insights.push(
      `Recorded Digital Khata expenses (${formatINR(actualExpenses)}) exceed your initial budget by ${formatINR(Math.abs(remainingBudget))}.`
    );
  } else {
    insights.push(
      `You have ${formatINR(remainingBudget)} remaining in your seasonal cultivation budget (${formatINR(actualExpenses)} spent so far).`
    );
  }

  return (
    <div className="space-y-8 font-sans">
      <PageMeta title="Overview — FasalSapna" />

      {/* 1. Personal Greeting & Current Farming Season */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
            Namaste, {firstName}!
          </h1>
          <p className="mt-1 text-base text-muted">
            {farmPlan.crop} ({farmPlan.season}) • {farmPlan.landSize} {farmPlan.landUnit} •{' '}
            {profile.district}, {profile.state}
          </p>
        </div>
        <Link
          to="/app/khata"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-darkforest px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-forest self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Expense</span>
        </Link>
      </div>

      {/* 2. Large Personal Dream Card (White surface, thin border, 12px radius) */}
      <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              My Sapna
            </span>
            <h2 className="mt-1 text-xl font-bold text-charcoal sm:text-2xl">
              {primaryGoal ? primaryGoal.title : 'No Primary Goal Set'}
            </h2>
          </div>

          {primaryGoal ? (
            <div className="text-left sm:text-right">
              <span className="text-xs text-muted block">Target Amount</span>
              <span className="text-2xl font-bold text-charcoal">
                {formatINR(primaryGoal.targetAmount)}
              </span>
            </div>
          ) : (
            <Link
              to="/app/dreams"
              className="inline-flex min-h-[44px] items-center rounded-md bg-darkforest px-4 py-2 text-sm font-semibold text-ivory"
            >
              Set My Dream Goal
            </Link>
          )}
        </div>

        {primaryGoal && (
          <>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted">Actual Savings (Recorded)</p>
                <p className="mt-1 text-2xl font-bold text-charcoal sm:text-3xl">
                  {formatINR(primaryGoal.actualSavings)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Projected Harvest Contribution</p>
                <p className="mt-1 text-2xl font-bold text-forest sm:text-3xl">
                  {formatINR(calculations.availableForGoal)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Funding Gap</p>
                <p
                  className={`mt-1 text-2xl font-bold sm:text-3xl ${
                    calculations.fundingGap > 0 ? 'text-status-warning' : 'text-charcoal'
                  }`}
                >
                  {formatINR(calculations.fundingGap)}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-border pt-5">
              <div>
                <div className="flex justify-between text-xs text-muted">
                  <span>Actual Savings Progress</span>
                  <span className="font-semibold text-charcoal">
                    {calculations.actualCoveragePercent}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-charcoal transition-all duration-300"
                    style={{ width: `${calculations.actualCoveragePercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-muted">
                  <span>Projected Harvest + Actual Coverage</span>
                  <span className="font-semibold text-forest">
                    {calculations.projectedCoveragePercent}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-forest transition-all duration-300"
                    style={{ width: `${calculations.projectedCoveragePercent}%` }}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* 3. Four Essential Financial Metrics */}
      <section aria-label="Financial Metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-white p-5">
            <p className="text-xs font-medium text-muted">Expected Harvest Revenue</p>
            <p className="mt-1.5 text-2xl font-bold text-charcoal">
              {formatINR(calculations.expectedRevenue)}
            </p>
            <p className="mt-1 text-xs text-muted">
              {calculations.expectedTotalYield} qtl × {formatINR(farmPlan.expectedSellingPrice)}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-white p-5">
            <p className="text-xs font-medium text-muted">Estimated Cultivation Cost</p>
            <p className="mt-1.5 text-2xl font-bold text-charcoal">
              {formatINR(calculations.estimatedCultivationCost)}
            </p>
            <p className="mt-1 text-xs text-muted">
              {formatINR(actualExpenses)} spent + {formatINR(farmPlan.estimatedRemainingExpenses)} est.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-white p-5">
            <p className="text-xs font-medium text-muted">Expected Farm Profit</p>
            <p className="mt-1.5 text-2xl font-bold text-forest">
              {formatINR(calculations.expectedProfit)}
            </p>
            <p className="mt-1 text-xs text-muted">Revenue minus cultivation cost</p>
          </div>

          <div className="rounded-xl border border-border bg-white p-5">
            <p className="text-xs font-medium text-muted">Remaining Budget</p>
            <p
              className={`mt-1.5 text-2xl font-bold ${
                remainingBudget < 0 ? 'text-status-error' : 'text-charcoal'
              }`}
            >
              {formatINR(remainingBudget)}
            </p>
            <p className="mt-1 text-xs text-muted">
              Of {formatINR(farmPlan.availableBudget)} planned budget
            </p>
          </div>
        </div>
      </section>

      {/* 4. Important Financial Deadlines & Next Recommended Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-xl border border-border bg-white p-6">
          <h2 className="text-base font-bold text-charcoal">Important Deadlines</h2>
          <div className="mt-4 divide-y divide-border text-sm">
            <div className="flex items-center justify-between py-3">
              <span className="text-muted">Personal Goal Deadline</span>
              <span className="font-semibold text-charcoal">
                {primaryGoal ? formatDisplayDate(primaryGoal.deadline) : 'Not set'}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-muted">Expected Harvest Payment</span>
              <span className="font-semibold text-charcoal">
                {formatDisplayDate(farmPlan.expectedPaymentDate)}
              </span>
            </div>
          </div>

          {primaryGoal && calculations.deadlineMismatchDays !== null && (
            <div
              className={`mt-4 flex items-start gap-3 rounded-lg border p-3.5 text-sm ${
                calculations.isPaymentAfterDeadline
                  ? 'border-status-warning/40 bg-ivory text-charcoal'
                  : 'border-border bg-ivory text-charcoal'
              }`}
            >
              {calculations.isPaymentAfterDeadline ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-status-warning mt-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-forest mt-0.5" />
              )}
              <p>
                {calculations.isPaymentAfterDeadline ? (
                  <>
                    <strong>Timing Mismatch ({calculations.deadlineMismatchDays} days):</strong>{' '}
                    Expected payment arrives after your goal deadline.
                  </>
                ) : (
                  <>
                    <strong>On Time:</strong> Payment arrives{' '}
                    {Math.abs(calculations.deadlineMismatchDays)} days before your goal deadline.
                  </>
                )}
              </p>
            </div>
          )}
        </section>

        <section className="lg:col-span-6 rounded-xl border border-border bg-white p-6">
          <h2 className="text-base font-bold text-charcoal">Next Recommended Actions</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              to="/app/simulator"
              className="flex min-h-[48px] items-center justify-between rounded-lg border border-border px-4 py-3 text-sm font-medium text-charcoal hover:border-charcoal"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-forest" />
                Simulate Harvest
              </span>
              <ArrowRight className="h-4 w-4 text-muted" />
            </Link>
            <Link
              to="/app/dreams"
              className="flex min-h-[48px] items-center justify-between rounded-lg border border-border px-4 py-3 text-sm font-medium text-charcoal hover:border-charcoal"
            >
              <span className="flex items-center gap-2">
                <Target className="h-4 w-4 text-forest" />
                Update My Goal
              </span>
              <ArrowRight className="h-4 w-4 text-muted" />
            </Link>
            <Link
              to="/app/buyers"
              className="flex min-h-[48px] items-center justify-between rounded-lg border border-border px-4 py-3 text-sm font-medium text-charcoal hover:border-charcoal"
            >
              <span className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-forest" />
                Compare Buyers
              </span>
              <ArrowRight className="h-4 w-4 text-muted" />
            </Link>
            <Link
              to="/app/planner"
              className="flex min-h-[48px] items-center justify-between rounded-lg border border-border px-4 py-3 text-sm font-medium text-charcoal hover:border-charcoal"
            >
              <span className="flex items-center gap-2">
                <ArrowRight className="h-4 w-4 text-forest" />
                Reverse Planner
              </span>
              <ArrowRight className="h-4 w-4 text-muted" />
            </Link>
          </div>
        </section>
      </div>

      {/* 5. Recent Expenses & Planning Insights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-xl border border-border bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-charcoal">Recent Expenses</h2>
            <Link to="/app/khata" className="text-sm font-semibold text-forest hover:underline">
              View All
            </Link>
          </div>

          {recentExpenses.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              No cultivation expenses recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {recentExpenses.map((exp) => (
                <div key={exp.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-charcoal">{exp.category}</p>
                    <p className="text-xs text-muted">
                      {exp.note || 'Cultivation expense'} • {formatDisplayDate(exp.date)}
                    </p>
                  </div>
                  <span className="text-base font-bold text-charcoal">
                    {formatINR(exp.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 rounded-xl border border-border bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-charcoal">Planning Insights</h2>
            <span className="text-xs text-muted">Calculated locally</span>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
            {insights.map((text, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
