import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getMyProfile, profilePhotoUpload, saveOnboarding, uploadProfilePhoto } from '../controllers/profile.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/me', getMyProfile);
router.put('/onboarding', saveOnboarding);
router.post('/photo', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }), profilePhotoUpload, uploadProfilePhoto);
export default router;
