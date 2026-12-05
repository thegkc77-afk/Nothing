import { useMemo } from 'react';
import { useActiveDataset } from '../store/useAppStore';
import { calculateHarvestPlan, toAcres } from '../utils/calculations';

export function useCalculations() {
  const dataset = useActiveDataset();
  const { farmPlan, goals, expenses } = dataset;

  return useMemo(() => {
    const activeGoals = goals.filter((g) => !g.isArchived);
    const primaryGoal =
      activeGoals.find((g) => g.isPrimary) || activeGoals[0] || null;

    const actualExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const landAreaInAcres = toAcres(farmPlan.landSize, farmPlan.landUnit);

    const calculations = calculateHarvestPlan({
      landArea: landAreaInAcres,
      expectedYieldPerAcre: farmPlan.expectedYieldPerAcre,
      expectedSellingPrice: farmPlan.expectedSellingPrice,
      actualExpenses,
      estimatedRemainingExpenses: farmPlan.estimatedRemainingExpenses,
      householdExpenses: farmPlan.householdExpenses,
      loanRepayments: farmPlan.loanRepayments,
      emergencyReserve: farmPlan.emergencyReserve,
      targetAmount: primaryGoal ? primaryGoal.targetAmount : 0,
      actualSavings: primaryGoal ? primaryGoal.actualSavings : 0,
      expectedPaymentDate: farmPlan.expectedPaymentDate,
      goalDeadline: primaryGoal?.deadline,
    });

    const remainingBudget = farmPlan.availableBudget - actualExpenses;

    return {
      dataset,
      primaryGoal,
      activeGoals,
      actualExpenses,
      remainingBudget,
      calculations,
    };
  }, [dataset, farmPlan, goals, expenses]);
}
