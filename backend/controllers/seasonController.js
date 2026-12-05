import { FarmSeason } from '../models/FarmSeason.js';
import { FarmerProfile } from '../models/FarmerProfile.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function createSeason(req, res, next) {
  try {
    const profile = await FarmerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return sendError(
        res,
        400,
        'Please complete your farmer profile before creating a season.',
        'PROFILE_REQUIRED'
      );
    }

    if (req.body.status === 'active') {
      await FarmSeason.updateMany(
        { userId: req.user._id, status: 'active' },
        { $set: { status: 'planned' } }
      );
    }

    const season = await FarmSeason.create({
      ...req.body,
      userId: req.user._id,
      farmerId: profile._id,
      landAreaAcres: req.body.landAreaAcres ?? profile.landAreaAcres,
    });

    return sendSuccess(res, 201, 'Farm season created.', { season });
  } catch (err) {
    return next(err);
  }
}

export async function listSeasons(req, res, next) {
  try {
    const seasons = await FarmSeason.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Seasons retrieved.', { seasons });
  } catch (err) {
    return next(err);
  }
}

export async function getSeasonById(req, res, next) {
  try {
    const season = await FarmSeason.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!season) {
      return sendError(res, 404, 'Farm season not found.', 'SEASON_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Farm season retrieved.', { season });
  } catch (err) {
    return next(err);
  }
}

export async function updateSeason(req, res, next) {
  try {
    const season = await FarmSeason.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!season) {
      return sendError(res, 404, 'Farm season not found.', 'SEASON_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Farm season updated.', { season });
  } catch (err) {
    return next(err);
  }
}
