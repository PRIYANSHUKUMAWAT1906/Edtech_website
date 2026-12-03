import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { postChatMessage } from '../controllers/chatController.js';

const router = Router();

const chatRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Techbuddy is busy. Please try again in a few minutes.' },
});

router.post('/', chatRateLimit, postChatMessage);

export default router;
