import { Router } from 'express';
import { createOrder, getUserOrder, listUserOrders } from '../controllers/orderController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireDatabase } from '../middleware/requireDatabase.js';

const router = Router();

router.use(requireDatabase);
router.use(requireAuth);
router.get('/', listUserOrders);
router.get('/:id', getUserOrder);
router.post('/', createOrder);

export default router;
