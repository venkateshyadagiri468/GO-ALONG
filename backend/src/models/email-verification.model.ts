import { Schema, model } from 'mongoose';

const emailVerificationSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  fullName: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  passwordHash: { type: String, required: true },
  otpHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  lastSentAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
}, { timestamps: true });

export const EmailVerification = model('EmailVerification', emailVerificationSchema);
