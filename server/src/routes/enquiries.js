import { Router } from 'express';
import Enquiry from '../models/Enquiry.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

router.post('/', asyncHandler(async (req, res) => {
  const { name, company, email, phone, message } = req.body;
  await Enquiry.create({ name, company, email, phone, message });
  res.status(201).json({ message: 'Thank you. Our team will get back to you shortly.' });
}));

router.get('/', asyncHandler(async (req, res) => {
  res.json(await Enquiry.find().sort({ createdAt: -1 }).limit(100).lean());
}));

export default router;
