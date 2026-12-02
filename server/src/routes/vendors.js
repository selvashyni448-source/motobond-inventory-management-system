import { Router } from 'express';
import mongoose from 'mongoose';
import Vendor from '../models/Vendor.js';
import Transaction from '../models/Transaction.js';
import { asyncHandler, HttpError } from '../middleware/error.js';
import { round2 } from '../utils/helpers.js';

const router = Router();
const fields = ['name', 'contactPerson', 'email', 'phone', 'address', 'gstin'];
const pick = (body) => Object.fromEntries(fields.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

router.get('/', asyncHandler(async (req, res) => {
  const filter = req.query.active === 'true' ? { active: true } : {};
  const [vendors, totals] = await Promise.all([
    Vendor.find(filter).sort({ name: 1 }).lean(),
    Transaction.aggregate([
      { $match: { type: 'RECEIVE' } },
      { $group: { _id: '$vendor', rolls: { $sum: 1 }, metres: { $sum: '$change' }, spend: { $sum: { $multiply: ['$change', '$unitPrice'] } } } },
    ]),
  ]);
  const map = new Map(totals.map((t) => [String(t._id), t]));
  res.json(
    vendors.map((v) => {
      const t = map.get(String(v._id));
      return { ...v, rollsPurchased: t?.rolls || 0, metresPurchased: round2(t?.metres || 0), totalSpend: round2(t?.spend || 0) };
    })
  );
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id).lean();
  if (!vendor) throw new HttpError(404, 'Vendor not found');
  res.json(vendor);
}));

// Vendor-wise purchase history + products bought from this vendor
router.get('/:id/purchases', asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id).lean();
  if (!vendor) throw new HttpError(404, 'Vendor not found');
  const vendorId = new mongoose.Types.ObjectId(req.params.id);

  const [history, products] = await Promise.all([
    Transaction.find({ type: 'RECEIVE', vendor: vendorId })
      .populate('product', 'name sku')
      .populate('roll', 'rollId')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean(),
    Transaction.aggregate([
      { $match: { type: 'RECEIVE', vendor: vendorId } },
      { $group: { _id: '$product', rolls: { $sum: 1 }, metres: { $sum: '$change' }, spend: { $sum: { $multiply: ['$change', '$unitPrice'] } }, lastPurchase: { $max: '$createdAt' } } },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      { $project: { _id: 1, rolls: 1, metres: 1, spend: 1, lastPurchase: 1, name: '$product.name', sku: '$product.sku' } },
      { $sort: { name: 1 } },
    ]),
  ]);
  res.json({ vendor, history, products });
}));

router.post('/', asyncHandler(async (req, res) => {
  res.status(201).json(await Vendor.create(pick(req.body)));
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!vendor) throw new HttpError(404, 'Vendor not found');
  res.json(vendor);
}));

router.patch('/:id/active', asyncHandler(async (req, res) => {
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, { active: Boolean(req.body.active) }, { new: true });
  if (!vendor) throw new HttpError(404, 'Vendor not found');
  res.json(vendor);
}));

export default router;
