"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { focusRing } from "@/components/editor/ui";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/learn", label: "Labs" },
];

/** The signed-in area's main links, with the current one marked. */
export function AppNav() {
  return <Links pathname={usePathname()} />;
}

/** Also what shows until the address is known. */
export function Links({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="App" className="flex gap-1 text-sm font-semibold">
      {LINKS.map(({ href, label }) => {
        const here = pathname === href || pathname?.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-lg px-3 min-[900px]:px-3.5 ${here ? "bg-app-raised text-white" : "text-app-muted hover:text-white"} ${focusRing}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
