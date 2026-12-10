"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, MenuIcon, XIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { siteLinks } from "@/components/landing/site-links";
import { cn } from "@/lib/utils";


/** Full-width bar: transparent over the hero, solid with a hairline once you scroll. */
export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-colors duration-300",
        scrolled || open
          ? "border-white/10 bg-zinc-950/85 backdrop-blur-xl"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-8 px-6">
        <Link href="/" aria-label="100xcoding home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {siteLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-1.5 text-sm text-white/65 transition-colors hover:bg-white/6 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-xs text-white/50 lg:flex">
            <span className="size-1.5 rounded-full bg-emerald-400" /> Now in beta
          </span>
          <Link
            href="/sign-in"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/6 hover:text-white sm:ml-3 sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="group hidden items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-zinc-950 transition-opacity hover:opacity-90 sm:flex"
          >
            Sign up
            <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-lg border border-white/10 text-white/80 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <XIcon className="size-4" /> : <MenuIcon className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-white/10 px-6 pt-3 pb-6 md:hidden">
          <nav className="flex flex-col">
            {siteLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="border-b border-white/5 py-3 text-white/80"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Link
              href="/sign-in"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center rounded-lg border border-white/15 py-2.5 text-sm font-medium text-white"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-white py-2.5 text-sm font-semibold text-zinc-950"
            >
              Sign up <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
