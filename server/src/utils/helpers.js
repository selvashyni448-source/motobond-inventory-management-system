import mongoose from 'mongoose';
import { HttpError } from '../middleware/error.js';

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function positiveNumber(value, label) {
  const n = Number(value);
  if (value === '' || value === null || value === undefined || !Number.isFinite(n) || n <= 0) {
    throw new HttpError(400, `${label} must be a number greater than 0`);
  }
  return round2(n);
}

export function nonNegativeNumber(value, label) {
  const n = Number(value);
  if (value === '' || value === null || value === undefined || !Number.isFinite(n) || n < 0) {
    throw new HttpError(400, `${label} must be 0 or more`);
  }
  return round2(n);
}

// Rejects missing / malformed ids so an undefined value can never widen a query filter.
export function requireId(value, label) {
  if (typeof value !== 'string' || !mongoose.isValidObjectId(value)) {
    throw new HttpError(400, `${label} is required`);
  }
  return value;
}
