import { BuyerOffer } from '../models/BuyerOffer.js';
import { getOwnedSeason, getSeasonPrimaryGoal } from '../services/planningService.js';
import { calculateBuyerOfferMetrics } from '../utils/calculations.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function createBuyerOffer(req, res, next) {
  try {
    const season = await getOwnedSeason(req.user._id, req.body.seasonId);
    if (!season) {
      return sendError(res, 400, 'Active farm season required.', 'SEASON_REQUIRED');
    }

    const offer = await BuyerOffer.create({
      ...req.body,
      userId: req.user._id,
      seasonId: season._id,
    });

    return sendSuccess(res, 201, 'Buyer offer saved.', { offer });
  } catch (err) {
    return next(err);
  }
}

export async function listBuyerOffers(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.seasonId) filter.seasonId = req.query.seasonId;

    const offers = await BuyerOffer.find(filter).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Buyer offers retrieved.', { offers });
  } catch (err) {
    return next(err);
  }
}

export async function updateBuyerOffer(req, res, next) {
  try {
    const offer = await BuyerOffer.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!offer) {
      return sendError(res, 404, 'Buyer offer not found.', 'BUYER_OFFER_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Buyer offer updated.', { offer });
  } catch (err) {
    return next(err);
  }
}

export async function deleteBuyerOffer(req, res, next) {
  try {
    const deleted = await BuyerOffer.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return sendError(res, 404, 'Buyer offer not found.', 'BUYER_OFFER_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Buyer offer deleted.', { offerId: deleted._id });
  } catch (err) {
    return next(err);
  }
}

export async function compareBuyerOffers(req, res, next) {
  try {
    const season = await getOwnedSeason(req.user._id, req.body?.seasonId);
    if (!season) {
      return sendError(res, 404, 'Farm season not found.', 'SEASON_NOT_FOUND');
    }

    const [offers, primaryGoal] = await Promise.all([
      BuyerOffer.find({ userId: req.user._id, seasonId: season._id }).sort({ createdAt: -1 }),
      getSeasonPrimaryGoal(req.user._id, season._id),
    ]);

    const goalDeadline = primaryGoal?.deadline || null;
    const expectedTotalYield = Number(
      (season.landAreaAcres * season.expectedYieldPerAcre).toFixed(2)
    );

    const compared = offers.map((offer) => {
      const metrics = calculateBuyerOfferMetrics(offer, goalDeadline);
      return {
        offer,
        ...metrics,
        remainingQuantityAfterOffer: Math.max(
          0,
          Number((expectedTotalYield - offer.quantityQuintals).toFixed(2))
        ),
      };
    });

    compared.sort((a, b) => b.netSellingValue - a.netSellingValue);

    const highestNet = compared[0]?.netSellingValue || 0;
    const enriched = compared.map((item) => ({
      ...item,
      differenceFromHighestNet: item.netSellingValue - highestNet,
    }));

    return sendSuccess(res, 200, 'Buyer offers compared.', {
      goalDeadline,
      expectedTotalYield,
      comparisons: enriched,
    });
  } catch (err) {
    return next(err);
  }
}
