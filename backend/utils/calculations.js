import { diffCalendarDays } from './dateUtils.js';

export function toNonNegativeNumber(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

export function toPaise(rupees) {
  return Math.round(toNonNegativeNumber(rupees) * 100);
}

export function fromPaise(paise) {
  if (typeof paise !== 'number' || !Number.isFinite(paise)) return 0;
  return Math.round(paise) / 100;
}

/**
 * Converts land area to acres.
 * Bigha requires an explicit local conversion factor (acres per bigha).
 */
export function convertLandToAcres(landArea, landUnit = 'acres', bighaConversionFactor) {
  const area = toNonNegativeNumber(landArea);
  if (area <= 0) return 0;
  if (landUnit === 'hectares') {
    return Number((area * 2.47105).toFixed(4));
  }
  if (landUnit === 'bigha') {
    if (
      typeof bighaConversionFactor !== 'number' ||
      !Number.isFinite(bighaConversionFactor) ||
      bighaConversionFactor <= 0
    ) {
      return null;
    }
    return Number((area * bighaConversionFactor).toFixed(4));
  }
  return Number(area.toFixed(4));
}

/**
 * Deterministic financial & livelihood calculation engine.
 * Uses integer paise internally for currency precision and never returns Infinity or NaN.
 */
export function calculateHarvestPlan(input = {}) {
  const landAreaAcres = toNonNegativeNumber(input.landAreaAcres);
  const expectedYieldPerAcre = toNonNegativeNumber(input.expectedYieldPerAcre);
  const expectedPricePerQuintal = toNonNegativeNumber(input.expectedPricePerQuintal);

  const actualExpensesPaise = toPaise(input.actualExpenses);
  const estimatedRemainingPaise = toPaise(input.estimatedRemainingExpenses);
  const householdPaise = toPaise(input.householdExpenses);
  const loanRepaymentPaise = toPaise(input.loanRepayment);
  const emergencyReservePaise = toPaise(input.emergencyReserve);

  const hasGoal = Boolean(input.hasGoal ?? (toNonNegativeNumber(input.targetAmount) > 0));
  const targetAmountPaise = hasGoal ? toPaise(input.targetAmount) : 0;
  const actualSavingsPaise = hasGoal ? toPaise(input.actualSavings) : 0;

  // Yield & Revenue
  const expectedTotalYield = Number((landAreaAcres * expectedYieldPerAcre).toFixed(2));
  const expectedRevenuePaise = Math.round(expectedTotalYield * toPaise(expectedPricePerQuintal));

  // Cultivation Cost & Profit
  const estimatedTotalCultivationCostPaise = actualExpensesPaise + estimatedRemainingPaise;
  const expectedFarmProfitPaise = expectedRevenuePaise - estimatedTotalCultivationCostPaise;

  // Obligations & Disposable Income
  const financialObligationsPaise = householdPaise + loanRepaymentPaise + emergencyReservePaise;
  const disposableIncomePaise = expectedFarmProfitPaise - financialObligationsPaise;
  const availableForGoalPaise = Math.max(0, disposableIncomePaise);
  const obligationShortfallPaise = Math.max(0, -disposableIncomePaise);

  // Goal Gap & Surplus
  const remainingGoalAmountPaise = Math.max(0, targetAmountPaise - actualSavingsPaise);
  const fundingGapPaise = Math.max(0, remainingGoalAmountPaise - availableForGoalPaise);
  const projectedSurplusPaise = Math.max(0, availableForGoalPaise - remainingGoalAmountPaise);

  // Coverage (capped at 100%)
  const actualCoveragePercent =
    targetAmountPaise > 0
      ? Math.min(100, Math.round((actualSavingsPaise / targetAmountPaise) * 100))
      : 0;

  const projectedGoalCoveragePercent =
    targetAmountPaise > 0
      ? Math.min(
          100,
          Math.round(((actualSavingsPaise + availableForGoalPaise) / targetAmountPaise) * 100)
        )
      : hasGoal
      ? 100
      : 0;

  // Reverse Planning
  const requiredHarvestRevenuePaise =
    estimatedTotalCultivationCostPaise + financialObligationsPaise + remainingGoalAmountPaise;

  let requiredSellingPrice = null;
  let requiredSellingPriceReason = null;
  if (expectedTotalYield > 0) {
    requiredSellingPrice = Math.ceil(fromPaise(requiredHarvestRevenuePaise) / expectedTotalYield);
  } else {
    requiredSellingPriceReason = 'Expected total yield must be greater than zero to calculate required selling price.';
  }

  let requiredTotalYield = null;
  let requiredTotalYieldReason = null;
  if (expectedPricePerQuintal > 0) {
    requiredTotalYield = Number(
      (fromPaise(requiredHarvestRevenuePaise) / expectedPricePerQuintal).toFixed(2)
    );
  } else {
    requiredTotalYieldReason = 'Expected selling price must be greater than zero to calculate required yield.';
  }

  return {
    landAreaAcres,
    expectedYieldPerAcre,
    expectedTotalYield,
    expectedPricePerQuintal,
    expectedRevenue: Math.round(fromPaise(expectedRevenuePaise)),
    actualExpenses: Math.round(fromPaise(actualExpensesPaise)),
    estimatedRemainingExpenses: Math.round(fromPaise(estimatedRemainingPaise)),
    estimatedTotalCultivationCost: Math.round(fromPaise(estimatedTotalCultivationCostPaise)),
    expectedFarmProfit: Math.round(fromPaise(expectedFarmProfitPaise)),
    householdExpenses: Math.round(fromPaise(householdPaise)),
    loanRepayment: Math.round(fromPaise(loanRepaymentPaise)),
    emergencyReserve: Math.round(fromPaise(emergencyReservePaise)),
    financialObligations: Math.round(fromPaise(financialObligationsPaise)),
    disposableIncome: Math.round(fromPaise(disposableIncomePaise)),
    availableForGoal: Math.round(fromPaise(availableForGoalPaise)),
    obligationShortfall: Math.round(fromPaise(obligationShortfallPaise)),
    hasGoal,
    targetAmount: Math.round(fromPaise(targetAmountPaise)),
    actualSavings: Math.round(fromPaise(actualSavingsPaise)),
    remainingGoalAmount: Math.round(fromPaise(remainingGoalAmountPaise)),
    fundingGap: Math.round(fromPaise(fundingGapPaise)),
    projectedSurplus: Math.round(fromPaise(projectedSurplusPaise)),
    actualCoveragePercent,
    projectedGoalCoveragePercent,
    requiredHarvestRevenue: Math.round(fromPaise(requiredHarvestRevenuePaise)),
    requiredSellingPrice,
    requiredSellingPriceReason,
    requiredTotalYield,
    requiredTotalYieldReason,
    assumptions: [
      'Estimated cultivation cost combines actual recorded expenses and farmer-estimated remaining expenses.',
      'Financial obligations include household expenses, loan repayments, and emergency reserves.',
      'Loan principal repayments are assumed not to duplicate loan-funded cultivation expenses.',
      'Projections are deterministic estimates based on farmer inputs and do not guarantee market prices or yields.',
    ],
  };
}

/**
 * Dream Deadline Intelligence analysis.
 * Compares expected buyer payment date with personal goal deadline using calendar days.
 */
export function calculateDeadlineAnalysis({
  expectedHarvestDate,
  expectedPaymentDate,
  goalDeadline,
  actualGoalSavings = 0,
  targetAmount = 0,
  availableForGoal = 0,
}) {
  const actualSavings = toNonNegativeNumber(actualGoalSavings);
  const target = toNonNegativeNumber(targetAmount);
  const available = toNonNegativeNumber(availableForGoal);
  const remainingGoal = Math.max(0, target - actualSavings);

  if (!goalDeadline || !expectedPaymentDate) {
    return {
      timingStatus: 'unknown',
      daysDifference: null,
      isPaymentAfterDeadline: null,
      expectedHarvestDate: expectedHarvestDate || null,
      expectedPaymentDate: expectedPaymentDate || null,
      goalDeadline: goalDeadline || null,
      expectedContributionBeforeDeadline: null,
      estimatedTotalFundsBeforeDeadline: actualSavings,
      deadlineFundingGap: remainingGoal,
      explanation: !goalDeadline
        ? 'Goal deadline is missing, so payment timing cannot be evaluated.'
        : 'Expected payment date is missing, so timing relative to the goal deadline is unknown.',
    };
  }

  // Positive = expectedPaymentDate is AFTER goalDeadline (delayed relative to deadline)
  const daysDifference = diffCalendarDays(expectedPaymentDate, goalDeadline);
  if (daysDifference === null) {
    return {
      timingStatus: 'unknown',
      daysDifference: null,
      isPaymentAfterDeadline: null,
      expectedHarvestDate: expectedHarvestDate || null,
      expectedPaymentDate,
      goalDeadline,
      expectedContributionBeforeDeadline: null,
      estimatedTotalFundsBeforeDeadline: actualSavings,
      deadlineFundingGap: remainingGoal,
      explanation: 'Invalid calendar date format for payment date or goal deadline.',
    };
  }

  const isPaymentAfterDeadline = daysDifference > 0;
  const expectedContributionBeforeDeadline = isPaymentAfterDeadline ? 0 : available;
  const estimatedTotalFundsBeforeDeadline = actualSavings + expectedContributionBeforeDeadline;
  const deadlineFundingGap = Math.max(0, target - estimatedTotalFundsBeforeDeadline);

  const timingStatus = isPaymentAfterDeadline ? 'late' : 'on-time';
  const explanation = isPaymentAfterDeadline
    ? `Expected harvest payment arrives ${daysDifference} day(s) after your goal deadline. Harvest proceeds will not be available in cash before the deadline.`
    : `Expected harvest payment arrives ${Math.abs(daysDifference)} day(s) before your goal deadline.`;

  return {
    timingStatus,
    daysDifference,
    isPaymentAfterDeadline,
    expectedHarvestDate: expectedHarvestDate || null,
    expectedPaymentDate,
    goalDeadline,
    expectedContributionBeforeDeadline,
    estimatedTotalFundsBeforeDeadline,
    deadlineFundingGap,
    explanation,
  };
}

/**
 * Buyer offer net income calculation.
 */
export function calculateBuyerOfferMetrics(offer, goalDeadline = null) {
  const price = toNonNegativeNumber(offer.pricePerQuintal);
  const quantity = toNonNegativeNumber(offer.quantityQuintals);
  const transport = toNonNegativeNumber(offer.transportationCost);
  const handling = toNonNegativeNumber(offer.handlingCost);
  const other = toNonNegativeNumber(offer.otherSellingExpenses);

  const grossSellingValue = Math.round(price * quantity);
  const totalSellingExpenses = Math.round(transport + handling + other);
  const netSellingValue = Math.round(grossSellingValue - totalSellingExpenses);
  const effectivePricePerQuintal = quantity > 0 ? Math.round(netSellingValue / quantity) : 0;

  let daysRelativeToDeadline = null;
  let arrivesBeforeDeadline = null;
  if (offer.expectedPaymentDate && goalDeadline) {
    daysRelativeToDeadline = diffCalendarDays(offer.expectedPaymentDate, goalDeadline);
    if (daysRelativeToDeadline !== null) {
      arrivesBeforeDeadline = daysRelativeToDeadline <= 0;
    }
  }

  return {
    grossSellingValue,
    totalSellingExpenses,
    netSellingValue,
    effectivePricePerQuintal,
    daysRelativeToDeadline,
    arrivesBeforeDeadline,
  };
}
