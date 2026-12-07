import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { searchLocationSuggestions } from '../controllers/location.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/search', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60 }), searchLocationSuggestions);
export default router;
