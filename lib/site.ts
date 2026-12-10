/**
 * One source of truth for SEO: names, copy, URL and links used by metadata, the sitemap,
 * robots.txt, the web manifest, Open Graph images and structured data.
 */

function siteUrl() {
  const raw = process.env.SITE_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export const site = {
  name: "100xcoding",
  url: siteUrl(),
  title: "100xcoding: practise real work, become a better developer",
  tagline: "Become a better developer.",
  description:
    "A practice platform for developers. Practise the work developers actually do: fix real production bugs in your browser, graded by hidden tests. Starting with Labs for React, now in beta.",
  shortDescription: "Practise the real work developers do. Starting with Labs: real React bugs, graded by hidden tests.",
  keywords: [
    "become a better developer",
    "developer practice platform",
    "real-world coding practice",
    "debugging practice",
    "React debugging practice",
    "React bugs",
    "React interview preparation",
    "coding labs",
    "frontend practice",
    "real-world coding challenges",
  ],
  locale: "en_US",
  /** Dark page colour, used for the browser UI and the manifest. */
  themeColor: "#09090b",
  brandColor: "#9d7bff",
  links: {
    github: "https://github.com/techysiddhant/100xcoding",
  },
  /** Where people reach us about privacy, terms and account questions. Must be a monitored inbox. */
  contactEmail: "hello@100xcoding.com",
  /** Date the current Terms and Privacy Policy took effect. Update when you change them. */
  legalUpdated: "8 December 2026",
} as const;

/** Absolute URL for a path on this site. */
export function absoluteUrl(path = "/") {
  return new URL(path, `${site.url}/`).toString();
}

/** Open Graph fields every page shares. Pages that set openGraph must spread this. */
export const baseOpenGraph = {
  type: "website",
  siteName: site.name,
  locale: site.locale,
  title: site.title,
  description: site.shortDescription,
} as const;

/**
 * Where "Send feedback" goes: NEXT_PUBLIC_FEEDBACK_URL (a form) if set, else an email to us.
 * Public on purpose: it's a link in the page.
 */
export const feedbackUrl =
  process.env.NEXT_PUBLIC_FEEDBACK_URL ||
  `mailto:${site.contactEmail}?subject=${encodeURIComponent("100xcoding beta feedback")}`;
