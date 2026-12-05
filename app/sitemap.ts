import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/** Public, indexable pages. Add lab pages here as they launch. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/privacy-policy"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
