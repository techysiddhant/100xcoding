"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import "./globals.css";

/** Last-resort error screen for crashes in the root layout. Reports the error to Sentry. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-white">
        <div className="max-w-sm text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
          <p className="mt-2 text-sm text-white/60">We&rsquo;ve been notified and will look into it.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 h-10 rounded-full bg-white px-5 text-sm font-semibold text-zinc-950"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
