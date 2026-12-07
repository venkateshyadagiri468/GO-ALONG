import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { completePasswordReset, forgotPassword, loginUser, logoutUser, refreshSession, requestCode, verifyCode } from '../controllers/auth.controller.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });
router.post('/request-code', authLimiter, requestCode);
router.post('/verify-code', authLimiter, verifyCode);
router.post('/login', authLimiter, loginUser);
router.post('/refresh', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60 }), refreshSession);
router.post('/logout', logoutUser);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, completePasswordReset);
export default router;
