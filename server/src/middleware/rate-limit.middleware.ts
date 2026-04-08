import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error.js";

type RateLimitOptions = {
  windowMs: number;
  maxRequests: number;
  message: string;
  keyPrefix: string;
};

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

function pruneExpiredBuckets(now: number) {
  if (buckets.size < 1000) {
    return;
  }

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

function bucketKey(req: Request, keyPrefix: string): string {
  const clientIp = req.ip ?? req.socket.remoteAddress ?? "unknown";
  return `${keyPrefix}:${clientIp}`;
}

export function createRateLimiter(options: RateLimitOptions) {
  return function rateLimiter(req: Request, res: Response, next: NextFunction): void {
    const now = Date.now();
    pruneExpiredBuckets(now);

    const key = bucketKey(req, options.keyPrefix);
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, {
        count: 1,
        resetAt: now + options.windowMs
      });
      res.setHeader("X-RateLimit-Limit", String(options.maxRequests));
      res.setHeader("X-RateLimit-Remaining", String(options.maxRequests - 1));
      next();
      return;
    }

    existing.count += 1;
    buckets.set(key, existing);

    const remaining = Math.max(0, options.maxRequests - existing.count);
    res.setHeader("X-RateLimit-Limit", String(options.maxRequests));
    res.setHeader("X-RateLimit-Remaining", String(remaining));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil(existing.resetAt / 1000)));

    if (existing.count > options.maxRequests) {
      next(new AppError(options.message, 429));
      return;
    }

    next();
  };
}
