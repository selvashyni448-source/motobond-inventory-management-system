import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Product from './models/Product.js';
import Vendor from './models/Vendor.js';
import Roll from './models/Roll.js';
import Transaction from './models/Transaction.js';

// npm run check-db  ->  tests the connection and prints record counts
connectDB()
  .then(async () => {
    const [p, v, r, t] = await Promise.all([Product.countDocuments(), Vendor.countDocuments(), Roll.countDocuments(), Transaction.countDocuments()]);
    console.log(`Products: ${p} | Vendors: ${v} | Rolls: ${r} | Transactions: ${t}`);
    if (p === 0) console.log('Database is empty. Run: npm run seed');
    await mongoose.disconnect();
  })
  .catch(() => process.exit(1));
