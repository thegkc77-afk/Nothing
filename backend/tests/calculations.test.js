import { describe, it, expect } from 'vitest';
import {
  calculateHarvestPlan,
  calculateDeadlineAnalysis,
  calculateBuyerOfferMetrics,
  convertLandToAcres,
} from '../utils/calculations.js';

describe('Backend Financial Calculation Engine', () => {
  it('computes illustrative scenario at ₹2,400/qtl accurately (Section 29)', () => {
    const plan = calculateHarvestPlan({
      landAreaAcres: 2,
      expectedYieldPerAcre: 12.5,
      expectedPricePerQuintal: 2400,
      actualExpenses: 18000,
      estimatedRemainingExpenses: 6000,
      householdExpenses: 5000,
      loanRepayment: 0,
      emergencyReserve: 0,
      hasGoal: true,
      targetAmount: 30000,
      actualSavings: 0,
    });

    expect(plan.expectedTotalYield).toBe(25);
    expect(plan.expectedRevenue).toBe(60000);
    expect(plan.estimatedTotalCultivationCost).toBe(24000);
    expect(plan.expectedFarmProfit).toBe(36000);
    expect(plan.availableForGoal).toBe(31000);
    expect(plan.requiredHarvestRevenue).toBe(59000);
    expect(plan.requiredSellingPrice).toBe(2360);
    expect(plan.fundingGap).toBe(0);
    expect(plan.projectedSurplus).toBe(1000);
    expect(plan.projectedGoalCoveragePercent).toBe(100);

    const deadline = calculateDeadlineAnalysis({
      expectedPaymentDate: '2027-05-30',
      goalDeadline: '2027-05-15',
      actualGoalSavings: 0,
      targetAmount: 30000,
      availableForGoal: plan.availableForGoal,
    });

    expect(deadline.timingStatus).toBe('late');
    expect(deadline.daysDifference).toBe(15);
    expect(deadline.deadlineFundingGap).toBe(30000);
  });

  it('computes lower selling price scenario at ₹2,000/qtl with ₹9,000 gap', () => {
    const plan = calculateHarvestPlan({
      landAreaAcres: 2,
      expectedYieldPerAcre: 12.5,
      expectedPricePerQuintal: 2000,
      actualExpenses: 18000,
      estimatedRemainingExpenses: 6000,
      householdExpenses: 5000,
      hasGoal: true,
      targetAmount: 30000,
      actualSavings: 0,
    });

    expect(plan.expectedRevenue).toBe(50000);
    expect(plan.expectedFarmProfit).toBe(26000);
    expect(plan.availableForGoal).toBe(21000);
    expect(plan.fundingGap).toBe(9000);
  });

  it('handles zero yield, zero price, and negative disposable income safely', () => {
    const plan = calculateHarvestPlan({
      landAreaAcres: 2,
      expectedYieldPerAcre: 0,
      expectedPricePerQuintal: 0,
      actualExpenses: 10000,
      estimatedRemainingExpenses: 5000,
      householdExpenses: 5000,
      hasGoal: true,
      targetAmount: 20000,
      actualSavings: 5000,
    });

    expect(plan.expectedTotalYield).toBe(0);
    expect(plan.expectedRevenue).toBe(0);
    expect(plan.expectedFarmProfit).toBe(-15000);
    expect(plan.disposableIncome).toBe(-20000);
    expect(plan.availableForGoal).toBe(0);
    expect(plan.obligationShortfall).toBe(20000);
    expect(plan.remainingGoalAmount).toBe(15000);
    expect(plan.fundingGap).toBe(15000);
    expect(plan.requiredSellingPrice).toBeNull();
    expect(plan.requiredTotalYield).toBeNull();
  });

  it('requires explicit conversion factor for bigha', () => {
    expect(convertLandToAcres(2, 'bigha', undefined)).toBeNull();
    expect(convertLandToAcres(2, 'bigha', 0.625)).toBe(1.25);
    expect(convertLandToAcres(1, 'hectares')).toBeCloseTo(2.4711, 3);
  });

  it('calculates buyer offer net selling income and deadline alignment', () => {
    const metrics = calculateBuyerOfferMetrics(
      {
        pricePerQuintal: 2450,
        quantityQuintals: 25,
        transportationCost: 1200,
        handlingCost: 300,
        otherSellingExpenses: 0,
        expectedPaymentDate: '2027-05-10',
      },
      '2027-05-15'
    );

    expect(metrics.grossSellingValue).toBe(61250);
    expect(metrics.totalSellingExpenses).toBe(1500);
    expect(metrics.netSellingValue).toBe(59750);
    expect(metrics.arrivesBeforeDeadline).toBe(true);
    expect(metrics.daysRelativeToDeadline).toBe(-5);
  });
});
