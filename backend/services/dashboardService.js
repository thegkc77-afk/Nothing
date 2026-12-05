import { FarmerProfile } from '../models/FarmerProfile.js';
import { Expense } from '../models/Expense.js';
import { Goal } from '../models/Goal.js';
import { AIPlan } from '../models/AIPlan.js';
import { BuyerOffer } from '../models/BuyerOffer.js';
import { HarvestRecord } from '../models/HarvestRecord.js';
import { computeSeasonPlanAndDeadline } from './planningService.js';

export async function buildDashboardPayload(userId, seasonId = null) {
  const profile = await FarmerProfile.findOne({ userId });
  const computed = await computeSeasonPlanAndDeadline(userId, seasonId);

  if (!computed) {
    return {
      profile,
      activeSeason: null,
      primaryGoal: null,
      goals: [],
      recentExpenses: [],
      buyerOffers: [],
      harvestRecords: [],
      latestAIPlan: null,
      calculations: null,
      deadlineAnalysis: null,
      updatedAt: new Date().toISOString(),
    };
  }

  const { season, primaryGoal, actualExpenses, plan, deadline } = computed;

  const [goals, recentExpenses, buyerOffers, harvestRecords, latestAIPlan] = await Promise.all([
    Goal.find({ userId, seasonId: season._id }).sort({ isPrimary: -1, createdAt: -1 }),
    Expense.find({ userId, seasonId: season._id }).sort({ expenseDate: -1, createdAt: -1 }).limit(10),
    BuyerOffer.find({ userId, seasonId: season._id }).sort({ createdAt: -1 }),
    HarvestRecord.find({ userId }).sort({ createdAt: -1 }).limit(10),
    AIPlan.findOne({ userId, seasonId: season._id }).sort({ generatedAt: -1 }),
  ]);

  const remainingCultivationBudget = season.cultivationBudget - actualExpenses;

  return {
    profile,
    activeSeason: season,
    primaryGoal,
    goals,
    actualSavings: primaryGoal ? primaryGoal.actualSavings : 0,
    expectedRevenue: plan.expectedRevenue,
    actualCultivationExpenses: actualExpenses,
    estimatedRemainingExpenses: season.estimatedRemainingExpenses,
    estimatedTotalCultivationCost: plan.estimatedTotalCultivationCost,
    expectedFarmProfit: plan.expectedFarmProfit,
    remainingCultivationBudget,
    projectedAvailableIncome: plan.availableForGoal,
    goalFundingGap: plan.fundingGap,
    projectedSurplus: plan.projectedSurplus,
    requiredSellingPrice: plan.requiredSellingPrice,
    calculations: plan,
    deadlineAnalysis: deadline,
    recentExpenses,
    buyerOffers,
    harvestRecords,
    latestAIPlan,
    updatedAt: new Date().toISOString(),
  };
}
