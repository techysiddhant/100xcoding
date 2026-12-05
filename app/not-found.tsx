import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-sm text-center">
        <Link href="/" aria-label="100xcoding home" className="inline-block">
          <Logo />
        </Link>
        <p className="mt-10 font-mono text-sm text-brand-soft">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">This page doesn&rsquo;t exist</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The link may be old, or the lab isn&rsquo;t open yet.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 hover:bg-white/90"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
