import { Router } from 'express';
import {
  createSeason,
  listSeasons,
  getSeasonById,
  updateSeason,
} from '../controllers/seasonController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { seasonCreateSchema, seasonUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/', validateBody(seasonCreateSchema), createSeason);
router.get('/', listSeasons);
router.get('/:id', getSeasonById);
router.patch('/:id', validateBody(seasonUpdateSchema), updateSeason);

export default router;
