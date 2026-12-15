import { createHash } from "node:crypto";

export type HeaderLike = {
  get(name: string): string | null;
};

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
};

type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
  now?: number;
};

type MemoryBucket = {
  count: number;
  resetAt: number;
};

const memoryBuckets = new Map<string, MemoryBucket>();
const redisLimiters = new Map<string, Promise<RedisLimiter>>();

type RedisLimiter = {
  limit(identifier: string): Promise<{ success: boolean; remaining: number; reset: number }>;
};

function pruneMemory(now: number) {
  if (memoryBuckets.size < 5000) return;
  for (const [key, bucket] of memoryBuckets) {
    if (bucket.resetAt <= now) {
      memoryBuckets.delete(key);
    }
  }
}

function memoryLimit({ key, limit, windowMs, now }: Required<RateLimitOptions>): RateLimitResult {
  pruneMemory(now);
  const bucket = memoryBuckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    const resetAt = now + windowMs;
    memoryBuckets.set(key, { count: 1, resetAt });
    return { success: true, remaining: limit - 1, resetAt };
  }

  if (bucket.count >= limit) {
    return { success: false, remaining: 0, resetAt: bucket.resetAt };
  }

  bucket.count += 1;
  return { success: true, remaining: limit - bucket.count, resetAt: bucket.resetAt };
}

function hasRedisConfig() {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
}

async function getRedisLimiter(limit: number, windowMs: number): Promise<RedisLimiter> {
  const cacheKey = `${limit}:${windowMs}`;
  const existing = redisLimiters.get(cacheKey);
  if (existing) return existing;

  const created = (async () => {
    const [{ Ratelimit }, { Redis }] = await Promise.all([
      import("@upstash/ratelimit"),
      import("@upstash/redis"),
    ]);

    const ratelimit = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(limit, `${windowMs} ms`),
      prefix: "inv:rl",
    });

    return {
      limit: async (identifier: string) => {
        const result = await ratelimit.limit(identifier);
        return {
          success: result.success,
          remaining: result.remaining,
          reset: result.reset,
        };
      },
    };
  })();

  redisLimiters.set(cacheKey, created);
  return created;
}

export async function rateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
  const now = options.now ?? Date.now();

  if (!hasRedisConfig()) {
    return memoryLimit({ ...options, now });
  }

  try {
    const limiter = await getRedisLimiter(options.limit, options.windowMs);
    const result = await limiter.limit(options.key);
    return {
      success: result.success,
      remaining: result.remaining,
      resetAt: result.reset,
    };
  } catch {
    return memoryLimit({ ...options, now });
  }
}

export function getClientIp(headers: HeaderLike): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

export function hashRateKey(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

export const publicRateLimits = {
  invitation: { limit: 60, windowMs: 60_000 },
  rsvp: { limit: 12, windowMs: 60_000 },
  opengraph: { limit: 30, windowMs: 60_000 },
  passwordReset: { limit: 5, windowMs: 15 * 60_000 },
} as const;

export function resetMemoryRateLimits() {
  memoryBuckets.clear();
}
