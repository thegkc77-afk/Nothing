import { Router } from 'express';
import {
  createHarvestRecord,
  listHarvestRecords,
  updateHarvestRecord,
  deleteHarvestRecord,
} from '../controllers/harvestController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { harvestCreateSchema, harvestUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/', validateBody(harvestCreateSchema), createHarvestRecord);
router.get('/', listHarvestRecords);
router.patch('/:id', validateBody(harvestUpdateSchema), updateHarvestRecord);
router.delete('/:id', deleteHarvestRecord);

export default router;
