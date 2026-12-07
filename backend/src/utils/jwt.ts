import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export function createAccessToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: `${env.ACCESS_TOKEN_TTL_SECONDS}s` as SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): { userId: string } {
  const payload = jwt.verify(token, env.JWT_SECRET);
  if (typeof payload === 'string' || !payload.sub) throw new Error('Invalid token');
  return { userId: payload.sub };
}
