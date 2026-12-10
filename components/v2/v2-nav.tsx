import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#platform", label: "What's inside" },
  { href: "/labs", label: "Labs" },
  { href: "#faq", label: "FAQ" },
];

/** v2 header: a one-line announcement, then a quiet nav with one white button. */
export function V2Nav() {
  return (
    <>
      <a
        href="#join"
        className="block border-b border-white/10 bg-white/3 px-6 py-2 text-center text-xs text-white/70 transition-colors hover:text-white"
      >
        Now in beta. Labs opens first, starting with React.{" "}
        <span className="font-semibold text-white">
          Join the beta <ArrowUpRightIcon className="inline size-3" />
        </span>
      </a>
      <header className="sticky top-0 z-40 border-b border-white/5 bg-zinc-950/80 backdrop-blur-md">
        <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-6" aria-label="Main">
          <div className="flex items-center gap-10">
            <Link href="/v2" aria-label="100xcoding home">
              <Logo />
            </Link>
            <ul className="hidden items-center gap-7 text-sm text-white/60 md:flex">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="transition-colors hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <a
            href="#join"
            className="rounded-md bg-white px-3.5 py-1.5 text-sm font-semibold text-zinc-950 transition-opacity hover:opacity-90"
          >
            Join the beta
          </a>
        </nav>
      </header>
    </>
  );
}
