import mongoose from 'mongoose';

// One document per physical roll. remainingLength is updated in place after each cut.
const rollSchema = new mongoose.Schema(
  {
    rollId: { type: String, required: true, unique: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    originalLength: { type: Number, required: true, min: 0.01 },
    remainingLength: { type: Number, required: true, min: 0 },
    unitCost: { type: Number, default: 0, min: 0 }, // purchase cost per metre
    invoiceNo: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['available', 'depleted', 'damaged'], default: 'available', index: true },
    damageReason: { type: String, default: '' },
    receivedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Roll', rollSchema);
