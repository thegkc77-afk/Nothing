import { FarmerProfile } from '../models/FarmerProfile.js';
import { BuyerOffer } from '../models/BuyerOffer.js';
import { AIPlan } from '../models/AIPlan.js';
import { computeSeasonPlanAndDeadline } from '../services/planningService.js';
import {
  buildMinimisedAIContext,
  hashAIContext,
  generateStructuredAIPlan,
  chatWithAISaathi,
} from '../services/geminiService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function generateAIPlan(req, res, next) {
  try {
    const computed = await computeSeasonPlanAndDeadline(
      req.user._id,
      req.body?.seasonId
    );
    if (!computed) {
      return sendError(
        res,
        400,
        'Please complete your farm season setup before generating an AI plan.',
        'SEASON_REQUIRED'
      );
    }

    const [profile, buyerOffers] = await Promise.all([
      FarmerProfile.findOne({ userId: req.user._id }),
      BuyerOffer.find({ userId: req.user._id, seasonId: computed.season._id }),
    ]);

    const context = buildMinimisedAIContext({
      profile,
      season: computed.season,
      primaryGoal: computed.primaryGoal,
      plan: computed.plan,
      deadline: computed.deadline,
      buyerOffers,
    });

    const contextHash = hashAIContext(context);

    // Return cached Gemini plan if context hasn't changed and refresh wasn't forced
    if (!req.body?.forceRefresh) {
      const cached = await AIPlan.findOne({
        userId: req.user._id,
        seasonId: computed.season._id,
        contextHash,
        source: 'gemini',
      }).sort({ generatedAt: -1 });

      if (cached) {
        return sendSuccess(res, 200, 'AI plan retrieved from cache.', {
          plan: cached,
          source: cached.source,
          cached: true,
        });
      }
    }

    const result = await generateStructuredAIPlan(context);

    const saved = await AIPlan.create({
      userId: req.user._id,
      seasonId: computed.season._id,
      goalId: computed.primaryGoal?._id || null,
      contextHash,
      contextSnapshot: context,
      summary: result.plan.summary,
      riskLevel: result.plan.riskLevel,
      observations: result.plan.observations,
      recommendedActions: result.plan.recommendedActions,
      deadlineInsight: result.plan.deadlineInsight,
      assumptions: result.plan.assumptions,
      limitations: result.plan.limitations,
      source: result.source,
      modelUsed: result.modelUsed,
      generatedAt: new Date(),
    });

    return sendSuccess(res, 200, 'AI planning guidance generated.', {
      plan: saved,
      source: result.source,
      cached: false,
    });
  } catch (err) {
    return next(err);
  }
}

export async function chatAI(req, res, next) {
  try {
    const computed = await computeSeasonPlanAndDeadline(
      req.user._id,
      req.body.seasonId
    );
    if (!computed) {
      return sendError(
        res,
        400,
        'Please complete your farm season setup before chatting with AI Saathi.',
        'SEASON_REQUIRED'
      );
    }

    const [profile, buyerOffers] = await Promise.all([
      FarmerProfile.findOne({ userId: req.user._id }),
      BuyerOffer.find({ userId: req.user._id, seasonId: computed.season._id }),
    ]);

    const context = buildMinimisedAIContext({
      profile,
      season: computed.season,
      primaryGoal: computed.primaryGoal,
      plan: computed.plan,
      deadline: computed.deadline,
      buyerOffers,
    });

    const result = await chatWithAISaathi(req.body.question, context);

    return sendSuccess(res, 200, 'AI Saathi response generated.', {
      answer: result.answer,
      source: result.source,
      modelUsed: result.modelUsed,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getLatestAIPlan(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.seasonId) filter.seasonId = req.query.seasonId;

    const plan = await AIPlan.findOne(filter).sort({ generatedAt: -1 });
    return sendSuccess(res, 200, 'Latest AI plan retrieved.', {
      plan,
      source: plan?.source || null,
    });
  } catch (err) {
    return next(err);
  }
}
