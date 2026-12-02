import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Roll from '../models/Roll.js';
import Transaction from '../models/Transaction.js';
import { asyncHandler, HttpError } from '../middleware/error.js';
import { escapeRegex } from '../utils/helpers.js';

const router = Router();

// List every roll with filters: ?status=available|depleted|damaged &product= &vendor= &search= &page= &limit=
router.get('/', asyncHandler(async (req, res) => {
  const { status, product, vendor, search } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(200, parseInt(req.query.limit, 10) || 25);

  for (const [k, v] of Object.entries({ product, vendor })) {
    if (v && !mongoose.isValidObjectId(v)) throw new HttpError(400, `Invalid ${k}`);
  }
  const filter = {};
  if (status) filter.status = status;
  if (product) filter.product = product;
  if (vendor) filter.vendor = vendor;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    const products = await Product.find({ $or: [{ name: rx }, { sku: rx }] }).select('_id').lean();
    filter.$or = [{ rollId: rx }, { invoiceNo: rx }, { product: { $in: products.map((p) => p._id) } }];
  }

  const [items, total] = await Promise.all([
    Roll.find(filter)
      .populate('product', 'name sku category')
      .populate('vendor', 'name')
      .sort({ rollId: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Roll.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}));

// One roll with its full movement history
router.get('/:id', asyncHandler(async (req, res) => {
  const key = req.params.id;
  const filter = mongoose.isValidObjectId(key) ? { $or: [{ _id: key }, { rollId: key }] } : { rollId: key.toUpperCase() };
  const roll = await Roll.findOne(filter).populate('product', 'name sku category widthMm thicknessMicron brand').populate('vendor', 'name phone email').lean();
  if (!roll) throw new HttpError(404, 'Roll not found');
  const transactions = await Transaction.find({ roll: roll._id }).sort({ createdAt: 1 }).lean();
  res.json({ ...roll, transactions });
}));

export default router;
