import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { loginUser, requestCode, verifyCode } from '../controllers/auth.controller.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });
router.post('/request-code', authLimiter, requestCode);
router.post('/verify-code', authLimiter, verifyCode);
router.post('/login', authLimiter, loginUser);
export default router;
