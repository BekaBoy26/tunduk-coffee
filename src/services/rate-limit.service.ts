import { rateLimit } from 'express-rate-limit';

export const authLimit = rateLimit({
  windowMs: process.env.NODE_ENV === 'production' ? 15 * 60 * 1000 : 60 * 1000,
  limit: process.env.NODE_ENV === 'production' ? 60 : 1000,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again later.' } }
});
