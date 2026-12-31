import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

/**
 * Top-level paths that exist on the new site. The old site served public profiles at
 * /<username>, so any other single-segment path is treated as an old profile link.
 * Add new top-level routes and files here, or they will redirect to the home page.
 */
const currentTopLevel = [
  "labs",
  "learn",
  "dashboard",
  "v2",
  "sign-in",
  "terms",
  "privacy-policy",
  "sign-up",
  "forgot-password",
  "reset-password",
  "admin",
  "waiting",
  "waitlist", // app/waitlist: old waitlist links go to /sign-up without their query (tokens)
  "api",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "icon.svg",
  "apple-icon",
  "opengraph-image",
  "twitter-image",
];

/**
 * Old site (main, v1, v2) URLs mapped to the closest page on the new site, so links from
 * search results, social posts and resumes don't break. These are permanent (308), which
 * tells search engines to move the old page's ranking to the new URL.
 */
const legacyRedirects = [
  // Auth
  { source: "/login", destination: "/sign-in" },
  { source: "/verification", destination: "/sign-in" },
  // Creator portal
  { source: "/portal/:path*", destination: "/admin" },
  // Challenges, solutions, playgrounds, quizzes and resources became Labs
  { source: "/challenges/:path*", destination: "/labs" },
  { source: "/solutions/:path*", destination: "/labs" },
  { source: "/playground/:path*", destination: "/labs" },
  { source: "/solution-playground/:path*", destination: "/labs" },
  { source: "/quizzes/:path*", destination: "/labs" },
  { source: "/resources/:path*", destination: "/labs" },
  // Old images that other sites may still embed (social cards, logo, browser and iOS icons)
  { source: "/opengraph-image.png", destination: "/opengraph-image" },
  {
    source: "/:icon(logo\\.png|logo\\.svg|logo-1\\.svg|favicon\\.ico|apple-touch-icon(?:-precomposed)?\\.png)",
    destination: "/icon.svg",
  },
].map((r) => ({ ...r, permanent: true }));

/**
 * Old public profiles were /<username>: a GitHub login or the name part of an email, so
 * letters, digits, dots, dashes and underscores. Only paths shaped like that redirect;
 * files such as /something.png and other paths show the 404 page.
 * Temporary (307): a profile has no real replacement page, and a mistyped URL that happens
 * to match shouldn't be cached by browsers forever.
 */
const fileExtension = "(?:png|jpe?g|gif|svg|ico|webp|avif|txt|xml|json|js|css|map|webmanifest|php|html?)";
const reserved = currentTopLevel.map((p) => p.replace(/\./g, "\\.")).join("|");
const legacyProfileRedirect = {
  source: `/:username((?!(?:${reserved})$)(?!.*\\.${fileExtension}$)[A-Za-z0-9][A-Za-z0-9._-]{0,63})`,
  destination: "/",
  permanent: false,
};


// Staging is a copy of the site, so search engines must leave it out. Not done in robots.txt:
// a page they may not open can still be listed.
const stagingHeaders =
  process.env.NEXT_PUBLIC_APP_ENV === "staging"
    ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }]
    : [];

const nextConfig: NextConfig = {
  // A self-contained server for the Docker image (Dockerfile).
  output: "standalone",
  async headers() {
    return stagingHeaders;
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  async redirects() {
    return [
      // The React track became the lab "react-real-bugs" (plans/06-labs-as-courses.md).
      { source: "/learn/react", destination: "/learn/react-real-bugs", permanent: true },
      { source: "/learn/react/:chapter", destination: "/learn/react-real-bugs/:chapter", permanent: true },
      ...legacyRedirects,
      legacyProfileRedirect,
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withSentryConfig(nextConfig, {
  org: "100xdev",
  project: "100xcoding",
  // Uploads source maps at build time for readable stack traces. Set only in the Docker build
  // (a build secret from GitHub), so local builds upload nothing and create no releases.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  widenClientFileUpload: true,
  // Don't send the build plugin's own usage data to Sentry.
  telemetry: false,
  // Only print upload logs in CI.
  silent: !process.env.CI,
});
