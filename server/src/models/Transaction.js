import mongoose from 'mongoose';

// Audit trail: every receipt, cut, adjustment and damage write-off is stored here.
const transactionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['RECEIVE', 'CUT', 'ADJUST', 'DAMAGE'], required: true, index: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    roll: { type: mongoose.Schema.Types.ObjectId, ref: 'Roll', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    change: { type: Number, required: true }, // signed metres (+ received, - consumed)
    lengthBefore: { type: Number, required: true },
    lengthAfter: { type: Number, required: true },
    unitPrice: { type: Number, default: 0 },
    invoiceNo: { type: String, default: '' },
    reference: { type: String, default: '' }, // job / work order for cuts
    note: { type: String, default: '' },
    performedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

transactionSchema.index({ createdAt: -1 });

export default mongoose.model('Transaction', transactionSchema);
