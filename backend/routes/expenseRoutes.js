import { Router } from 'express';
import {
  createExpense,
  listExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
} from '../controllers/expenseController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { expenseCreateSchema, expenseUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.get('/summary', getExpenseSummary);
router.post('/', validateBody(expenseCreateSchema), createExpense);
router.get('/', listExpenses);
router.get('/:id', getExpenseById);
router.patch('/:id', validateBody(expenseUpdateSchema), updateExpense);
router.delete('/:id', deleteExpense);

export default router;
