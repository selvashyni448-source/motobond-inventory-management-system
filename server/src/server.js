import 'dotenv/config';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/error.js';
import products from './routes/products.js';
import vendors from './routes/vendors.js';
import inventory from './routes/inventory.js';
import stock from './routes/stock.js';
import rolls from './routes/rolls.js';
import transactions from './routes/transactions.js';
import dashboard from './routes/dashboard.js';
import enquiries from './routes/enquiries.js';
import Product from './models/Product.js';
import { seedDatabase } from './seed.js';

const app = express();
const origins = process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((s) => s.trim()) : true;

app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.get('/', (req, res) => {
  res.send('Motobond Industries - Backend API is running!');
});

const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', company: 'Motobond Industries', database: dbStates[mongoose.connection.readyState] })
);

// If MongoDB is not connected, answer with a readable message instead of a crash / 500
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  res.status(503).json({ message: 'Database is not connected. Check MONGO_URI in server/.env and your Atlas network access, then see the server terminal.' });
});

app.use('/api/products', products);
app.use('/api/vendors', vendors);
app.use('/api/inventory', inventory);
app.use('/api/stock', stock);
app.use('/api/rolls', rolls);
app.use('/api/transactions', transactions);
app.use('/api/dashboard', dashboard);
app.use('/api/enquiries', enquiries);

// Production: serve the built React app from the same server (run `npm run build` first)
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '1d', index: false }));
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5050;

async function connectWithRetry() {
  for (;;) {
    try {
      await connectDB();
      break;
    } catch {
      console.error('  Retrying in 8 seconds...\n');
      await new Promise((r) => setTimeout(r, 8000));
    }
  }
  if (process.env.AUTO_SEED !== 'false' && (await Product.countDocuments()) === 0) {
    console.log('Empty database detected, loading sample data...');
    await seedDatabase();
  }
  console.log('✔ Ready. Open the website and the portals.');
}

const server = app.listen(PORT, () => {
  console.log(`✔ API listening on http://localhost:${PORT}`);
  connectWithRetry().catch((e) => console.error('Startup error:', e));
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n✖ Port ${PORT} is already in use. Change PORT in server/.env (and the proxy target in client/vite.config.js).\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
