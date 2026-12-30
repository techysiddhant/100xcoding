/**
 * Shared Sentry settings for the browser, server and edge runtimes.
 *
 * Sentry runs only in production, and only when a DSN is set. `pnpm dev` never sends
 * anything. Keep NEXT_PUBLIC_SENTRY_DSN out of your local .env (it's set only in the Docker
 * build), so a local `pnpm build && pnpm start` stays silent too.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

// One-time links carry their secret in a `token` query parameter (Better Auth's email
// verification link). Errors, traces and breadcrumbs record URLs.
const TOKEN_IN_URL = /(^|[?&#;])(token=)[^&#\s"'<>]+/gi;
const FILTERED = "[Filtered]";

/** Replace every `token` value in the event (URLs, query strings, breadcrumbs, span data). */
export function scrubTokens<T>(value: T): T {
  if (typeof value === "string") return value.replace(TOKEN_IN_URL, `$1$2${FILTERED}`) as T;
  if (Array.isArray(value)) {
    // Query strings can arrive as [key, value] pairs.
    if (value.length === 2 && typeof value[0] === "string" && value[0].toLowerCase() === "token") {
      value[1] = FILTERED;
      return value;
    }
    for (let i = 0; i < value.length; i++) value[i] = scrubTokens(value[i]);
    return value;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      record[key] =
        key.toLowerCase() === "token" && typeof record[key] === "string"
          ? FILTERED
          : scrubTokens(record[key]);
    }
  }
  return value;
}

export const sentryOptions = {
  dsn,
  enabled: process.env.NODE_ENV === "production" && Boolean(dsn),
  // "staging" or "production", so one Sentry project can tell the two sites apart.
  environment: process.env.NEXT_PUBLIC_APP_ENV || undefined,
  // Send 10% of traces to keep volume low.
  tracesSampleRate: 0.1,
  // Don't send IP addresses or user details (matches our privacy policy).
  dataCollection: { userInfo: false },
  beforeSend: <T>(event: T) => scrubTokens(event),
  // Traces are sent span by span (Sentry's default), so `beforeSendTransaction` never runs.
  beforeSendSpan: <T>(span: T) => scrubTokens(span),
  beforeBreadcrumb: <T>(breadcrumb: T) => scrubTokens(breadcrumb),
};
