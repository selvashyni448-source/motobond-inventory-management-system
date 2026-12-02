import Roll from '../models/Roll.js';
import Product from '../models/Product.js';
import { round2, escapeRegex } from './helpers.js';

// Available inventory per product, built only from rolls that are usable.
export async function stockByProduct() {
  const rows = await Roll.aggregate([
    { $match: { status: 'available', remainingLength: { $gt: 0 } } },
    {
      $group: {
        _id: '$product',
        rollCount: { $sum: 1 },
        totalLength: { $sum: '$remainingLength' },
        value: { $sum: { $multiply: ['$remainingLength', '$unitCost'] } },
      },
    },
  ]);
  return new Map(rows.map((r) => [String(r._id), r]));
}

export async function inventoryList({ search, category, status, activeOnly = true } = {}) {
  const filter = {};
  if (activeOnly) filter.active = true;
  if (category) filter.category = category;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { sku: rx }];
  }

  const [products, stock] = await Promise.all([Product.find(filter).sort({ name: 1 }).lean(), stockByProduct()]);

  let items = products.map((p) => {
    const s = stock.get(String(p._id));
    const totalLength = round2(s?.totalLength || 0);
    return {
      ...p,
      rollCount: s?.rollCount || 0,
      totalLength,
      stockValue: round2(s?.value || 0),
      lowStock: p.minStock > 0 && totalLength < p.minStock,
    };
  });

  if (status === 'low') items = items.filter((i) => i.lowStock);
  if (status === 'out') items = items.filter((i) => i.rollCount === 0);
  if (status === 'in') items = items.filter((i) => i.rollCount > 0);
  return items;
}
