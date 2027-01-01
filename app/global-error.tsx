"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect, useTransition } from "react";
import { PosterMessage, posterButton, posterRing } from "@/components/brand/poster-message";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

/**
 * The crash screen for every page. It replaces the whole document, so it brings its own fonts and
 * styles. Reports the error to Sentry.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const [retrying, startRetry] = useTransition();
  // Set on server errors only; the same code is in the server log.
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en" className={`dark ${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-[#5b2fc4]">
        <title>Something went wrong · 100xcoding</title>
        <PosterMessage
          word="OOPS"
          title="Something went wrong"
          text="It’s our fault, not yours. Try again, and if it still fails, come back in a few minutes."
        >
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              aria-disabled={retrying}
              onClick={() => {
                if (!retrying) startRetry(() => retry());
              }}
              className={`min-w-36 ${posterButton}`}
            >
              {retrying ? "Trying…" : "Try again"}
            </button>
            {/* A plain link: after a crash, only a full page load is sure to work. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className={`inline-flex min-h-13 items-center rounded-[10px] border border-white/45 px-7 text-[15px] font-bold text-white hover:border-white ${posterRing}`}
            >
              Go to the home page
            </a>
          </div>
          {digest ? (
            <p className="mt-7 text-[13.5px] text-[#f3edff]">
              Error code <span className="font-mono select-all">{digest}</span>
            </p>
          ) : null}
        </PosterMessage>
      </body>
    </html>
  );
}
