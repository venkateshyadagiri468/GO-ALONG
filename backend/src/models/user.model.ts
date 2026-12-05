import { Schema, model } from 'mongoose';

const userSchema = new Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  dateOfBirth: { type: Date, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  emailVerified: { type: Boolean, default: true },
  profileImageUrl: { type: String, default: null },
  displayName: { type: String, trim: true, maxlength: 50, default: '' },
  city: { type: String, trim: true, maxlength: 100, default: '' },
  preferredLanguages: { type: [String], default: [] },
  interests: { type: [String], default: [] },
  sessionPreferences: { type: [String], default: [] },
  intro: { type: String, trim: true, maxlength: 500, default: '' },
  onboardingComplete: { type: Boolean, default: false },
}, { timestamps: true });

export const User = model('User', userSchema);
