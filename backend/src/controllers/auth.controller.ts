import type { RequestHandler } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import {
  login,
  requestEmailCode,
  requestPasswordResetLink,
  resetPassword,
  revokeRefreshSession,
  rotateRefreshToken,
  verifyEmailCode,
  type AuthSession,
} from '../services/auth.service.js';

const ACCESS_COOKIE = 'goalong_access';
const REFRESH_COOKIE = 'goalong_refresh';
const isProduction = env.NODE_ENV === 'production';

function writeSessionResponse(req: import('express').Request, res: import('express').Response, session: AuthSession, status = 200): void {
  if (req.get('x-client-platform') === 'web') {
    res.cookie(ACCESS_COOKIE, session.accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/api',
      maxAge: env.ACCESS_TOKEN_TTL_SECONDS * 1000,
    });
    res.cookie(REFRESH_COOKIE, session.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/api/auth',
      maxAge: Math.max(0, session.refreshExpiresAt.getTime() - Date.now()),
    });
    res.status(status).json({ user: session.user });
    return;
  }

  res.status(status).json({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    user: session.user,
  });
}

function clearSessionCookies(res: import('express').Response): void {
  res.clearCookie(ACCESS_COOKIE, { httpOnly: true, secure: isProduction, sameSite: 'lax', path: '/api' });
  res.clearCookie(REFRESH_COOKIE, { httpOnly: true, secure: isProduction, sameSite: 'lax', path: '/api/auth' });
}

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
  token: z.string().length(64).regex(/^[a-f0-9]+$/i),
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
    writeSessionResponse(req, res, result, 201);
  } catch (error) { next(error); }
};

export const loginUser: RequestHandler = async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Valid email and password are required' }); return; }
  try {
    writeSessionResponse(req, res, await login(parsed.data.email, parsed.data.password));
  } catch (error) { next(error); }
};

export const refreshSession: RequestHandler = async (req, res, next) => {
  const refreshToken = (req.cookies?.[REFRESH_COOKIE] as string | undefined) ?? req.body?.refreshToken;
  if (typeof refreshToken !== 'string' || refreshToken.length < 40) {
    clearSessionCookies(res);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  try {
    writeSessionResponse(req, res, await rotateRefreshToken(refreshToken));
  } catch (error) {
    clearSessionCookies(res);
    next(error);
  }
};

export const logoutUser: RequestHandler = async (req, res, next) => {
  const refreshToken = (req.cookies?.[REFRESH_COOKIE] as string | undefined) ?? req.body?.refreshToken;
  try {
    await revokeRefreshSession(typeof refreshToken === 'string' ? refreshToken : undefined);
    clearSessionCookies(res);
    res.json({ message: 'Signed out' });
  } catch (error) { next(error); }
};

export const forgotPassword: RequestHandler = async (req, res, next) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'A valid email address is required' }); return; }
  try {
    await requestPasswordResetLink(parsed.data.email);
    res.json({ message: 'If an account exists for this email, a password reset link has been sent' });
  } catch (error) { next(error); }
};

export const completePasswordReset: RequestHandler = async (req, res, next) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'A valid reset token and new password (at least 8 characters) are required' });
    return;
  }
  try {
    await resetPassword(parsed.data.token, parsed.data.newPassword);
    res.json({ message: 'Password reset successfully. You can now log in with your new password.' });
  } catch (error) { next(error); }
};
