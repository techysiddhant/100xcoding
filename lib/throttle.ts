/**
 * Allows `max` calls per key in each window. In memory: the app runs as a single process on Railway.
 * Used so repeated requests can't flood someone's inbox.
 */
export function createThrottle({ max, windowMs }: { max: number; windowMs: number }) {
  const seen = new Map<string, { count: number; since: number }>();

  return function allow(key: string, now = Date.now()): boolean {
    for (const [k, v] of seen) if (now - v.since >= windowMs) seen.delete(k);
    const entry = seen.get(key);
    if (!entry) {
      seen.set(key, { count: 1, since: now });
      return true;
    }
    if (entry.count >= max) return false;
    entry.count += 1;
    return true;
  };
}
