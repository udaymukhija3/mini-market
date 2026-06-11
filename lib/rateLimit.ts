export type RateLimitOptions = {
  limit: number;
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
  resetAt: number;
};

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

const ATTEMPT_RATE_LIMIT: RateLimitOptions = {
  limit: 12,
  windowMs: 60_000
};

const globalForRateLimit = globalThis as typeof globalThis & {
  miniMarketRateLimit?: Map<string, RateLimitBucket>;
};

const buckets =
  globalForRateLimit.miniMarketRateLimit ??
  (globalForRateLimit.miniMarketRateLimit = new Map<string, RateLimitBucket>());

function pruneExpiredBuckets(now: number) {
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function checkRateLimit(
  key: string,
  options: RateLimitOptions,
  now = Date.now()
): RateLimitResult {
  pruneExpiredBuckets(now);

  const existing = buckets.get(key);
  const bucket =
    existing && existing.resetAt > now
      ? existing
      : { count: 0, resetAt: now + options.windowMs };

  if (bucket.count >= options.limit) {
    buckets.set(key, bucket);

    return {
      allowed: false,
      limit: options.limit,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
      resetAt: bucket.resetAt
    };
  }

  bucket.count += 1;
  buckets.set(key, bucket);

  return {
    allowed: true,
    limit: options.limit,
    remaining: Math.max(0, options.limit - bucket.count),
    retryAfterSeconds: 0,
    resetAt: bucket.resetAt
  };
}

export function checkAttemptSubmissionRateLimit({
  puzzleId,
  subject,
  now
}: {
  puzzleId: string;
  subject: string;
  now?: number;
}): RateLimitResult {
  return checkRateLimit(`attempt:${puzzleId}:${subject}`, ATTEMPT_RATE_LIMIT, now);
}

export function resetRateLimits() {
  buckets.clear();
}
