import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { EmailVerification } from '../models/email-verification.model.js';
import { PasswordReset } from '../models/password-reset.model.js';
import { User } from '../models/user.model.js';
import { env } from '../config/env.js';
import { sendPasswordResetCode, sendVerificationCode } from './email.service.js';
import { createAccessToken } from '../utils/jwt.js';

function hashCode(code: string): Buffer {
  return createHash('sha256').update(`${env.JWT_SECRET}:${code}`).digest();
}

function assertAtLeast18(dobIso: string): Date {
  const [yStr, mStr, dStr] = dobIso.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw Object.assign(new Error('Invalid date of birth'), { status: 400 });
  }

  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const eighteenthBirthday = new Date(Date.UTC(year + 18, month - 1, day));
  if (eighteenthBirthday.getTime() > todayUtc.getTime()) {
    throw Object.assign(new Error('You must be at least 18 years old to register'), { status: 400 });
  }

  return parsed;
}

export async function requestEmailCode(input: {
  fullName: string; dateOfBirth: string; email: string; password: string;
}): Promise<void> {
  const verifiedDob = assertAtLeast18(input.dateOfBirth);
  const email = input.email.toLowerCase().trim();
  if (await User.exists({ email })) throw Object.assign(new Error('An account with this email already exists'), { status: 409 });

  const pending = await EmailVerification.findOne({ email });
  if (pending && Date.now() - pending.lastSentAt.getTime() < 60_000) {
    throw Object.assign(new Error('Please wait before requesting another code'), { status: 429 });
  }

  const code = randomInt(100000, 1000000).toString();
  const passwordHash = await bcrypt.hash(input.password, 12);
  const now = new Date();
  await EmailVerification.findOneAndUpdate({ email }, {
    email,
    fullName: input.fullName.trim(),
    dateOfBirth: verifiedDob,
    passwordHash,
    otpHash: hashCode(code).toString('hex'),
    expiresAt: new Date(now.getTime() + 10 * 60_000),
    lastSentAt: now,
    attempts: 0,
  }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });

  try {
    await sendVerificationCode(email, input.fullName.trim(), code);
  } catch (error) {
    await EmailVerification.deleteOne({ email });
    throw error;
  }
}

export async function verifyEmailCode(emailInput: string, code: string): Promise<{ token: string; user: unknown }> {
  const email = emailInput.toLowerCase().trim();
  const pending = await EmailVerification.findOne({ email });
  if (!pending || pending.expiresAt.getTime() <= Date.now()) {
    throw Object.assign(new Error('Verification code is invalid or expired'), { status: 400 });
  }
  if (pending.attempts >= 5) {
    await EmailVerification.deleteOne({ _id: pending._id });
    throw Object.assign(new Error('Too many attempts. Request a new code.'), { status: 429 });
  }

  const expected = Buffer.from(pending.otpHash, 'hex');
  const actual = hashCode(code);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    pending.attempts += 1;
    await pending.save();
    throw Object.assign(new Error('Verification code is invalid or expired'), { status: 400 });
  }

  const user = await User.create({
    fullName: pending.fullName,
    dateOfBirth: pending.dateOfBirth,
    email: pending.email,
    passwordHash: pending.passwordHash,
  });
  await EmailVerification.deleteOne({ _id: pending._id });
  return { token: createAccessToken(user.id), user: publicUser(user) };
}

export async function login(emailInput: string, password: string): Promise<{ token: string; user: unknown }> {
  const user = await User.findOne({ email: emailInput.toLowerCase().trim() }).select('+passwordHash');
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !passwordMatches) {
    throw Object.assign(new Error('Email or password is incorrect'), { status: 401 });
  }
  return { token: createAccessToken(user.id), user: publicUser(user) };
}

export async function requestPasswordResetCode(emailInput: string): Promise<void> {
  const email = emailInput.toLowerCase().trim();
  const user = await User.findOne({ email }).select('fullName');
  // Keep the same response for known and unknown addresses to avoid account discovery.
  if (!user) return;

  const pending = await PasswordReset.findOne({ email });
  if (pending && Date.now() - pending.lastSentAt.getTime() < 60_000) return;

  const code = randomInt(100000, 1000000).toString();
  const now = new Date();
  await PasswordReset.findOneAndUpdate({ email }, {
    email,
    codeHash: hashCode(code).toString('hex'),
    expiresAt: new Date(now.getTime() + 10 * 60_000),
    lastSentAt: now,
    attempts: 0,
  }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });

  try {
    await sendPasswordResetCode(email, user.fullName, code);
  } catch (error) {
    await PasswordReset.deleteOne({ email });
    throw error;
  }
}

export async function resetPassword(emailInput: string, code: string, newPassword: string): Promise<void> {
  const email = emailInput.toLowerCase().trim();
  const pending = await PasswordReset.findOne({ email });
  if (!pending || pending.expiresAt.getTime() <= Date.now()) {
    throw Object.assign(new Error('Reset code is invalid or expired'), { status: 400 });
  }
  if (pending.attempts >= 5) {
    await PasswordReset.deleteOne({ _id: pending._id });
    throw Object.assign(new Error('Too many attempts. Request a new code.'), { status: 429 });
  }

  const expected = Buffer.from(pending.codeHash, 'hex');
  const actual = hashCode(code);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    pending.attempts += 1;
    await pending.save();
    throw Object.assign(new Error('Reset code is invalid or expired'), { status: 400 });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const result = await User.updateOne({ email }, { $set: { passwordHash } });
  await PasswordReset.deleteOne({ _id: pending._id });
  if (result.matchedCount === 0) {
    throw Object.assign(new Error('Account not found'), { status: 404 });
  }
}

export function publicUser(user: any): Record<string, unknown> {
  return {
    id: user.id,
    fullName: user.fullName,
    dateOfBirth: user.dateOfBirth,
    email: user.email,
    profileImageUrl: user.profileImageUrl,
    displayName: user.displayName,
    city: user.city,
    preferredLanguages: user.preferredLanguages,
    interests: user.interests,
    sessionPreferences: user.sessionPreferences,
    intro: user.intro,
    onboardingComplete: user.onboardingComplete,
  };
}
