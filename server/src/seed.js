import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Product from './models/Product.js';
import Vendor from './models/Vendor.js';
import Roll from './models/Roll.js';
import Transaction from './models/Transaction.js';
import { pathToFileURL } from 'url';
import Counter, { formatRollId } from './models/Counter.js';

// small deterministic generator so the sample data is the same on every machine
let state = 20240611;
const rand = () => ((state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296);
const between = (a, b) => a + rand() * (b - a);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const r2 = (n) => Math.round(n * 100) / 100;

const vendorData = [
  { name: 'Shree Adhesives Pvt Ltd', contactPerson: 'Ramesh Iyer', email: 'sales@shreeadhesives.example', phone: '+91 98400 11201', address: 'Ambattur Industrial Estate, Chennai' },
  { name: 'Precision Tapes & Films', contactPerson: 'Anita Verma', email: 'orders@precisiontapes.example', phone: '+91 98450 22302', address: 'Peenya, Bengaluru' },
  { name: 'Bharat Bonding Solutions', contactPerson: 'Sanjay Patil', email: 'info@bharatbonding.example', phone: '+91 98220 33403', address: 'Chakan MIDC, Pune' },
  { name: 'Coromandel Industrial Supplies', contactPerson: 'K. Murugan', email: 'sales@coromandelind.example', phone: '+91 98410 44504', address: 'Guindy, Chennai' },
  { name: 'Nippon Tapes India', contactPerson: 'Priya Nair', email: 'india@nipponTapes.example', phone: '+91 98860 55605', address: 'Hosur, Tamil Nadu' },
  { name: 'Delta Converting Works', contactPerson: 'Vikram Shah', email: 'contact@deltaconverting.example', phone: '+91 98250 66706', address: 'Vapi, Gujarat' },
  { name: 'Sigma Polymers & Tapes', contactPerson: 'Deepa Menon', email: 'sales@sigmapolymers.example', phone: '+91 98470 77807', address: 'Kochi, Kerala' },
  { name: 'Apex Adhesive Traders', contactPerson: 'Mohan Das', email: 'apex@apextraders.example', phone: '+91 98300 88908', address: 'Sriperumbudur, Tamil Nadu' },
];

const categories = [
  { name: 'Double-Sided Foam Tape', code: 'DSF', short: 'Foam DS', thick: [800, 1000, 1200, 1600], len: [25, 33], price: [9, 18] },
  { name: 'Double-Sided Acrylic Tape', code: 'DSA', short: 'Acrylic DS', thick: [100, 150, 230, 300], len: [50, 100], price: [6, 14] },
  { name: 'VHB Mounting Tape', code: 'VHB', short: 'VHB', thick: [640, 1100, 1500], len: [33, 66], price: [28, 55] },
  { name: 'Masking Tape', code: 'MSK', short: 'Masking', thick: [110, 130, 150], len: [50, 66], price: [2, 5] },
  { name: 'PET Tape', code: 'PET', short: 'PET', thick: [25, 36, 50, 75], len: [66, 100], price: [3, 8] },
  { name: 'Aluminium Foil Tape', code: 'ALF', short: 'Foil', thick: [50, 75, 100], len: [30, 50], price: [6, 13] },
  { name: 'Cloth Tape', code: 'CLT', short: 'Cloth', thick: [180, 220, 280], len: [25, 50], price: [4, 9] },
  { name: 'Reflective Tape', code: 'RFL', short: 'Reflective', thick: [180, 250, 350], len: [25, 45], price: [20, 42] },
  { name: 'Surface Protection Film', code: 'SPF', short: 'Protection Film', thick: [50, 70, 100], len: [100, 200], price: [3, 7] },
  { name: 'Sealing & Gasket Tape', code: 'SGT', short: 'Gasket', thick: [1000, 1500, 2000], len: [10, 20], price: [14, 30] },
];
const brands = ['3M', 'tesa', 'Nitto', 'Avery Dennison', 'Lohmann', 'Scapa', 'Intertape', 'Shurtape'];
const widths = [6, 9, 10, 12, 15, 19, 20, 24, 25, 30, 38, 48, 50, 100];

export async function seedDatabase() {
  await Promise.all([Product.deleteMany(), Vendor.deleteMany(), Roll.deleteMany(), Transaction.deleteMany(), Counter.deleteMany()]);

  const vendors = await Vendor.insertMany(vendorData);

  const productDocs = [];
  for (let i = 0; i < 200; i++) {
    const c = categories[i % categories.length];
    const brand = brands[(i * 3 + Math.floor(i / 10)) % brands.length];
    const width = widths[(i * 7 + Math.floor(i / 10)) % widths.length];
    const thick = c.thick[i % c.thick.length];
    const standardRollLength = pick(c.len);
    const purchasePrice = r2(between(c.price[0], c.price[1]));
    productDocs.push({
      name: `${brand} ${c.short} ${width}mm x ${thick}µm`,
      sku: `MBI-${c.code}-${String(i + 1).padStart(3, '0')}`,
      category: c.name,
      widthMm: width,
      thicknessMicron: thick,
      brand,
      standardRollLength,
      purchasePrice,
      sellingPrice: r2(purchasePrice * between(1.25, 1.6)),
      minStock: Math.round(standardRollLength * between(1.5, 3)),
      active: true,
    });
  }
  const products = await Product.insertMany(productDocs);

  let seq = 0;
  const rollDocs = [];
  const meta = [];
  for (const p of products) {
    const n = Math.floor(rand() * 5); // 0 to 4 rolls, some products deliberately empty / low
    for (let k = 0; k < n; k++) {
      seq += 1;
      const vendor = pick(vendors);
      const original = p.standardRollLength;
      const cutFraction = rand() < 0.55 ? between(0.1, 0.85) : 0;
      const remaining = r2(original * (1 - cutFraction));
      const daysAgo = Math.floor(between(3, 120));
      const received = new Date(Date.now() - daysAgo * 86400000);
      rollDocs.push({
        rollId: formatRollId(seq), product: p._id, vendor: vendor._id,
        originalLength: original, remainingLength: remaining, unitCost: p.purchasePrice,
        invoiceNo: `INV-${2026}-${String(1000 + seq)}`, receivedAt: received,
      });
      meta.push({ received, daysAgo });
    }
  }
  const rolls = await Roll.insertMany(rollDocs);
  await Counter.create({ _id: 'roll', seq });

  const people = ['Arun', 'Karthik', 'Suresh', 'Divya', 'Manoj'];
  const tx = [];
  rolls.forEach((r, i) => {
    const { received, daysAgo } = meta[i];
    tx.push({
      type: 'RECEIVE', product: r.product, roll: r._id, vendor: r.vendor, change: r.originalLength,
      lengthBefore: 0, lengthAfter: r.originalLength, unitPrice: r.unitCost, invoiceNo: r.invoiceNo,
      performedBy: pick(people), createdAt: received, updatedAt: received,
    });
    const used = r2(r.originalLength - r.remainingLength);
    if (used > 0) {
      const when = new Date(received.getTime() + Math.max(1, daysAgo - 1) * 0.5 * 86400000);
      tx.push({
        type: 'CUT', product: r.product, roll: r._id, vendor: r.vendor, change: -used,
        lengthBefore: r.originalLength, lengthAfter: r.remainingLength,
        reference: `JOB-${Math.floor(between(1000, 9999))}`, performedBy: pick(people), createdAt: when, updatedAt: when,
      });
    }
  });
  await Transaction.insertMany(tx);

  console.log(`✔ Sample data loaded: ${vendors.length} vendors, ${products.length} products, ${rolls.length} rolls, ${tx.length} transactions`);
}

// `npm run seed` runs this file directly
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  connectDB()
    .then(seedDatabase)
    .then(() => mongoose.disconnect())
    .catch((e) => { console.error(e); process.exit(1); });
}
