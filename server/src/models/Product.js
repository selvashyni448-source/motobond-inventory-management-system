import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    sku: { type: String, required: [true, 'SKU is required'], unique: true, uppercase: true, trim: true },
    category: { type: String, required: [true, 'Category is required'], trim: true },
    widthMm: { type: Number, required: [true, 'Width is required'], min: [1, 'Width must be at least 1 mm'] },
    thicknessMicron: { type: Number, required: [true, 'Thickness is required'], min: [1, 'Thickness must be at least 1 micron'] },
    brand: { type: String, required: [true, 'Brand is required'], trim: true },
    standardRollLength: { type: Number, required: [true, 'Standard roll length is required'], min: [1, 'Roll length must be at least 1 m'] },
    purchasePrice: { type: Number, required: [true, 'Purchase price is required'], min: [0, 'Purchase price cannot be negative'] },
    sellingPrice: { type: Number, required: [true, 'Selling price is required'], min: [0, 'Selling price cannot be negative'] },
    minStock: { type: Number, default: 0, min: [0, 'Minimum stock cannot be negative'] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
