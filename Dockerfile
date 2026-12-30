# syntax=docker/dockerfile:1
# The app's image for the VPS: built by .github/workflows/deploy.yml, run by the infra repo
# (techysiddhant/infra, apps/100xcoding and apps/100xcoding-staging).
FROM node:24-alpine AS build
WORKDIR /app
# pnpm, at the version in package.json, comes with Node through Corepack.
RUN corepack enable pnpm
# The package lists first, so the install is cached until one of them changes. The package
# store is a cache mount, kept between CI builds, so a changed lock file downloads only the
# new packages.
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,target=/pnpm/store,sharing=locked \
    pnpm install --frozen-lockfile --store-dir /pnpm/store
COPY . .

# The labs, from the private content repo (plans/08-private-content-repo.md): the staging site
# takes its staging branch, production its production branch. The token is a build secret, so
# it's never in a layer. CONTENT_PULL_ID changes on every run, so the pull is never served from
# Docker's cache: a content-only rebuild always gets the branch's latest commit.
ARG CONTENT_REPO
ARG CONTENT_REF
ARG CONTENT_PULL_ID
ENV CONTENT_DIR=.content
RUN --mount=type=secret,id=content_token,env=CONTENT_TOKEN \
    echo "pull $CONTENT_PULL_ID" && pnpm content:pull

# Built into the pages made ahead of time (the sitemap, social cards, canonical links) and the
# browser code, so a change needs a new image. Never put secrets here.
ARG SITE_URL
ARG NEXT_PUBLIC_APP_ENV
ARG NEXT_PUBLIC_SENTRY_DSN
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_FEEDBACK_URL
# The release Sentry files the source maps under: the commit being built.
ARG SENTRY_RELEASE
# lib/env.ts checks these when a page loads. The build reads no data, so stand-ins are enough;
# the real values come from the server's .env when the app runs.
# .next/cache holds Turbopack's build cache. As a cache mount, kept between CI builds, only the
# code that changed is compiled again. It is not part of the image.
RUN --mount=type=secret,id=sentry_auth_token,env=SENTRY_AUTH_TOKEN \
    --mount=type=cache,target=/app/.next/cache,sharing=locked \
    DATABASE_URL=postgres://build:build@127.0.0.1:1/build \
    BETTER_AUTH_SECRET=build-only-stand-in-never-used-at-runtime \
    BETTER_AUTH_URL="${SITE_URL:-http://localhost:3000}" \
    pnpm build
# The migration script as one file, because the final image has no development packages.
RUN pnpm exec esbuild scripts/migrate.mjs --bundle --platform=node --format=esm --target=node24 \
    --external:pg-native --log-level=warning --outfile=tools/migrate.mjs \
    --banner:js="import{createRequire}from'node:module';const require=createRequire(import.meta.url);"

FROM node:24-alpine
WORKDIR /app
# HOSTNAME is the address the server listens on. Docker would set it to the container's ID.
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 CONTENT_DIR=.content
# Next.js builds NEXT_PUBLIC_ values into the browser code only; server code reads them when it
# runs. Keep this list the same as the build stage's.
ARG SITE_URL
ARG NEXT_PUBLIC_APP_ENV
ARG NEXT_PUBLIC_SENTRY_DSN
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_FEEDBACK_URL
ENV SITE_URL=$SITE_URL \
    NEXT_PUBLIC_APP_ENV=$NEXT_PUBLIC_APP_ENV \
    NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN \
    NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    NEXT_PUBLIC_FEEDBACK_URL=$NEXT_PUBLIC_FEEDBACK_URL
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
# The labs: read when a chapter opens and when a submit is graded (hidden tests).
COPY --from=build /app/.content ./.content
# Migrations, run from /app by the infra repo's "migrate" service: node scripts/migrate.mjs
COPY --from=build /app/drizzle ./drizzle
COPY --from=build /app/tools/migrate.mjs ./scripts/migrate.mjs
COPY --from=build /app/scripts/content-verify.mjs ./scripts/content-verify.mjs
USER node
EXPOSE 3000
# Refuses to start without the pulled labs, so a bad image never goes live (deploy.sh rolls back).
CMD ["sh", "-c", "node scripts/content-verify.mjs && exec node server.js"]
