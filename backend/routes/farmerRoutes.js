import { Router } from 'express';
import {
  upsertFarmerProfile,
  getFarmerProfile,
  patchFarmerProfile,
  completeOnboarding,
} from '../controllers/farmerController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  farmerProfileSchema,
  farmerProfilePatchSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/profile', validateBody(farmerProfileSchema), upsertFarmerProfile);
router.get('/profile', getFarmerProfile);
router.patch('/profile', validateBody(farmerProfilePatchSchema), patchFarmerProfile);
router.post('/onboarding/complete', completeOnboarding);

export default router;
