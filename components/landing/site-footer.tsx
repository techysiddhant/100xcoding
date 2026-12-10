import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { siteLinks } from "@/components/landing/site-links";

export function SiteFooter() {
  return (
    <footer className="relative mt-10 overflow-hidden border-t border-white/5">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 pt-14 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Practice for developers who want to get better at the real work.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/60">
          {siteLinks.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mx-auto mt-10 flex w-full max-w-6xl flex-wrap gap-x-6 gap-y-2 px-6 text-xs text-white/40">
        <span>© 2026 100xcoding</span>
        <Link href="/terms" className="hover:text-white/70">
          Terms
        </Link>
        <Link href="/privacy-policy" className="hover:text-white/70">
          Privacy
        </Link>
      </div>
      <p
        className="pointer-events-none mt-6 mb-[-0.22em] text-center text-[22vw] leading-none font-bold tracking-[-0.07em] text-transparent select-none lg:text-[240px]"
        style={{
          WebkitTextStroke: "1px rgb(255 255 255 / 0.08)",
          backgroundImage: "linear-gradient(180deg, rgb(255 255 255 / 0.07), transparent 80%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
        aria-hidden
      >
        100xcoding
      </p>
    </footer>
  );
}
