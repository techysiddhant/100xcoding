<div align="center">

# `{x}` 100xcoding

**Become a better developer, one lab at a time.**

Hands-on labs built from real bugs. Fix them in a real editor in the browser, then submit once and get graded by hidden tests.<br>
The first lab is **React Interview Labs**.

![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![Postgres](https://img.shields.io/badge/Postgres-Drizzle-4169e1?logo=postgresql&logoColor=white)

</div>

---

## Status

This is a full rebuild on the `labs-v3` branch. The old app lives on `main`, `v1` and `v2`.

| Part | State |
|---|---|
| Coming-soon landing page with waitlist | ✅ Done |
| Waitlist with email confirmation (double opt-in) | ✅ Done |
| Invite-only sign-up with email verification | ✅ Done |
| Admin page (waitlist overview) | ✅ Done |
| Lab engine: lessons, in-browser editor, practice runs | 🚧 Next |
| Graded submissions in a sandbox (Daytona) | 🗓️ Planned |
| Private beta for the first 50 users | 🗓️ Planned |

## Features

- **Landing page:** hero with a live editor demo, a shelf of the labs we plan to build, FAQ and waitlist forms. Scroll animations respect `prefers-reduced-motion`.
- **Waitlist with double opt-in:** joining sends a "confirm your email" link. Only confirmed addresses count, and a welcome email follows the confirmation.
- **Invite-only beta:** only addresses on the beta allowlist can create an account. Everyone else gets the same reply, so the form never reveals who is invited.
- **Email and password sign-in** with [Better Auth](https://better-auth.com). Accounts must verify their email before they can sign in.
- **Emails built with [React Email](https://react.email)** and sent through [Resend](https://resend.com), as HTML plus a plain-text copy.
- **Admin role:** admins see the waitlist and its confirmation status at `/admin`.
- **SEO ready:** full metadata, a generated social card, sitemap, robots.txt, web manifest and structured data. See [SEO](#seo).

### Security built in

- Email links work once and expire after **2 hours**. Only a SHA-256 hash of each waitlist token is stored.
- Waitlist confirmation runs from a button, not on page load, so mail apps that open every link can't confirm on someone's behalf.
- Per-IP rate limits on the waitlist, sign-up and confirm actions.
- A hidden honeypot field on the waitlist form catches bots.
- Database and auth code is marked `server-only`, so it can never end up in the browser bundle.

## Tech stack

| Area | Choice |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Cache Components, React Compiler, Turbopack) |
| UI | React 19, [Tailwind CSS 4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com), [Lucide](https://lucide.dev) icons |
| Auth | [Better Auth](https://better-auth.com) with the admin plugin |
| Database | PostgreSQL ([Neon](https://neon.tech) or local Docker) with [Drizzle ORM](https://orm.drizzle.team) |
| Email | [Resend](https://resend.com) and [React Email](https://react.email) |
| Monitoring | [Sentry](https://sentry.io): errors, tracing and logs. [Google Analytics 4](https://marketingplatform.google.com/about/analytics/) for traffic |
| Validation | [Zod](https://zod.dev) |
| Hosting | [Railway](https://railway.com) (planned) |

## How the flows work

```mermaid
sequenceDiagram
    actor U as Visitor
    participant App as 100xcoding
    participant Mail as Resend

    Note over U,Mail: Waitlist (double opt-in)
    U->>App: Enter email, click "Join"
    App->>Mail: "Confirm your email" (link valid 2 h)
    U->>App: Open /waitlist/confirm, click "Confirm my email"
    App->>Mail: "You're on the list" welcome email

    Note over U,Mail: Invite-only sign-up
    U->>App: Sign up with an invited email
    App->>Mail: Verification link (valid 2 h)
    U->>App: Open link → email verified
    U->>App: Sign in
```

## Getting started

### Requirements

- Node.js **22.15 or newer**
- [pnpm](https://pnpm.io) 10
- PostgreSQL: [Docker](https://www.docker.com) for a local database, or a free [Neon](https://neon.tech) database

### 1. Install

```bash
git clone https://github.com/techysiddhant/100xcoding.git
cd 100xcoding
git checkout labs-v3
pnpm install
```

### 2. Configure

```bash
cp .env.example .env
```

| Variable | Required | What it is |
|---|---|---|
| `DATABASE_URL` | Yes | Postgres connection string. The default points at the Docker database below. |
| `BETTER_AUTH_SECRET` | Yes | At least 32 random characters. Generate one with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | Yes | Where the app runs, e.g. `http://localhost:3000`. Used in email links. |
| `SITE_URL` | No | Public site URL for SEO (canonical links, sitemap, social cards). Defaults to `BETTER_AUTH_URL`. |
| `RESEND_API_KEY` | In production | A key from [Resend](https://resend.com/api-keys). Leave it empty in development and emails print to the server console instead. |
| `EMAIL_FROM` | In production | Sender on a domain you verified in Resend, e.g. `100xcoding <hello@yourdomain.com>`. |
| `CLIENT_IP_HEADER` | No | Header your hosting edge sets with the visitor's IP, used for rate limiting. Defaults to `x-real-ip` (Railway). Use `cf-connecting-ip` behind Cloudflare. |
| `NEXT_PUBLIC_SENTRY_DSN` | In production | Sentry DSN for error monitoring (project `100xdev/100xcoding`). It's public. Set it in production only, **at build time**; leave it empty locally. |
| `SENTRY_AUTH_TOKEN` | For source maps | Sentry organization token, used only during the production build to upload source maps. Set it in production only. Keep it secret; never commit it. |
| `NEXT_PUBLIC_GA_ID` | In production | Google Analytics 4 measurement ID (`G-…`). It's public. Set it in production only, **at build time**; leave it empty locally. |
| `BETTER_AUTH_TRUSTED_ORIGINS` | No | Extra allowed origins, comma-separated (e.g. your Railway URL). |

> **Using Neon?** Use `sslmode=verify-full` in the connection string to avoid the `pg` SSL warning.

### 3. Set up the database

```bash
docker compose up -d   # local Postgres on port 5433 (skip if you use Neon)
pnpm db:migrate        # create the tables
```

### 4. Create your admin account

```bash
pnpm admin:create you@example.com "Your Name"
```

You'll be asked for a password at a hidden prompt. The admin is added to the allowlist and marked verified, so no email is needed.

### 5. Run it

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000), and sign in at [/sign-in](http://localhost:3000/sign-in) to reach `/admin`.

## Inviting beta users

Sign-up only works for addresses in the `beta_allowlist` table. To invite someone, add their email there, for example with Drizzle Studio:

```bash
pnpm db:studio
```

They can then create an account at `/sign-up` and verify their email.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Generate route types and run `tsc` |
| `pnpm db:generate` | Create a migration after you change `lib/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:studio` | Browse and edit the database in Drizzle Studio |
| `pnpm admin:create <email> "<name>"` | Create an admin account, or promote an existing user |
| `pnpm email:dev` | Preview the email templates at [localhost:3001](http://localhost:3001) |

## Project structure

```text
app/
  page.tsx              Landing page
  actions/              Server actions: waitlist (join, confirm) and sign-up
  waitlist/confirm/     Waitlist confirmation page
  sign-in/  sign-up/    Auth pages
  admin/                Admin-only waitlist view
  api/auth/             Better Auth route handler
components/
  landing/              Landing page sections and forms
  auth/                 Sign-in and sign-up forms
  brand/                Logo
  ui/                   shadcn/ui components
emails/                 React Email templates and shared layout
components/seo/         JSON-LD structured data
lib/
  site.ts               Site name, copy and URL for SEO
  auth.ts               Better Auth config (allowlist, email verification, admin)
  db/                   Drizzle client and schema
  email.ts              Render and send emails through Resend
  env.ts                Validated environment variables
  rate-limit.ts         Per-IP rate limiter
  waitlist.ts           Waitlist token helpers and time limits
drizzle/                SQL migrations
scripts/                One-off CLI scripts (create admin)
```

## Email

Templates live in [`emails/`](emails) and share one dark layout ([`emails/components/email-layout.tsx`](emails/components/email-layout.tsx)):

| Template | Sent when |
|---|---|
| `verify-email.tsx` | Someone signs up, or signs in before verifying |
| `waitlist-confirm.tsx` | Someone joins the waitlist |
| `waitlist-welcome.tsx` | Someone confirms their waitlist email |

Run `pnpm email:dev` to preview and tweak them live. To add a new email, create a template in `emails/` and send it with `sendEmail({ to, subject, react })` from [`lib/email.ts`](lib/email.ts).

> Resend's test sender (`onboarding@resend.dev`) only delivers to your own Resend account. Verify a domain in Resend to email anyone else.

## SEO

Everything is driven by one file, [`lib/site.ts`](lib/site.ts): the name, title, description, keywords, URL and links. Edit it there and every tag below follows.

| What | Where | Notes |
|---|---|---|
| Title, description, keywords, Open Graph, X (Twitter) card, robots | [`app/layout.tsx`](app/layout.tsx) | Page titles use the template `Page · 100xcoding`. |
| Canonical URL | [`app/page.tsx`](app/page.tsx) | Only the home page is meant for search, so only it sets one. |
| Social card image (1200×630) | [`app/opengraph-image.tsx`](app/opengraph-image.tsx), [`app/twitter-image.tsx`](app/twitter-image.tsx) | Generated at build time with `next/og`. Open `/opengraph-image` to see it. |
| Icons | [`app/icon.svg`](app/icon.svg), [`app/apple-icon.tsx`](app/apple-icon.tsx) | The `{x}` mark; a 180×180 PNG for iOS. |
| `/robots.txt` | [`app/robots.ts`](app/robots.ts) | Allows the site, blocks `/admin`, `/api/`, auth and confirmation pages. |
| `/sitemap.xml` | [`app/sitemap.ts`](app/sitemap.ts) | Add lab pages here as they launch. |
| `/manifest.webmanifest` | [`app/manifest.ts`](app/manifest.ts) | Name, colours and icons for "Add to home screen". |
| Structured data (JSON-LD) | [`components/seo/json-ld.tsx`](components/seo/json-ld.tsx) | `Organization`, `WebSite` and `FAQPage` (built from the FAQ section) for rich results. |
| 404 page | [`app/not-found.tsx`](app/not-found.tsx) | Branded and `noindex`. |

Sign-in, sign-up, admin, waitlist confirmation and 404 pages are all `noindex`.

**Old links:** URLs from the previous site (`/login`, `/challenges/...`, `/solutions/...`, `/quizzes`, `/resources`, `/portal`, profile pages at `/<username>` and old images) permanently redirect (308) to the closest new page. The map is in [`next.config.ts`](next.config.ts). When you add a new top-level route, add it to `currentTopLevel` there, or it will be treated as an old profile link and redirect home.

**Going live checklist**

1. Set `SITE_URL` (or `BETTER_AUTH_URL`) to the real domain **before building**. Pages are prerendered, so the URL is baked in at build time.
2. Deploy, then check `/robots.txt`, `/sitemap.xml` and `/opengraph-image`.
3. Add the site to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), and submit `/sitemap.xml`.
4. Test the structured data with the [Rich Results Test](https://search.google.com/test/rich-results), and the social card with [opengraph.xyz](https://www.opengraph.xyz).

## Error monitoring

[Sentry](https://sentry.io) captures errors from the browser, server components, route handlers and server actions, plus traces and `console.warn`/`console.error` logs from the server.

- Production only: Sentry is on only when `NODE_ENV` is `production` and `NEXT_PUBLIC_SENTRY_DSN` is set ([`lib/sentry-options.ts`](lib/sentry-options.ts)). `pnpm dev` never sends anything, and with both Sentry variables left out of your local `.env`, a local `pnpm build && pnpm start` sends nothing and uploads no source maps either.
- Config: [`instrumentation-client.ts`](instrumentation-client.ts), [`sentry.server.config.ts`](sentry.server.config.ts), [`sentry.edge.config.ts`](sentry.edge.config.ts), [`instrumentation.ts`](instrumentation.ts) and [`app/global-error.tsx`](app/global-error.tsx).
- Traces: 10% of requests.
- Privacy: IP addresses and user details are not sent (`dataCollection.userInfo: false`), as the Privacy Policy says.
- Readable production stack traces need `SENTRY_AUTH_TOKEN` at build time, so source maps get uploaded.

## Analytics

Google Analytics 4 loads through `@next/third-parties` in [`components/analytics/google-analytics.tsx`](components/analytics/google-analytics.tsx).

- Production only: it loads only when `NODE_ENV` is `production` and `NEXT_PUBLIC_GA_ID` is set. `pnpm dev` never loads it.
- It stays off `/waitlist/confirm`, whose URL carries a one-time token, and `/admin`. Add any other page whose URL holds a secret to the `excluded` list.
- The Privacy Policy describes it, including its cookies. If you change what it collects, update the policy too.

## Deployment

The app is planned to run on Railway as one Next.js service with a Postgres database.

1. Set every variable from the table above. `RESEND_API_KEY` and `EMAIL_FROM` are required in production. Set `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN` and `NEXT_PUBLIC_GA_ID` so they're available during the build.
2. Set `BETTER_AUTH_URL` (and `SITE_URL` if it differs) to the public URL before the build, and add any other domains to `BETTER_AUTH_TRUSTED_ORIGINS`.
3. Run `pnpm db:migrate` against the production database before or during deploy.
4. Build with `pnpm build` and start with `pnpm start`.

The rate limiter keys on the visitor IP from `CLIENT_IP_HEADER`. Only use a header your edge overwrites, or visitors can fake their IP. It is in memory, so it is per instance. That is fine for a single service; move it to a shared store such as Redis if you run several.

## Contributing

Issues and ideas are welcome, especially lab ideas: tell us which bugs and topics you want to practise. Before opening a pull request, make sure these pass:

```bash
pnpm lint && pnpm typecheck && pnpm build
```
