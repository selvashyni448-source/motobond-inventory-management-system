import { Router } from 'express';
import Product from '../models/Product.js';
import Roll from '../models/Roll.js';
import Transaction from '../models/Transaction.js';
import { asyncHandler } from '../middleware/error.js';
import { inventoryList } from '../utils/stock.js';
import { round2 } from '../utils/helpers.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const [totalProducts, totals, items, recent] = await Promise.all([
    Product.countDocuments({ active: true }),
    Roll.aggregate([
      { $match: { status: 'available', remainingLength: { $gt: 0 } } },
      { $group: { _id: null, rolls: { $sum: 1 }, metres: { $sum: '$remainingLength' }, value: { $sum: { $multiply: ['$remainingLength', '$unitCost'] } } } },
    ]),
    inventoryList({ status: 'low' }),
    Transaction.find().populate('product', 'name sku').populate('roll', 'rollId').sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  const t = totals[0] || { rolls: 0, metres: 0, value: 0 };
  res.json({
    totalProducts,
    totalRolls: t.rolls,
    totalMetres: round2(t.metres),
    totalValue: round2(t.value),
    lowStockCount: items.length,
    lowStock: items.sort((a, b) => a.totalLength / a.minStock - b.totalLength / b.minStock).slice(0, 15),
    recentMovements: recent,
  });
}));

export default router;
