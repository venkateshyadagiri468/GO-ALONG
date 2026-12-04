import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { RequestHandler } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { User } from '../models/user.model.js';
import { publicUser } from '../services/auth.service.js';
import { profileUploadsDirectory } from '../utils/uploads.js';

export const profilePhotoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    callback(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype));
  },
}).single('photo');

const onboardingSchema = z.object({
  displayName: z.string().trim().min(1).max(50),
  city: z.string().trim().min(1).max(100),
  preferredLanguages: z.array(z.string().trim().min(1).max(50)).min(1).max(20),
  interests: z.array(z.string().trim().min(1).max(80)).max(50),
  sessionPreferences: z.array(z.string().trim().min(1).max(80)).min(1).max(20),
  intro: z.string().trim().max(500).default(''),
}).strict();

export const getMyProfile: RequestHandler = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth?.userId);
    if (!user) { res.status(404).json({ error: 'User not found' }); return; }
    res.json({ user: publicUser(user) });
  } catch (error) { next(error); }
};

export const saveOnboarding: RequestHandler = async (req, res, next) => {
  const parsed = onboardingSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'Invalid profile details', details: parsed.error.flatten() }); return; }
  try {
    const user = await User.findByIdAndUpdate(req.auth?.userId, {
      ...parsed.data,
      onboardingComplete: true,
    }, { returnDocument: 'after', runValidators: true });
    if (!user) { res.status(404).json({ error: 'User not found' }); return; }
    res.json({ message: 'Profile saved', user: publicUser(user) });
  } catch (error) { next(error); }
};

function validImageType(buffer: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

export const uploadProfilePhoto: RequestHandler = async (req, res, next) => {
  if (!req.file) { res.status(400).json({ error: 'Attach a JPEG, PNG, or WebP image in the photo field (max 5 MB)' }); return; }
  const extension = validImageType(req.file.buffer);
  if (!extension) { res.status(400).json({ error: 'Uploaded file is not a supported image' }); return; }
  try {
    const filename = `${randomUUID()}.${extension}`;
    await mkdir(profileUploadsDirectory, { recursive: true });
    await writeFile(path.join(profileUploadsDirectory, filename), req.file.buffer, { flag: 'wx' });
    const user = await User.findByIdAndUpdate(req.auth?.userId, {
      profileImageUrl: `/uploads/profiles/${filename}`,
    }, { returnDocument: 'after' });
    if (!user) { res.status(404).json({ error: 'User not found' }); return; }
    res.json({ profileImageUrl: user.profileImageUrl, user: publicUser(user) });
  } catch (error) { next(error); }
};
