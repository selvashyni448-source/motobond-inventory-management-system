import { Router } from 'express';
import Product from '../models/Product.js';
import Roll from '../models/Roll.js';
import { asyncHandler, HttpError } from '../middleware/error.js';
import { escapeRegex } from '../utils/helpers.js';

const router = Router();

const pick = (body) => {
  const keys = ['name', 'sku', 'category', 'widthMm', 'thicknessMicron', 'brand', 'standardRollLength', 'purchasePrice', 'sellingPrice', 'minStock'];
  return Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
};

router.get('/', asyncHandler(async (req, res) => {
  const { search, category, active } = req.query;
  const filter = {};
  if (active === 'true') filter.active = true;
  if (active === 'false') filter.active = false;
  if (category) filter.category = category;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { sku: rx }, { brand: rx }];
  }
  res.json(await Product.find(filter).sort({ name: 1 }).lean());
}));

router.get('/categories', asyncHandler(async (req, res) => {
  res.json((await Product.distinct('category')).sort());
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
}));

// Individual rolls of a product, with remaining length per roll
router.get('/:id/rolls', asyncHandler(async (req, res) => {
  const filter = { product: req.params.id };
  if (req.query.status !== 'all') {
    filter.status = 'available';
    filter.remainingLength = { $gt: 0 };
  }
  const rolls = await Roll.find(filter).populate('vendor', 'name').sort({ receivedAt: 1, rollId: 1 }).lean();
  res.json(rolls);
}));

router.post('/', asyncHandler(async (req, res) => {
  const product = await Product.create(pick(req.body));
  res.status(201).json(product);
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
}));

// Deactivate / reactivate (products are never hard-deleted so history stays intact)
router.patch('/:id/active', asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { active: Boolean(req.body.active) }, { new: true });
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
}));

export default router;
