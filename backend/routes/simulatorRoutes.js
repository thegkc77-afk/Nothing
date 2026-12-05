import { Router } from 'express';
import {
  simulateCalculate,
  simulateCompare,
  applySimulation,
} from '../controllers/simulatorController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { simulatorInputSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/calculate', validateBody(simulatorInputSchema), simulateCalculate);
router.post('/compare', validateBody(simulatorInputSchema), simulateCompare);
router.post('/apply', validateBody(simulatorInputSchema), applySimulation);

export default router;
