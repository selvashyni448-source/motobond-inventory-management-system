import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Roll from '../models/Roll.js';
import Transaction from '../models/Transaction.js';
import { asyncHandler, HttpError } from '../middleware/error.js';
import { escapeRegex } from '../utils/helpers.js';

const router = Router();
const checkId = (v, label) => {
  if (v && !mongoose.isValidObjectId(v)) throw new HttpError(400, `Invalid ${label}`);
};

// Shared by GET /api/transactions and GET /api/stock/history
export const listTransactions = asyncHandler(async (req, res) => {
  const { type, search, from, to, product, vendor, roll } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);

  ['product', 'vendor', 'roll'].forEach((k) => checkId(req.query[k], k));
  const filter = {};
  if (type) filter.type = type.toUpperCase();
  if (product) filter.product = product;
  if (vendor) filter.vendor = vendor;
  if (roll) filter.roll = roll;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(`${to}T23:59:59.999Z`);
  }
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    const [products, rolls] = await Promise.all([
      Product.find({ $or: [{ name: rx }, { sku: rx }] }).select('_id').lean(),
      Roll.find({ rollId: rx }).select('_id').lean(),
    ]);
    filter.$or = [{ product: { $in: products.map((p) => p._id) } }, { roll: { $in: rolls.map((r) => r._id) } }];
  }

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .populate('product', 'name sku')
      .populate('roll', 'rollId')
      .populate('vendor', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Transaction.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

router.get('/', listTransactions);

router.get('/:id', asyncHandler(async (req, res) => {
  checkId(req.params.id, 'transaction id');
  const tx = await Transaction.findById(req.params.id)
    .populate('product', 'name sku category')
    .populate('roll', 'rollId originalLength remainingLength status')
    .populate('vendor', 'name phone email')
    .lean();
  if (!tx) throw new HttpError(404, 'Transaction not found');
  res.json(tx);
}));

export default router;
