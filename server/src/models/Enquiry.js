import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    company: { type: String, trim: true, default: '' },
    email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
    phone: { type: String, trim: true, default: '' },
    message: { type: String, required: [true, 'Message is required'], trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

export default mongoose.model('Enquiry', enquirySchema);
