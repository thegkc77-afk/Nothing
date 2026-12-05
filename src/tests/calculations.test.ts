import { describe, it, expect } from 'vitest';
import {
  calculateHarvestPlan,
  calculateBuyerNetIncome,
  calculateDeadlineMismatchDays,
  formatINR,
} from '../utils/calculations';

describe('FasalSapna Financial Calculation Engine', () => {
  it('computes Ram Prasad demo scenario accurately at ₹2,400/quintal', () => {
    const result = calculateHarvestPlan({
      landArea: 2,
      expectedYieldPerAcre: 12.5, // 25 quintals total
      expectedSellingPrice: 2400,
      actualExpenses: 18000,
      estimatedRemainingExpenses: 6000,
      householdExpenses: 5000,
      loanRepayments: 0,
      emergencyReserve: 0,
      targetAmount: 30000,
      actualSavings: 0,
      expectedPaymentDate: '2027-05-30',
      goalDeadline: '2027-05-15',
    });

    expect(result.expectedTotalYield).toBe(25);
    expect(result.expectedRevenue).toBe(60000);
    expect(result.estimatedCultivationCost).toBe(24000);
    expect(result.expectedProfit).toBe(36000);
    expect(result.financialObligations).toBe(5000);
    expect(result.disposableIncome).toBe(31000);
    expect(result.availableForGoal).toBe(31000);
    expect(result.remainingGoal).toBe(30000);
    expect(result.fundingGap).toBe(0);
    expect(result.projectedCoveragePercent).toBe(100);
    expect(result.actualCoveragePercent).toBe(0);
    expect(result.deadlineMismatchDays).toBe(15);
    expect(result.isPaymentAfterDeadline).toBe(true);
    // Required revenue = 24000 + 5000 + 30000 = 59000
    expect(result.requiredRevenue).toBe(59000);
    // Required selling price = 59000 / 25 = 2360
    expect(result.requiredSellingPrice).toBe(2360);
  });

  it('computes lower selling price scenario at ₹2,000/quintal with ₹9,000 funding gap', () => {
    const result = calculateHarvestPlan({
      landArea: 2,
      expectedYieldPerAcre: 12.5,
      expectedSellingPrice: 2000,
      actualExpenses: 18000,
      estimatedRemainingExpenses: 6000,
      householdExpenses: 5000,
      loanRepayments: 0,
      emergencyReserve: 0,
      targetAmount: 30000,
      actualSavings: 0,
    });

    expect(result.expectedRevenue).toBe(50000);
    expect(result.expectedProfit).toBe(26000);
    expect(result.availableForGoal).toBe(21000);
    expect(result.fundingGap).toBe(9000);
    expect(result.projectedCoveragePercent).toBe(70);
  });

  it('handles zero and negative inputs safely without NaN or Infinity', () => {
    const result = calculateHarvestPlan({
      landArea: 0,
      expectedYieldPerAcre: -5,
      expectedSellingPrice: Number.NaN,
      actualExpenses: -100,
      estimatedRemainingExpenses: 0,
      householdExpenses: 5000,
      loanRepayments: 0,
      emergencyReserve: 0,
      targetAmount: 0,
      actualSavings: 1000,
    });

    expect(result.expectedTotalYield).toBe(0);
    expect(result.expectedRevenue).toBe(0);
    expect(result.estimatedCultivationCost).toBe(0);
    expect(result.availableForGoal).toBe(0);
    expect(result.remainingGoal).toBe(0);
    expect(result.fundingGap).toBe(0);
    expect(result.requiredSellingPrice).toBe(0);
    expect(result.requiredProductionQuintals).toBe(0);
  });

  it('calculates buyer offer net selling income correctly', () => {
    const res = calculateBuyerNetIncome({
      id: 'b1',
      buyerName: 'Local Mandi Trader',
      pricePerQuintal: 2450,
      quantityQuintals: 25,
      transportCost: 1200,
      otherSellingExpenses: 300,
      expectedPaymentDate: '2027-05-12',
    });

    expect(res.grossRevenue).toBe(61250);
    expect(res.totalSellingCosts).toBe(1500);
    expect(res.netSellingIncome).toBe(59750);
    expect(res.effectivePricePerQuintal).toBe(2390);
  });

  it('computes deadline mismatch days accurately', () => {
    expect(calculateDeadlineMismatchDays('2027-05-30', '2027-05-15')).toBe(15);
    expect(calculateDeadlineMismatchDays('2027-05-10', '2027-05-15')).toBe(-5);
    expect(calculateDeadlineMismatchDays(undefined, '2027-05-15')).toBeNull();
  });

  it('formats Indian Rupees properly', () => {
    expect(formatINR(30000)).toBe('₹30,000');
    expect(formatINR(125000)).toBe('₹1,25,000');
    expect(formatINR(-4500)).toBe('-₹4,500');
  });
});
