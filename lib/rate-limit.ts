import "server-only";
import { headers } from "next/headers";
import { env } from "./env";

/**
 * The visitor's IP, from the header our hosting edge sets and overwrites itself, so a
 * client can't fake it. Railway's edge sets X-Real-IP (the default). Behind Cloudflare, set
 * CLIENT_IP_HEADER=cf-connecting-ip. Never trust a header your edge doesn't overwrite.
 */
function clientIp(h: Headers) {
  const fromEdge = h.get(env.CLIENT_IP_HEADER)?.trim();
  if (fromEdge) return fromEdge;
  // Fallback: the entry the nearest proxy appended to X-Forwarded-For. With no proxy at all
  // (local development) there is no IP, and all requests share one bucket.
  return h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}

/**
 * Tiny in-memory, per-IP rate limiter for server actions. It resets on deploy and is
 * per instance, which is enough for a single Railway service.
 */
export function createRateLimiter({ max, windowMs }: { max: number; windowMs: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return async function isLimited(): Promise<boolean> {
    const h = await headers();
    const ip = clientIp(h);
    const now = Date.now();
    if (hits.size > 10_000) {
      for (const [key, v] of hits) if (v.resetAt <= now) hits.delete(key);
    }
    const entry = hits.get(ip);
    if (!entry || entry.resetAt <= now) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return false;
    }
    entry.count += 1;
    return entry.count > max;
  };
}
