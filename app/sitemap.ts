import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/** Public, indexable pages. Add new labs and features here as they launch. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/labs"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/labs/react"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/privacy-policy"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
