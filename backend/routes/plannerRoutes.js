import { Router } from 'express';
import {
  getSeasonPlan,
  calculateAdhocPlan,
  getSeasonDeadline,
} from '../controllers/plannerController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.post('/calculate', calculateAdhocPlan);
router.get('/:seasonId/deadline', getSeasonDeadline);
router.get('/:seasonId', getSeasonPlan);

export default router;
