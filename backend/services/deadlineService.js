import { computeSeasonPlanAndDeadline } from './planningService.js';
import { AppError } from '../utils/apiResponse.js';

export async function getSeasonDeadlineIntelligence(userId, seasonId) {
  const computed = await computeSeasonPlanAndDeadline(userId, seasonId);
  if (!computed) {
    throw new AppError(404, 'No farm season found for deadline analysis.', 'SEASON_NOT_FOUND');
  }
  return {
    seasonId: computed.season._id,
    goalId: computed.primaryGoal?._id || null,
    goalTitle: computed.primaryGoal?.title || null,
    ...computed.deadline,
  };
}
