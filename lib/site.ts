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
  title: "100xcoding: hands-on labs to become a better developer",
  tagline: "Become a better developer, one lab at a time.",
  description:
    "Hands-on coding labs built from real production bugs. Read the ticket, fix the code in your browser, and submit once to hidden tests. Starting with React Interview Labs. Private beta opening soon.",
  shortDescription: "Hands-on labs built from real production bugs. Starting with React Interview Labs.",
  keywords: [
    "coding labs",
    "hands-on coding practice",
    "React interview questions",
    "React interview preparation",
    "React bugs",
    "debugging practice",
    "frontend interview practice",
    "JavaScript practice",
    "become a better developer",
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
  legalUpdated: "6 December 2026",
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
