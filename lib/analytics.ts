/**
 * Send a Google Analytics event from the browser. Does nothing when GA isn't loaded
 * (development, local builds, or the pages where GA is turned off).
 * Never put personal data (emails, names, tokens) in the params.
 */
type Params = Record<string, string | number | boolean>;

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === "function") gtag("event", event, params);
}
