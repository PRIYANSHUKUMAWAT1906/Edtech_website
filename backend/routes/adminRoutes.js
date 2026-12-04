import { Router } from 'express';
import {
  createProduct,
  getAdminProfile,
  getAnyOrder,
  listAdminProducts,
  listAllOrders,
  updateProduct,
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireDatabase } from '../middleware/requireDatabase.js';

const router = Router();

router.use(requireDatabase, requireAuth, requireAdmin);
router.get('/me', getAdminProfile);
router.get('/products', listAdminProducts);
router.post('/products', createProduct);
router.patch('/products/:id', updateProduct);
router.get('/orders', listAllOrders);
router.get('/orders/:id', getAnyOrder);

export default router;
