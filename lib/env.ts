import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32, "Use at least 32 random characters"),
  BETTER_AUTH_URL: z.string().url(),
  // Public URL for SEO (canonical links, sitemap, social cards). Defaults to BETTER_AUTH_URL.
  SITE_URL: z.string().url().optional().or(z.literal("")),
  // Resend. Optional in development (emails are printed to the console instead).
  // Empty (as in .env.example) counts as unset.
  RESEND_API_KEY: z.preprocess((v) => (v === "" ? undefined : v), z.string().startsWith("re_").optional()),
  // Must be an address on a domain verified in Resend. A bare address gets the "100xcoding"
  // name added, so inboxes show "100xcoding" instead of the part before the @.
  // Empty (as in .env.example) means the default sender.
  EMAIL_FROM: z
    .string()
    .optional()
    .transform((v) => {
      const from = v?.trim();
      if (!from) return "100xcoding <onboarding@resend.dev>";
      return from.includes("<") ? from : `100xcoding <${from}>`;
    }),
  // Header with the visitor's IP, set by the hosting edge. Railway: x-real-ip. Cloudflare: cf-connecting-ip.
  CLIENT_IP_HEADER: z
    .string()
    .optional()
    .transform((v) => (v?.trim() || "x-real-ip").toLowerCase()),
  // Optional, comma-separated: other origins allowed to call the auth API.
  BETTER_AUTH_TRUSTED_ORIGINS: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : [])),
  // Graded submits. RUNNER=daytona needs DAYTONA_API_KEY and DAYTONA_SNAPSHOT (built with
  // `pnpm runner:snapshot`). "local" runs tests on this machine (development only);
  // "fake" passes everything. Default: daytona when a key is set, otherwise local in development.
  RUNNER: z.preprocess((v) => (v === "" ? undefined : v), z.enum(["daytona", "local", "fake"]).optional()),
  DAYTONA_API_KEY: z.string().optional(),
  DAYTONA_SNAPSHOT: z.string().optional(),
  // Region: "us" or "eu". Empty means the organization's default.
  DAYTONA_TARGET: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    .join("\n");
  throw new Error(`Invalid environment variables:\n${issues}\nSee .env.example.`);
}

export const env = parsed.data;
