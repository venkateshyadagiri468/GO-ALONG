import type { RequestHandler } from 'express';
import { z } from 'zod';
import { searchLocations } from '../services/location.service.js';

const querySchema = z.object({ q: z.string().trim().min(2).max(100) });

export const searchLocationSuggestions: RequestHandler = async (req, res, next) => {
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter at least 2 characters to search locations' });
    return;
  }
  try {
    const suggestions = await searchLocations(parsed.data.q);
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.json({ suggestions });
  } catch (error) {
    next(error);
  }
};
