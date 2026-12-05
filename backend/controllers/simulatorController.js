import { FarmSeason } from '../models/FarmSeason.js';
import { computeSeasonPlanAndDeadline } from '../services/planningService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function simulateCalculate(req, res, next) {
  try {
    const simulated = await computeSeasonPlanAndDeadline(
      req.user._id,
      req.body.seasonId,
      req.body
    );
    if (!simulated) {
      return sendError(res, 404, 'Farm season not found.', 'SEASON_NOT_FOUND');
    }

    return sendSuccess(res, 200, 'Simulation calculated.', {
      simulatedPlan: simulated.plan,
      simulatedDeadline: simulated.deadline,
    });
  } catch (err) {
    return next(err);
  }
}

export async function simulateCompare(req, res, next) {
  try {
    const original = await computeSeasonPlanAndDeadline(
      req.user._id,
      req.body.seasonId
    );
    if (!original) {
      return sendError(res, 404, 'Farm season not found.', 'SEASON_NOT_FOUND');
    }

    const simulated = await computeSeasonPlanAndDeadline(
      req.user._id,
      req.body.seasonId,
      req.body
    );

    return sendSuccess(res, 200, 'Scenario comparison calculated.', {
      originalPlan: original.plan,
      originalDeadline: original.deadline,
      simulatedPlan: simulated.plan,
      simulatedDeadline: simulated.deadline,
      revenueDifference: simulated.plan.expectedRevenue - original.plan.expectedRevenue,
      profitDifference: simulated.plan.expectedFarmProfit - original.plan.expectedFarmProfit,
      goalFundingGap: simulated.plan.fundingGap,
      obligationShortfall: simulated.plan.obligationShortfall,
      projectedGoalCoverage: simulated.plan.projectedGoalCoveragePercent,
      deadlineFundingGap: simulated.deadline.deadlineFundingGap,
      requiredSellingPrice: simulated.plan.requiredSellingPrice,
    });
  } catch (err) {
    return next(err);
  }
}

export async function applySimulation(req, res, next) {
  try {
    const original = await computeSeasonPlanAndDeadline(
      req.user._id,
      req.body.seasonId
    );
    if (!original) {
      return sendError(res, 404, 'Farm season not found.', 'SEASON_NOT_FOUND');
    }

    const season = original.season;
    const updates = {};
    if (req.body.expectedTotalYield !== undefined && season.landAreaAcres > 0) {
      updates.expectedYieldPerAcre = Number(
        (req.body.expectedTotalYield / season.landAreaAcres).toFixed(4)
      );
    } else if (req.body.expectedYieldPerAcre !== undefined) {
      updates.expectedYieldPerAcre = req.body.expectedYieldPerAcre;
    }

    if (req.body.expectedPricePerQuintal !== undefined) {
      updates.expectedPricePerQuintal = req.body.expectedPricePerQuintal;
    }
    if (req.body.estimatedRemainingExpenses !== undefined) {
      updates.estimatedRemainingExpenses = req.body.estimatedRemainingExpenses;
    }
    if (req.body.householdExpenses !== undefined) {
      updates.householdExpenses = req.body.householdExpenses;
    }
    if (req.body.loanRepayment !== undefined) {
      updates.loanRepayment = req.body.loanRepayment;
    }
    if (req.body.emergencyReserve !== undefined) {
      updates.emergencyReserve = req.body.emergencyReserve;
    }
    if (req.body.expectedPaymentDate !== undefined) {
      updates.expectedPaymentDate = req.body.expectedPaymentDate;
    }

    const updatedSeason = await FarmSeason.findOneAndUpdate(
      { _id: season._id, userId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    const refreshed = await computeSeasonPlanAndDeadline(req.user._id, updatedSeason._id);

    return sendSuccess(res, 200, 'Simulated scenario applied to farm season.', {
      season: updatedSeason,
      plan: refreshed.plan,
      deadline: refreshed.deadline,
    });
  } catch (err) {
    return next(err);
  }
}
