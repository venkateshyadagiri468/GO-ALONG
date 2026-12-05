import type { RequestHandler } from 'express';
import { z } from 'zod';
import { login, requestEmailCode, requestPasswordResetCode, resetPassword, verifyEmailCode } from '../services/auth.service.js';

const requestCodeSchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  dateOfBirth: z.iso.date(),
  email: z.email(),
  password: z.string().min(8).max(128),
}).strict();

const verifyCodeSchema = z.object({ email: z.email(), code: z.string().regex(/^\d{6}$/) }).strict();
const loginSchema = z.object({ email: z.email(), password: z.string().min(1).max(128) }).strict();
const forgotPasswordSchema = z.object({ email: z.email() }).strict();
const resetPasswordSchema = z.object({
  email: z.email(),
  code: z.string().regex(/^\d{6}$/),
  newPassword: z.string().min(8).max(128),
}).strict();

export const requestCode: RequestHandler = async (req, res, next) => {
  const parsed = requestCodeSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Invalid signup details', details: parsed.error.flatten() }); return; }
  try {
    await requestEmailCode(parsed.data);
    res.status(200).json({ message: 'Verification code sent to your email' });
  } catch (error) { next(error); }
};

export const verifyCode: RequestHandler = async (req, res, next) => {
  const parsed = verifyCodeSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Email and six-digit code are required' }); return; }
  try {
    const result = await verifyEmailCode(parsed.data.email, parsed.data.code);
    res.status(201).json(result);
  } catch (error) { next(error); }
};

export const loginUser: RequestHandler = async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Valid email and password are required' }); return; }
  try {
    res.json(await login(parsed.data.email, parsed.data.password));
  } catch (error) { next(error); }
};

export const forgotPassword: RequestHandler = async (req, res, next) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'A valid email address is required' }); return; }
  try {
    await requestPasswordResetCode(parsed.data.email);
    res.json({ message: 'If an account exists for this email, a password reset code has been sent' });
  } catch (error) { next(error); }
};

export const completePasswordReset: RequestHandler = async (req, res, next) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email, six-digit code, and new password (at least 8 characters) are required' });
    return;
  }
  try {
    await resetPassword(parsed.data.email, parsed.data.code, parsed.data.newPassword);
    res.json({ message: 'Password reset successfully. You can now log in with your new password.' });
  } catch (error) { next(error); }
};
