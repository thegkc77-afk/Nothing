import { Router } from 'express';
import {
  createGoal,
  listGoals,
  getGoalById,
  updateGoal,
  deleteGoal,
  addGoalSavings,
  archiveGoal,
} from '../controllers/goalController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  goalCreateSchema,
  goalUpdateSchema,
  goalSavingsSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/', validateBody(goalCreateSchema), createGoal);
router.get('/', listGoals);
router.get('/:id', getGoalById);
router.patch('/:id', validateBody(goalUpdateSchema), updateGoal);
router.delete('/:id', deleteGoal);
router.post('/:id/savings', validateBody(goalSavingsSchema), addGoalSavings);
router.patch('/:id/archive', archiveGoal);

export default router;
