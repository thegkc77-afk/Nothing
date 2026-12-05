import { buildDashboardPayload } from '../services/dashboardService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getDashboard(req, res, next) {
  try {
    const dashboard = await buildDashboardPayload(
      req.user._id,
      req.query.seasonId || null
    );
    return sendSuccess(res, 200, 'Dashboard data retrieved.', dashboard);
  } catch (err) {
    return next(err);
  }
}
