import { Goal } from '../models/Goal.js';
import { getOwnedSeason } from '../services/planningService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function createGoal(req, res, next) {
  try {
    const season = await getOwnedSeason(req.user._id, req.body.seasonId);
    if (!season) {
      return sendError(res, 400, 'Active farm season required.', 'SEASON_REQUIRED');
    }

    const existingCount = await Goal.countDocuments({
      userId: req.user._id,
      seasonId: season._id,
      status: { $ne: 'archived' },
    });

    const isPrimary = req.body.isPrimary ?? existingCount === 0;
    if (isPrimary) {
      await Goal.updateMany(
        { userId: req.user._id, seasonId: season._id },
        { $set: { isPrimary: false } }
      );
    }

    const actualSavings = req.body.actualSavings || 0;
    const isCompleted = req.body.targetAmount > 0 && actualSavings >= req.body.targetAmount;

    const goal = await Goal.create({
      userId: req.user._id,
      seasonId: season._id,
      title: req.body.title,
      category: req.body.category,
      targetAmount: req.body.targetAmount,
      actualSavings,
      deadline: req.body.deadline || '',
      notes: req.body.notes || '',
      isPrimary,
      status: isCompleted ? 'completed' : 'active',
      completedAt: isCompleted ? new Date() : null,
    });

    return sendSuccess(res, 201, 'Personal goal created.', { goal });
  } catch (err) {
    return next(err);
  }
}

export async function listGoals(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.seasonId) filter.seasonId = req.query.seasonId;
    if (req.query.status) filter.status = req.query.status;

    const goals = await Goal.find(filter).sort({ isPrimary: -1, createdAt: -1 });
    return sendSuccess(res, 200, 'Goals retrieved.', { goals });
  } catch (err) {
    return next(err);
  }
}

export async function getGoalById(req, res, next) {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return sendError(res, 404, 'Personal goal not found.', 'GOAL_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Goal retrieved.', { goal });
  } catch (err) {
    return next(err);
  }
}

export async function updateGoal(req, res, next) {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return sendError(res, 404, 'Personal goal not found.', 'GOAL_NOT_FOUND');
    }

    if (req.body.isPrimary === true) {
      await Goal.updateMany(
        { userId: req.user._id, seasonId: goal.seasonId, _id: { $ne: goal._id } },
        { $set: { isPrimary: false } }
      );
    }

    Object.assign(goal, req.body);

    // Only mark complete based on actual recorded savings
    if (goal.status !== 'archived') {
      if (goal.targetAmount > 0 && goal.actualSavings >= goal.targetAmount) {
        goal.status = 'completed';
        if (!goal.completedAt) goal.completedAt = new Date();
      } else {
        goal.status = 'active';
        goal.completedAt = null;
      }
    }

    await goal.save();
    return sendSuccess(res, 200, 'Personal goal updated.', { goal });
  } catch (err) {
    return next(err);
  }
}

export async function deleteGoal(req, res, next) {
  try {
    const deleted = await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return sendError(res, 404, 'Personal goal not found.', 'GOAL_NOT_FOUND');
    }

    if (deleted.isPrimary) {
      const nextGoal = await Goal.findOne({
        userId: req.user._id,
        seasonId: deleted.seasonId,
        status: { $ne: 'archived' },
      }).sort({ createdAt: -1 });
      if (nextGoal) {
        nextGoal.isPrimary = true;
        await nextGoal.save();
      }
    }

    return sendSuccess(res, 200, 'Personal goal deleted.', { goalId: deleted._id });
  } catch (err) {
    return next(err);
  }
}

export async function addGoalSavings(req, res, next) {
  try {
    const { amount, clientMutationId } = req.body;

    // Idempotent atomic update when clientMutationId is provided
    if (clientMutationId) {
      const alreadyApplied = await Goal.findOne({
        _id: req.params.id,
        userId: req.user._id,
        appliedSavingsMutationIds: clientMutationId,
      });
      if (alreadyApplied) {
        return sendSuccess(res, 200, 'Savings already recorded.', {
          goal: alreadyApplied,
          deduplicated: true,
        });
      }
    }

    const updateDoc = {
      $inc: { actualSavings: amount },
      ...(clientMutationId ? { $addToSet: { appliedSavingsMutationIds: clientMutationId } } : {}),
    };

    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updateDoc,
      { new: true }
    );

    if (!goal) {
      return sendError(res, 404, 'Personal goal not found.', 'GOAL_NOT_FOUND');
    }

    if (goal.status !== 'archived' && goal.targetAmount > 0 && goal.actualSavings >= goal.targetAmount) {
      goal.status = 'completed';
      goal.completedAt = goal.completedAt || new Date();
      await goal.save();
    }

    return sendSuccess(res, 200, 'Actual savings recorded.', { goal });
  } catch (err) {
    return next(err);
  }
}

export async function archiveGoal(req, res, next) {
  try {
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { status: 'archived', isPrimary: false } },
      { new: true }
    );
    if (!goal) {
      return sendError(res, 404, 'Personal goal not found.', 'GOAL_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Goal archived.', { goal });
  } catch (err) {
    return next(err);
  }
}
