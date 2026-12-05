import { HarvestRecord } from '../models/HarvestRecord.js';
import { getOwnedSeason } from '../services/planningService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function createHarvestRecord(req, res, next) {
  try {
    const season = await getOwnedSeason(req.user._id, req.body.seasonId);
    if (!season) {
      return sendError(res, 400, 'Active farm season required.', 'SEASON_REQUIRED');
    }

    const record = await HarvestRecord.create({
      ...req.body,
      userId: req.user._id,
      seasonId: season._id,
      seasonLabel: req.body.seasonLabel || season.seasonName,
      cropName: req.body.cropName || season.cropName,
    });

    return sendSuccess(res, 201, 'Harvest record saved.', { record });
  } catch (err) {
    return next(err);
  }
}

export async function listHarvestRecords(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.seasonId) filter.seasonId = req.query.seasonId;

    const records = await HarvestRecord.find(filter).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Harvest records retrieved.', { records });
  } catch (err) {
    return next(err);
  }
}

export async function updateHarvestRecord(req, res, next) {
  try {
    const record = await HarvestRecord.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!record) {
      return sendError(res, 404, 'Harvest record not found.', 'HARVEST_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Harvest record updated.', { record });
  } catch (err) {
    return next(err);
  }
}

export async function deleteHarvestRecord(req, res, next) {
  try {
    const deleted = await HarvestRecord.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return sendError(res, 404, 'Harvest record not found.', 'HARVEST_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Harvest record deleted.', { recordId: deleted._id });
  } catch (err) {
    return next(err);
  }
}
