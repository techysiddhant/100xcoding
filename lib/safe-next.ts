const PROBE = "http://internal.invalid";

/**
 * Only internal paths are allowed as a post-sign-in destination (no open redirects).
 * The value is parsed the way the browser will parse it, since browsers drop tabs and
 * newlines and treat "\" like "/", so "/\t/evil.com" would otherwise become "//evil.com".
 */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || !next.startsWith("/")) return fallback;
  try {
    const url = new URL(next, PROBE);
    // A path like "/.//evil.com" keeps our origin but normalises to "//evil.com".
    if (url.origin !== PROBE || url.pathname.startsWith("//")) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
