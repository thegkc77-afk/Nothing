import { Expense } from '../models/Expense.js';
import { FarmSeason } from '../models/FarmSeason.js';
import { getOwnedSeason } from '../services/planningService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function createExpense(req, res, next) {
  try {
    const season = await getOwnedSeason(req.user._id, req.body.seasonId);
    if (!season) {
      return sendError(res, 400, 'Active farm season required.', 'SEASON_REQUIRED');
    }

    if (req.body.clientMutationId) {
      const existing = await Expense.findOne({
        userId: req.user._id,
        clientMutationId: req.body.clientMutationId,
      });
      if (existing) {
        return sendSuccess(res, 200, 'Expense already synchronised.', {
          expense: existing,
          deduplicated: true,
        });
      }
    }

    const expense = await Expense.create({
      userId: req.user._id,
      seasonId: season._id,
      category: req.body.category,
      amount: req.body.amount,
      description: req.body.description || '',
      expenseDate: req.body.expenseDate,
      ...(req.body.clientMutationId ? { clientMutationId: req.body.clientMutationId } : {}),
    });

    if (
      typeof req.body.reduceRemainingEstimateBy === 'number' &&
      req.body.reduceRemainingEstimateBy > 0
    ) {
      const nextRemaining = Math.max(
        0,
        season.estimatedRemainingExpenses - req.body.reduceRemainingEstimateBy
      );
      await FarmSeason.updateOne(
        { _id: season._id, userId: req.user._id },
        { $set: { estimatedRemainingExpenses: nextRemaining } }
      );
    }

    return sendSuccess(res, 201, 'Expense added successfully.', { expense });
  } catch (err) {
    return next(err);
  }
}

export async function listExpenses(req, res, next) {
  try {
    const filter = { userId: req.user._id };
    if (req.query.seasonId) filter.seasonId = req.query.seasonId;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.startDate || req.query.endDate) {
      filter.expenseDate = {};
      if (req.query.startDate) filter.expenseDate.$gte = req.query.startDate;
      if (req.query.endDate) filter.expenseDate.$lte = req.query.endDate;
    }

    const expenses = await Expense.find(filter).sort({ expenseDate: -1, createdAt: -1 });
    return sendSuccess(res, 200, 'Expenses retrieved.', { expenses });
  } catch (err) {
    return next(err);
  }
}

export async function getExpenseById(req, res, next) {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });
    if (!expense) {
      return sendError(res, 404, 'Expense not found.', 'EXPENSE_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Expense retrieved.', { expense });
  } catch (err) {
    return next(err);
  }
}

export async function updateExpense(req, res, next) {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!expense) {
      return sendError(res, 404, 'Expense not found.', 'EXPENSE_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Expense updated.', { expense });
  } catch (err) {
    return next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const deleted = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return sendError(res, 404, 'Expense not found.', 'EXPENSE_NOT_FOUND');
    }
    return sendSuccess(res, 200, 'Expense deleted.', { expenseId: deleted._id });
  } catch (err) {
    return next(err);
  }
}

export async function getExpenseSummary(req, res, next) {
  try {
    const season = await getOwnedSeason(req.user._id, req.query.seasonId);
    if (!season) {
      return sendSuccess(res, 200, 'No active season.', {
        totalActualExpenses: 0,
        remainingBudget: 0,
        byCategory: [],
        byMonth: [],
        recentTransactions: [],
      });
    }

    const matchStage = { userId: req.user._id, seasonId: season._id };

    const [byCategory, byMonth, recentTransactions] = await Promise.all([
      Expense.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$category',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
      Expense.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $substr: ['$expenseDate', 0, 7] },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Expense.find(matchStage).sort({ expenseDate: -1, createdAt: -1 }).limit(5),
    ]);

    const totalActualExpenses = byCategory.reduce((sum, item) => sum + item.total, 0);
    const remainingBudget = season.cultivationBudget - totalActualExpenses;

    return sendSuccess(res, 200, 'Expense summary retrieved.', {
      seasonId: season._id,
      totalActualExpenses,
      cultivationBudget: season.cultivationBudget,
      remainingBudget,
      byCategory: byCategory.map((c) => ({
        category: c._id,
        total: c.total,
        count: c.count,
      })),
      byMonth: byMonth.map((m) => ({
        month: m._id,
        total: m.total,
        count: m.count,
      })),
      recentTransactions,
    });
  } catch (err) {
    return next(err);
  }
}

export async function syncOfflineExpenses(req, res, next) {
  try {
    const { expenses } = req.body;
    const synced = [];
    const deduplicated = [];

    for (const item of expenses) {
      const season = await getOwnedSeason(req.user._id, item.seasonId);
      if (!season) continue;

      if (item.clientMutationId) {
        const existing = await Expense.findOne({
          userId: req.user._id,
          clientMutationId: item.clientMutationId,
        });
        if (existing) {
          deduplicated.push(existing);
          continue;
        }
      }

      const created = await Expense.create({
        userId: req.user._id,
        seasonId: season._id,
        category: item.category,
        amount: item.amount,
        description: item.description || '',
        expenseDate: item.expenseDate,
        ...(item.clientMutationId ? { clientMutationId: item.clientMutationId } : {}),
      });
      synced.push(created);
    }

    return sendSuccess(res, 200, 'Offline expenses synchronised.', {
      syncedCount: synced.length,
      deduplicatedCount: deduplicated.length,
      synced,
      deduplicated,
    });
  } catch (err) {
    return next(err);
  }
}
