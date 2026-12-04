import { Router } from 'express';
import { getProduct, listProducts } from '../controllers/productController.js';
import { requireDatabase } from '../middleware/requireDatabase.js';

const router = Router();

router.use(requireDatabase);
router.get('/', listProducts);
router.get('/:id', getProduct);

export default router;
