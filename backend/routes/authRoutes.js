import { Router } from 'express';
import {
  register,
  login,
  getMe,
  logout,
  updateAuthProfile,
  changePassword,
  deleteAccount,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import {
  registerSchema,
  loginSchema,
  updateAuthProfileSchema,
  changePasswordSchema,
} from '../validators/schemas.js';

const router = Router();

router.post('/register', authRateLimiter, validateBody(registerSchema), register);
router.post('/login', authRateLimiter, validateBody(loginSchema), login);
router.get('/me', requireAuth, getMe);
router.post('/logout', logout);
router.patch('/profile', requireAuth, validateBody(updateAuthProfileSchema), updateAuthProfile);
router.patch('/change-password', requireAuth, validateBody(changePasswordSchema), changePassword);
router.delete('/account', requireAuth, deleteAccount);

export default router;
