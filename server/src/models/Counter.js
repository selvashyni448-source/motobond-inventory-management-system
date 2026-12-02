import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } });
const Counter = mongoose.model('Counter', counterSchema);

// Reserves `count` sequence numbers atomically and returns the last one.
export async function reserveSequence(name, count = 1) {
  const doc = await Counter.findByIdAndUpdate(name, { $inc: { seq: count } }, { new: true, upsert: true });
  return doc.seq;
}

export const formatRollId = (n) => `RL-${String(n).padStart(6, '0')}`;

export default Counter;
