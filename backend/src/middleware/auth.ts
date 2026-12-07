import type { RequestHandler } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';

export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.header('authorization');
  const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : null;
  const cookieToken = req.cookies?.goalong_access as string | undefined;
  const token = bearerToken || cookieToken;
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  try {
    req.auth = verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired access token' });
  }
};
