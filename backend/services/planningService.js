import { FarmSeason } from '../models/FarmSeason.js';
import { Expense } from '../models/Expense.js';
import { Goal } from '../models/Goal.js';
import { AppError } from '../utils/apiResponse.js';
import {
  calculateHarvestPlan,
  calculateDeadlineAnalysis,
} from '../utils/calculations.js';

export async function getOwnedSeason(userId, seasonId) {
  let season;
  if (seasonId) {
    season = await FarmSeason.findOne({ _id: seasonId, userId });
    if (!season) {
      throw new AppError(404, 'Farm season not found.', 'SEASON_NOT_FOUND');
    }
  } else {
    season = await FarmSeason.findOne({ userId, status: 'active' }).sort({ createdAt: -1 });
    if (!season) {
      season = await FarmSeason.findOne({ userId }).sort({ createdAt: -1 });
    }
  }
  return season;
}

export async function getSeasonActualExpensesTotal(userId, seasonId) {
  const result = await Expense.aggregate([
    { $match: { userId, seasonId } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  return result[0]?.total || 0;
}

export async function getSeasonPrimaryGoal(userId, seasonId) {
  let goal = await Goal.findOne({
    userId,
    seasonId,
    status: { $ne: 'archived' },
    isPrimary: true,
  }).sort({ createdAt: -1 });

  if (!goal) {
    goal = await Goal.findOne({
      userId,
      seasonId,
      status: { $ne: 'archived' },
    }).sort({ createdAt: -1 });
  }
  return goal;
}

export async function computeSeasonPlanAndDeadline(userId, seasonId, overrides = null) {
  const season = await getOwnedSeason(userId, seasonId);
  if (!season) {
    return null;
  }

  const actualExpenses =
    overrides?.actualExpenses !== undefined
      ? overrides.actualExpenses
      : await getSeasonActualExpensesTotal(userId, season._id);

  const primaryGoal = await getSeasonPrimaryGoal(userId, season._id);

  const landAreaAcres = season.landAreaAcres;
  const expectedYieldPerAcre =
    overrides?.expectedTotalYield !== undefined && landAreaAcres > 0
      ? overrides.expectedTotalYield / landAreaAcres
      : overrides?.expectedYieldPerAcre ?? season.expectedYieldPerAcre;

  const expectedPricePerQuintal =
    overrides?.expectedPricePerQuintal ?? season.expectedPricePerQuintal;
  const estimatedRemainingExpenses =
    overrides?.estimatedRemainingExpenses ?? season.estimatedRemainingExpenses;
  const householdExpenses = overrides?.householdExpenses ?? season.householdExpenses;
  const loanRepayment = overrides?.loanRepayment ?? season.loanRepayment;
  const emergencyReserve = overrides?.emergencyReserve ?? season.emergencyReserve;
  const expectedPaymentDate = overrides?.expectedPaymentDate ?? season.expectedPaymentDate;

  const plan = calculateHarvestPlan({
    landAreaAcres,
    expectedYieldPerAcre,
    expectedPricePerQuintal,
    actualExpenses,
    estimatedRemainingExpenses,
    householdExpenses,
    loanRepayment,
    emergencyReserve,
    hasGoal: Boolean(primaryGoal),
    targetAmount: primaryGoal ? primaryGoal.targetAmount : 0,
    actualSavings: primaryGoal ? primaryGoal.actualSavings : 0,
  });

  const deadline = calculateDeadlineAnalysis({
    expectedHarvestDate: season.expectedHarvestDate,
    expectedPaymentDate,
    goalDeadline: primaryGoal?.deadline || null,
    actualGoalSavings: primaryGoal ? primaryGoal.actualSavings : 0,
    targetAmount: primaryGoal ? primaryGoal.targetAmount : 0,
    availableForGoal: plan.availableForGoal,
  });

  return {
    season,
    primaryGoal,
    actualExpenses,
    plan,
    deadline,
  };
}
