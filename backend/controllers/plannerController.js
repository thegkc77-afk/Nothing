import { computeSeasonPlanAndDeadline } from '../services/planningService.js';
import { getSeasonDeadlineIntelligence } from '../services/deadlineService.js';
import { calculateHarvestPlan } from '../utils/calculations.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function getSeasonPlan(req, res, next) {
  try {
    const computed = await computeSeasonPlanAndDeadline(
      req.user._id,
      req.params.seasonId
    );
    if (!computed) {
      return sendError(res, 404, 'Farm season not found.', 'SEASON_NOT_FOUND');
    }

    return sendSuccess(res, 200, 'Reverse crop plan calculated.', {
      season: computed.season,
      primaryGoal: computed.primaryGoal,
      plan: computed.plan,
      deadline: computed.deadline,
    });
  } catch (err) {
    return next(err);
  }
}

export async function calculateAdhocPlan(req, res, next) {
  try {
    const plan = calculateHarvestPlan(req.body);
    return sendSuccess(res, 200, 'Harvest plan calculated.', { plan });
  } catch (err) {
    return next(err);
  }
}

export async function getSeasonDeadline(req, res, next) {
  try {
    const deadline = await getSeasonDeadlineIntelligence(
      req.user._id,
      req.params.seasonId
    );
    return sendSuccess(res, 200, 'Deadline analysis retrieved.', { deadline });
  } catch (err) {
    return next(err);
  }
}
