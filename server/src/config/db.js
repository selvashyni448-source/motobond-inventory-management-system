import mongoose from 'mongoose';

export function describeMongoError(err, uri) {
  const m = String(err.message || err);
  const lines = [];
  if (/bad auth|Authentication failed/i.test(m)) lines.push('Wrong username or password in MONGO_URI. Special characters in the password must be URL-encoded (@ becomes %40).');
  else if (/ENOTFOUND|querySrv|ECONNREFUSED.*27017|getaddrinfo/i.test(m) && uri.startsWith('mongodb+srv')) lines.push('Could not resolve the Atlas host. Check the cluster address and your internet connection.');
  else if (/ECONNREFUSED/i.test(m)) lines.push('Nothing is listening on that address. Start MongoDB locally, or use your Atlas connection string.');
  else if (/ServerSelectionError|Server selection timed out|whitelist|IP/i.test(m)) lines.push('Atlas is blocking this computer. In Atlas go to Network Access, then Add IP Address, then "Allow access from anywhere" (0.0.0.0/0), and wait 1 minute.');
  else lines.push(m);
  return lines.join('\n');
}

export default async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/motobond_inventory';
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  } catch (err) {
    console.error('\n✖ MongoDB connection failed:', uri.replace(/\/\/.*@/, '//***:***@'));
    console.error('  ' + describeMongoError(err, uri).split('\n').join('\n  '));
    throw err;
  }
  console.log(`✔ MongoDB connected: database "${mongoose.connection.name}" on ${mongoose.connection.host}`);
}
