import { createHash } from 'node:crypto';
import type { RequestHandler } from 'express';
import { prisma } from './database.service';

type RateLimitOptions = { scope: string; limit: number; windowMs: number };

export function persistentRateLimit({ scope, limit, windowMs }: RateLimitOptions): RequestHandler {
  return async (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = createHash('sha256').update(`${scope}:${ip}`).digest('hex');
    const resetAt = new Date(Date.now() + windowMs);

    try {
      const [bucket] = await prisma.$queryRaw<Array<{ count: number; resetAt: Date }>>`
        INSERT INTO "api_rate_limits" ("key", "count", "reset_at")
        VALUES (${key}, 1, ${resetAt})
        ON CONFLICT ("key") DO UPDATE SET
          "count" = CASE
            WHEN "api_rate_limits"."reset_at" <= CURRENT_TIMESTAMP THEN 1
            ELSE "api_rate_limits"."count" + 1
          END,
          "reset_at" = CASE
            WHEN "api_rate_limits"."reset_at" <= CURRENT_TIMESTAMP THEN EXCLUDED."reset_at"
            ELSE "api_rate_limits"."reset_at"
          END
        RETURNING "count", "reset_at" AS "resetAt"
      `;

      if (bucket.count > limit) {
        const retryAfter = Math.max(1, Math.ceil((bucket.resetAt.getTime() - Date.now()) / 1000));
        res.set('Retry-After', String(retryAfter));
        return res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Слишком много запросов. Попробуйте позже.' } });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

const isProduction = process.env.NODE_ENV === 'production';
export const authLimit = persistentRateLimit({ scope: 'auth', limit: isProduction ? 10 : 1000, windowMs: isProduction ? 15 * 60_000 : 60_000 });
export const bookingLimit = persistentRateLimit({ scope: 'booking', limit: isProduction ? 5 : 1000, windowMs: isProduction ? 15 * 60_000 : 60_000 });
