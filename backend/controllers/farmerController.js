import { FarmerProfile } from '../models/FarmerProfile.js';
import { FarmSeason } from '../models/FarmSeason.js';
import { Goal } from '../models/Goal.js';
import { User } from '../models/User.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { convertLandToAcres } from '../utils/calculations.js';

export async function upsertFarmerProfile(req, res, next) {
  try {
    const {
      preferredName,
      state,
      district,
      village,
      landArea,
      landUnit,
      bighaConversionFactor,
      irrigationType,
      preferredLanguage,
    } = req.body;

    const landAreaAcres = convertLandToAcres(landArea, landUnit, bighaConversionFactor);
    if (landAreaAcres === null || landAreaAcres <= 0) {
      return sendError(
        res,
        400,
        'Valid land area and conversion factor are required.',
        'VALIDATION_ERROR'
      );
    }

    const profile = await FarmerProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        userId: req.user._id,
        preferredName,
        state: state || 'Bihar',
        district,
        village,
        landArea,
        landUnit,
        bighaConversionFactor,
        landAreaAcres,
        irrigationType,
        preferredLanguage,
      },
      { new: true, upsert: true, runValidators: true }
    );

    return sendSuccess(res, 200, 'Farmer profile saved.', { profile });
  } catch (err) {
    return next(err);
  }
}

export async function getFarmerProfile(req, res, next) {
  try {
    const profile = await FarmerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return sendError(res, 404, 'Farmer profile not found.', 'PROFILE_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Farmer profile retrieved.', { profile });
  } catch (err) {
    return next(err);
  }
}

export async function patchFarmerProfile(req, res, next) {
  try {
    const existing = await FarmerProfile.findOne({ userId: req.user._id });
    if (!existing) {
      return sendError(res, 404, 'Farmer profile not found.', 'PROFILE_NOT_FOUND');
    }

    const nextLandArea = req.body.landArea ?? existing.landArea;
    const nextLandUnit = req.body.landUnit ?? existing.landUnit;
    const nextFactor = req.body.bighaConversionFactor ?? existing.bighaConversionFactor;

    const landAreaAcres = convertLandToAcres(nextLandArea, nextLandUnit, nextFactor);
    if (landAreaAcres === null || landAreaAcres <= 0) {
      return sendError(
        res,
        400,
        'Invalid land area or bigha conversion factor.',
        'VALIDATION_ERROR'
      );
    }

    Object.assign(existing, req.body, { landAreaAcres });
    await existing.save();

    return sendSuccess(res, 200, 'Farmer profile updated.', { profile: existing });
  } catch (err) {
    return next(err);
  }
}

export async function completeOnboarding(req, res, next) {
  try {
    const profile = await FarmerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return sendError(
        res,
        400,
        'Farmer profile must be saved before completing onboarding.',
        'ONBOARDING_INCOMPLETE'
      );
    }

    const season = await FarmSeason.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    if (!season) {
      return sendError(
        res,
        400,
        'At least one farm season must be saved before completing onboarding.',
        'ONBOARDING_INCOMPLETE'
      );
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { onboardingCompleted: true },
      { new: true }
    );

    const primaryGoal = await Goal.findOne({
      userId: req.user._id,
      seasonId: season._id,
    });

    return sendSuccess(res, 200, 'Onboarding completed.', {
      user: user.toJSON(),
      profile,
      season,
      primaryGoal,
    });
  } catch (err) {
    return next(err);
  }
}
