"use client";

import { useEffect } from "react";
import { GoogleAnalytics as NextGoogleAnalytics } from "@next/third-parties/google";
import { usePathname } from "next/navigation";

const gaId = process.env.NEXT_PUBLIC_GA_ID;

// Production only, like Sentry: `pnpm dev` and local builds without the ID send nothing.
const enabled = process.env.NODE_ENV === "production" && Boolean(gaId);

// Pages GA must not track. The waitlist confirm link carries a one-time token in its URL,
// and GA records full page URLs, so tracking it would send the token to Google.
const excluded = ["/waitlist/confirm", "/admin"];

const isExcluded = (pathname: string) =>
  excluded.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export function GoogleAnalytics() {
  const pathname = usePathname();
  const off = isExcluded(pathname);

  // Once GA has loaded, moving to an excluded page without a reload (e.g. sign-in → /admin)
  // would still send a page view. Google's opt-out flag stops all hits while it's set.
  useEffect(() => {
    if (!enabled || !gaId) return;
    (window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = off;
  }, [off]);

  if (!enabled || !gaId || off) return null;
  return <NextGoogleAnalytics gaId={gaId} />;
}
