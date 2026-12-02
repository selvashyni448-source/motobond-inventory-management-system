import { Router } from 'express';
import Product from '../models/Product.js';
import Vendor from '../models/Vendor.js';
import Roll from '../models/Roll.js';
import Transaction from '../models/Transaction.js';
import { reserveSequence, formatRollId } from '../models/Counter.js';
import { asyncHandler, HttpError } from '../middleware/error.js';
import { listTransactions } from './transactions.js';
import { positiveNumber, nonNegativeNumber, round2, escapeRegex, requireId } from '../utils/helpers.js';

const router = Router();

// ---- Add new stock: creates one Roll document per roll received ----
router.post('/receive', asyncHandler(async (req, res) => {
  requireId(req.body.productId, 'Product');
  requireId(req.body.vendorId, 'Vendor');
  const { productId, vendorId, rolls, lengthPerRoll, pricePerMetre, invoiceNo, purchaseDate, note, performedBy } = req.body;

  const count = Number(rolls);
  if (!Number.isInteger(count) || count < 1 || count > 500) throw new HttpError(400, 'Number of rolls must be a whole number between 1 and 500');
  const length = positiveNumber(lengthPerRoll, 'Length per roll');
  const price = nonNegativeNumber(pricePerMetre ?? 0, 'Price per metre');

  const [product, vendor] = await Promise.all([Product.findById(productId), Vendor.findById(vendorId)]);
  if (!product) throw new HttpError(404, 'Select a valid product');
  if (!product.active) throw new HttpError(400, 'This product is deactivated');
  if (!vendor) throw new HttpError(404, 'Select a valid vendor');

  const date = purchaseDate ? new Date(purchaseDate) : new Date();
  if (Number.isNaN(date.getTime())) throw new HttpError(400, 'Invalid purchase date');
  if (date.getTime() > Date.now() + 24 * 3600 * 1000) throw new HttpError(400, 'Purchase date cannot be in the future');

  const last = await reserveSequence('roll', count);
  const docs = Array.from({ length: count }, (_, i) => ({
    rollId: formatRollId(last - count + 1 + i),
    product: product._id,
    vendor: vendor._id,
    originalLength: length,
    remainingLength: length,
    unitCost: price,
    invoiceNo: (invoiceNo || '').trim(),
    receivedAt: date,
  }));
  const created = await Roll.insertMany(docs);

  await Transaction.insertMany(
    created.map((r) => ({
      type: 'RECEIVE',
      product: product._id,
      roll: r._id,
      vendor: vendor._id,
      change: length,
      lengthBefore: 0,
      lengthAfter: length,
      unitPrice: price,
      invoiceNo: r.invoiceNo,
      note: (note || '').trim(),
      performedBy: (performedBy || '').trim(),
    }))
  );

  res.status(201).json({
    message: `${count} roll(s) of ${product.name} added`,
    totalMetres: round2(count * length),
    totalCost: round2(count * length * price),
    rolls: created.map((r) => ({ _id: r._id, rollId: r.rollId, length: r.originalLength })),
  });
}));

// ---- Cut tape from a roll ----
router.post('/cut', asyncHandler(async (req, res) => {
  const { length, reference, note, performedBy } = req.body;
  const rollId = requireId(req.body.rollId, 'Roll');
  const cutLength = positiveNumber(length, 'Cutting length');

  // Atomic guard: the update only matches if the roll is usable and long enough,
  // so two people cutting at the same time can never push a roll below zero.
  const updated = await Roll.findOneAndUpdate(
    { _id: rollId, status: 'available', remainingLength: { $gte: cutLength } },
    { $inc: { remainingLength: -cutLength } },
    { new: true }
  );

  if (!updated) {
    const roll = await Roll.findById(rollId).lean();
    if (!roll) throw new HttpError(404, 'Roll not found');
    if (roll.status !== 'available') throw new HttpError(400, `Roll ${roll.rollId} is ${roll.status} and cannot be cut`);
    throw new HttpError(400, `Cannot cut ${cutLength} m. Roll ${roll.rollId} has only ${round2(roll.remainingLength)} m left`);
  }

  updated.remainingLength = round2(updated.remainingLength);
  if (updated.remainingLength <= 0) updated.status = 'depleted';
  await updated.save();

  await Transaction.create({
    type: 'CUT',
    product: updated.product,
    roll: updated._id,
    vendor: updated.vendor,
    change: -cutLength,
    lengthBefore: round2(updated.remainingLength + cutLength),
    lengthAfter: updated.remainingLength,
    reference: (reference || '').trim(),
    note: (note || '').trim(),
    performedBy: (performedBy || '').trim(),
  });

  res.json({
    message: `Cut ${cutLength} m from ${updated.rollId}`,
    rollId: updated.rollId,
    cutLength,
    remainingLength: updated.remainingLength,
    status: updated.status,
  });
}));

// ---- Mark a roll damaged / unusable: removed from available inventory ----
router.post('/damage', asyncHandler(async (req, res) => {
  const { reason, performedBy } = req.body;
  const rollId = requireId(req.body.rollId, 'Roll');
  if (!reason || !reason.trim()) throw new HttpError(400, 'Please enter a reason');

  const roll = await Roll.findOneAndUpdate(
    { _id: rollId, status: 'available' },
    { status: 'damaged', damageReason: reason.trim() },
    { new: false }
  );
  if (!roll) throw new HttpError(400, 'Roll not found or already unavailable');

  await Transaction.create({
    type: 'DAMAGE',
    product: roll.product,
    roll: roll._id,
    vendor: roll.vendor,
    change: -roll.remainingLength,
    lengthBefore: roll.remainingLength,
    lengthAfter: 0,
    note: reason.trim(),
    performedBy: (performedBy || '').trim(),
  });
  res.json({ message: `${roll.rollId} marked as damaged and removed from available stock` });
}));

// ---- Manual correction of a roll's remaining length ----
router.post('/adjust', asyncHandler(async (req, res) => {
  const { newLength, reason, performedBy } = req.body;
  const rollId = requireId(req.body.rollId, 'Roll');
  if (!reason || !reason.trim()) throw new HttpError(400, 'Please enter a reason');
  const target = nonNegativeNumber(newLength, 'New length');

  const roll = await Roll.findById(rollId);
  if (!roll || roll.status === 'damaged') throw new HttpError(400, 'Roll not found or damaged');
  if (target > roll.originalLength) throw new HttpError(400, `New length cannot exceed original length (${roll.originalLength} m)`);

  const before = roll.remainingLength;
  roll.remainingLength = target;
  roll.status = target > 0 ? 'available' : 'depleted';
  await roll.save();

  await Transaction.create({
    type: 'ADJUST',
    product: roll.product,
    roll: roll._id,
    vendor: roll.vendor,
    change: round2(target - before),
    lengthBefore: before,
    lengthAfter: target,
    note: reason.trim(),
    performedBy: (performedBy || '').trim(),
  });
  res.json({ message: `${roll.rollId} adjusted to ${target} m` });
}));

// ---- Stock history (same data as GET /api/transactions) ----
router.get('/history', listTransactions);

export default router;
