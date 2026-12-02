import { Router } from 'express';
import { asyncHandler } from '../middleware/error.js';
import { inventoryList } from '../utils/stock.js';

const router = Router();

// Product-level stock: roll count + total metres, with search and filters
router.get('/', asyncHandler(async (req, res) => {
  const { search, category, status } = req.query;
  res.json(await inventoryList({ search, category, status }));
}));

export default router;
