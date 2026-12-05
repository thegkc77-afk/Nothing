import { Router } from 'express';
import {
  createBuyerOffer,
  listBuyerOffers,
  updateBuyerOffer,
  deleteBuyerOffer,
  compareBuyerOffers,
} from '../controllers/buyerController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { buyerOfferSchema, buyerOfferUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/compare', compareBuyerOffers);
router.post('/', validateBody(buyerOfferSchema), createBuyerOffer);
router.get('/', listBuyerOffers);
router.patch('/:id', validateBody(buyerOfferUpdateSchema), updateBuyerOffer);
router.delete('/:id', deleteBuyerOffer);

export default router;
