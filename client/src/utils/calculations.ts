import type { PlanningCalculationInput, PlanningCalculationResult, BuyerOffer } from '../types';

/**
 * Safely converts any numeric input to a non-negative finite number.
 */
export function safeNonNegative(value: number | undefined | null): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

/**
 * Converts land size in local units to acres for yield calculation when needed.
 * Standard Bihar reference: 1 Bigha ≈ 0.625 acres (20 kattha), 1 Hectare ≈ 2.471 acres.
 */
export function toAcres(landSize: number, unit: 'acres' | 'bigha' | 'hectares' = 'acres'): number {
  const size = safeNonNegative(landSize);
  if (unit === 'bigha') return size * 0.625;
  if (unit === 'hectares') return size * 2.47105;
  return size;
}

/**
 * Computes the difference in calendar days between paymentDate and deadlineDate.
 * Positive result means payment arrives AFTER the goal deadline (a timing mismatch).
 */
export function calculateDeadlineMismatchDays(
  expectedPaymentDate?: string,
  goalDeadline?: string
): number | null {
  if (!expectedPaymentDate || !goalDeadline) return null;
  const payTime = Date.parse(expectedPaymentDate);
  const dueTime = Date.parse(goalDeadline);
  if (Number.isNaN(payTime) || Number.isNaN(dueTime)) return null;
  const diffMs = payTime - dueTime;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Core deterministic financial calculation engine for FasalSapna.
 * All public simulators, dashboard cards, Reverse Crop Planner, and Dream Simulator
 * must use this single source of truth.
 */
export function calculateHarvestPlan(
  input: PlanningCalculationInput
): PlanningCalculationResult {
  const landArea = safeNonNegative(input.landArea);
  const expectedYieldPerAcre = safeNonNegative(input.expectedYieldPerAcre);
  const expectedSellingPrice = safeNonNegative(input.expectedSellingPrice);
  const actualExpenses = safeNonNegative(input.actualExpenses);
  const estimatedRemainingExpenses = safeNonNegative(input.estimatedRemainingExpenses);
  const householdExpenses = safeNonNegative(input.householdExpenses);
  const loanRepayments = safeNonNegative(input.loanRepayments);
  const emergencyReserve = safeNonNegative(input.emergencyReserve);
  const targetAmount = safeNonNegative(input.targetAmount);
  const actualSavings = safeNonNegative(input.actualSavings);

  const expectedTotalYield = Number((landArea * expectedYieldPerAcre).toFixed(2));
  const expectedRevenue = Math.round(expectedTotalYield * expectedSellingPrice);
  const estimatedCultivationCost = Math.round(actualExpenses + estimatedRemainingExpenses);
  const expectedProfit = Math.round(expectedRevenue - estimatedCultivationCost);

  const financialObligations = Math.round(
    householdExpenses + loanRepayments + emergencyReserve
  );
  const disposableIncome = Math.round(expectedProfit - financialObligations);
  const availableForGoal = Math.max(0, disposableIncome);

  const remainingGoal = Math.max(0, Math.round(targetAmount - actualSavings));
  const fundingGap = Math.max(0, Math.round(remainingGoal - availableForGoal));

  const actualCoveragePercent =
    targetAmount > 0 ? Math.min(100, Math.round((actualSavings / targetAmount) * 100)) : 0;

  const projectedCoveragePercent =
    targetAmount > 0
      ? Math.min(100, Math.round(((actualSavings + availableForGoal) / targetAmount) * 100))
      : 100;

  const requiredRevenue = Math.round(
    estimatedCultivationCost + financialObligations + remainingGoal
  );

  const requiredSellingPrice =
    expectedTotalYield > 0 ? Math.ceil(requiredRevenue / expectedTotalYield) : 0;

  const requiredProductionQuintals =
    expectedSellingPrice > 0
      ? Number((requiredRevenue / expectedSellingPrice).toFixed(1))
      : 0;

  const deadlineMismatchDays = calculateDeadlineMismatchDays(
    input.expectedPaymentDate,
    input.goalDeadline
  );
  const isPaymentAfterDeadline =
    deadlineMismatchDays !== null && deadlineMismatchDays > 0;

  return {
    expectedTotalYield,
    expectedRevenue,
    actualExpenses,
    estimatedRemainingExpenses,
    estimatedCultivationCost,
    expectedProfit,
    financialObligations,
    disposableIncome,
    availableForGoal,
    remainingGoal,
    fundingGap,
    projectedCoveragePercent,
    actualCoveragePercent,
    requiredRevenue,
    requiredSellingPrice,
    requiredProductionQuintals,
    deadlineMismatchDays,
    isPaymentAfterDeadline,
  };
}

/**
 * Calculates net selling income for a buyer offer.
 */
export function calculateBuyerNetIncome(offer: BuyerOffer): {
  grossRevenue: number;
  totalSellingCosts: number;
  netSellingIncome: number;
  effectivePricePerQuintal: number;
} {
  const price = safeNonNegative(offer.pricePerQuintal);
  const qty = safeNonNegative(offer.quantityQuintals);
  const transport = safeNonNegative(offer.transportCost);
  const other = safeNonNegative(offer.otherSellingExpenses);

  const grossRevenue = Math.round(price * qty);
  const totalSellingCosts = Math.round(transport + other);
  const netSellingIncome = Math.round(grossRevenue - totalSellingCosts);
  const effectivePricePerQuintal = qty > 0 ? Math.round(netSellingIncome / qty) : 0;

  return {
    grossRevenue,
    totalSellingCosts,
    netSellingIncome,
    effectivePricePerQuintal,
  };
}

/**
 * Formats a number in Indian Rupee notation (e.g., ₹30,000).
 */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const formatted = Math.abs(rounded).toLocaleString('en-IN');
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a readable Indian date (e.g., 15 May 2027).
 */
export function formatDisplayDate(isoDate?: string): string {
  if (!isoDate) return 'Not set';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
