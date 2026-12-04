import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getCurrentUser, login, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireDatabase } from '../middleware/requireDatabase.js';

const router = Router();

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

router.use(requireDatabase);
router.post('/register', authRateLimit, register);
router.post('/login', authRateLimit, login);
router.get('/me', requireAuth, getCurrentUser);

export default router;
