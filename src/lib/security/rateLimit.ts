import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitScope =
  | "auth_magic_link"
  | "checkout_reserve"
  | "concierge_burst"
  | "concierge_daily"
  | "contact_inquiry"
  | "newsletter";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
}

const SCOPE_CONFIG: Record<
  RateLimitScope,
  { limit: number; windowMs: number; upstashWindow: `${number} ${"s" | "m" | "h" | "d"}` }
> = {
  auth_magic_link: { limit: 5, windowMs: 10 * 60_000, upstashWindow: "10 m" },
  checkout_reserve: { limit: 6, windowMs: 60_000, upstashWindow: "1 m" },
  concierge_burst: { limit: 10, windowMs: 60_000, upstashWindow: "1 m" },
  concierge_daily: { limit: 50, windowMs: 24 * 60 * 60_000, upstashWindow: "24 h" },
  contact_inquiry: { limit: 5, windowMs: 10 * 60_000, upstashWindow: "10 m" },
  newsletter: { limit: 5, windowMs: 10 * 60_000, upstashWindow: "10 m" },
};

const ephemeralCache = new Map<string, number>();
const memoryBuckets = new Map<string, number[]>();

function getUpstashRedis(): Redis | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

  if (
    !url ||
    !token ||
    url.includes("dummy.kv.vercel-storage.com") ||
    url.includes("localhost")
  ) {
    return null;
  }

  return new Redis({ url, token });
}

const upstashLimiters = new Map<RateLimitScope, Ratelimit>();

function getUpstashLimiter(scope: RateLimitScope): Ratelimit | null {
  const redis = getUpstashRedis();
  if (!redis) return null;

  const existing = upstashLimiters.get(scope);
  if (existing) return existing;

  const cfg = SCOPE_CONFIG[scope];
  const limiter =
    scope === "concierge_daily"
      ? new Ratelimit({
          redis,
          limiter: Ratelimit.fixedWindow(cfg.limit, cfg.upstashWindow),
          ephemeralCache,
          prefix: `fab:rl:${scope}`,
        })
      : new Ratelimit({
          redis,
          limiter: Ratelimit.slidingWindow(cfg.limit, cfg.upstashWindow),
          ephemeralCache,
          prefix: `fab:rl:${scope}`,
        });

  upstashLimiters.set(scope, limiter);
  return limiter;
}

function checkMemoryBucket(
  scope: RateLimitScope,
  identifier: string
): RateLimitResult {
  const cfg = SCOPE_CONFIG[scope];
  const now = Date.now();
  const cutoff = now - cfg.windowMs;
  const key = `${scope}:${identifier}`;
  const prev = memoryBuckets.get(key) || [];
  const active = prev.filter((ts) => ts > cutoff);

  if (active.length >= cfg.limit) {
    const oldest = active[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      resetAtMs: oldest + cfg.windowMs,
    };
  }

  active.push(now);
  memoryBuckets.set(key, active);
  return {
    allowed: true,
    remaining: Math.max(0, cfg.limit - active.length),
    resetAtMs: now + cfg.windowMs,
  };
}

export async function checkRateLimit(
  scope: RateLimitScope,
  identifier: string
): Promise<RateLimitResult> {
  const cleanId = identifier.trim().toLowerCase() || "anonymous";
  const limiter = getUpstashLimiter(scope);

  if (!limiter) {
    return checkMemoryBucket(scope, cleanId);
  }

  try {
    const res = await limiter.limit(cleanId);
    return {
      allowed: res.success,
      remaining: res.remaining,
      resetAtMs: res.reset,
    };
  } catch {
    return checkMemoryBucket(scope, cleanId);
  }
}

export function extractClientIp(headers: Headers): string {
  return (
    headers.get("cf-connecting-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown-ip"
  );
}
