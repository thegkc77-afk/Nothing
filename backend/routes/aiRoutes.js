import { Router } from 'express';
import {
  generateAIPlan,
  chatAI,
  getLatestAIPlan,
} from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import { aiChatSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/generate-plan', aiRateLimiter, generateAIPlan);
router.post('/chat', aiRateLimiter, validateBody(aiChatSchema), chatAI);
router.get('/latest-plan', getLatestAIPlan);

export default router;
