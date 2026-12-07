import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { EmailVerification } from '../models/email-verification.model.js';
import { PasswordReset } from '../models/password-reset.model.js';
import { RefreshToken } from '../models/refresh-token.model.js';
import { User } from '../models/user.model.js';
import { env } from '../config/env.js';
import { sendPasswordResetLink, sendVerificationCode } from './email.service.js';
import { createAccessToken } from '../utils/jwt.js';

function hashCode(code: string): Buffer {
  return createHash('sha256').update(`${env.JWT_SECRET}:${code}`).digest();
}

function hashResetToken(token: string): string {
  return createHash('sha256').update(`${env.JWT_SECRET}:${token}`).digest('hex');
}

function hashRefreshToken(token: string): string {
  return createHash('sha256').update(`${env.JWT_SECRET}:refresh:${token}`).digest('hex');
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
  user: Record<string, unknown>;
}

async function createSession(
  user: any,
  familyId: string = randomUUID(),
  familyExpiresAt = new Date(Date.now() + env.REFRESH_TOKEN_ABSOLUTE_TTL_DAYS * 24 * 60 * 60_000),
): Promise<AuthSession> {
  const now = new Date();
  const refreshExpiresAt = new Date(Math.min(
    now.getTime() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60_000,
    familyExpiresAt.getTime(),
  ));
  const refreshToken = randomBytes(48).toString('base64url');
  await RefreshToken.create({
    userId: user._id,
    familyId,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: refreshExpiresAt,
    familyExpiresAt,
    cleanupAt: familyExpiresAt,
  });

  return {
    accessToken: createAccessToken(user.id),
    refreshToken,
    refreshExpiresAt,
    user: publicUser(user),
  };
}

function unauthorizedSessionError(): Error & { status: number } {
  return Object.assign(new Error('Refresh session is invalid or expired. Please sign in again.'), { status: 401 });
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

export async function verifyEmailCode(emailInput: string, code: string): Promise<AuthSession> {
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
  return createSession(user);
}

export async function login(emailInput: string, password: string): Promise<AuthSession> {
  const user = await User.findOne({ email: emailInput.toLowerCase().trim() }).select('+passwordHash');
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !passwordMatches) {
    throw Object.assign(new Error('Email or password is incorrect'), { status: 401 });
  }
  return createSession(user);
}

export async function rotateRefreshToken(refreshToken: string): Promise<AuthSession> {
  const tokenHash = hashRefreshToken(refreshToken);
  const existing = await RefreshToken.findOne({ tokenHash });
  if (!existing) throw unauthorizedSessionError();

  const now = new Date();
  if (existing.revokedAt) {
    // Reuse of a rotated refresh token indicates theft; revoke every token in that session family.
    await RefreshToken.updateMany({ familyId: existing.familyId, revokedAt: null }, { $set: { revokedAt: now } });
    throw unauthorizedSessionError();
  }

  if (existing.expiresAt <= now || existing.familyExpiresAt <= now) {
    await RefreshToken.updateMany({ familyId: existing.familyId, revokedAt: null }, { $set: { revokedAt: now } });
    throw unauthorizedSessionError();
  }

  const claimed = await RefreshToken.findOneAndUpdate({
    _id: existing._id,
    revokedAt: null,
    expiresAt: { $gt: now },
    familyExpiresAt: { $gt: now },
  }, { $set: { revokedAt: now } }, { returnDocument: 'before' });

  if (!claimed) {
    const latest = await RefreshToken.findById(existing._id);
    if (latest?.revokedAt) {
      await RefreshToken.updateMany({ familyId: existing.familyId, revokedAt: null }, { $set: { revokedAt: now } });
    }
    throw unauthorizedSessionError();
  }

  const user = await User.findById(claimed.userId);
  if (!user) {
    await RefreshToken.updateMany({ familyId: claimed.familyId, revokedAt: null }, { $set: { revokedAt: now } });
    throw unauthorizedSessionError();
  }

  const nextSession = await createSession(user, claimed.familyId, claimed.familyExpiresAt);
  await RefreshToken.updateOne(
    { _id: claimed._id },
    { $set: { replacedByHash: hashRefreshToken(nextSession.refreshToken) } },
  );
  return nextSession;
}

export async function revokeRefreshSession(refreshToken?: string): Promise<void> {
  if (!refreshToken) return;
  const record = await RefreshToken.findOne({ tokenHash: hashRefreshToken(refreshToken) });
  if (!record) return;
  await RefreshToken.updateMany(
    { familyId: record.familyId, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
}

export async function requestPasswordResetLink(emailInput: string): Promise<void> {
  const email = emailInput.toLowerCase().trim();
  const user = await User.findOne({ email }).select('fullName');
  // Keep the same response for known and unknown addresses to avoid account discovery.
  if (!user) return;

  const pending = await PasswordReset.findOne({ email });
  if (pending && Date.now() - pending.lastSentAt.getTime() < 60_000) return;

  const token = randomBytes(32).toString('hex');
  const now = new Date();
  await PasswordReset.findOneAndUpdate({ email }, {
    email,
    tokenHash: hashResetToken(token),
    expiresAt: new Date(now.getTime() + 30 * 60_000),
    lastSentAt: now,
  }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });

  try {
    const resetUrl = new URL(env.PASSWORD_RESET_URL);
    resetUrl.searchParams.set('token', token);
    await sendPasswordResetLink(email, user.fullName, resetUrl.toString());
  } catch (error) {
    await PasswordReset.deleteOne({ email });
    throw error;
  }
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const pending = await PasswordReset.findOneAndDelete({
    tokenHash: hashResetToken(token),
    expiresAt: { $gt: new Date() },
  });
  if (!pending) {
    throw Object.assign(new Error('Reset link is invalid or expired'), { status: 400 });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const user = await User.findOneAndUpdate(
    { email: pending.email },
    { $set: { passwordHash } },
    { returnDocument: 'after' },
  );
  if (!user) {
    throw Object.assign(new Error('Account not found'), { status: 404 });
  }
  await RefreshToken.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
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
