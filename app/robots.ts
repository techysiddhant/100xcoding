import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Only private areas are blocked. Sign-in, sign-up and confirm pages stay crawlable so
      // search engines can see their noindex tag (a blocked page can still be indexed by URL).
      disallow: ["/admin", "/api/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
