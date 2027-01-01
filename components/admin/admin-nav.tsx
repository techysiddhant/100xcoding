"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { focusRing } from "@/components/editor/ui";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
];

export function AdminNav() {
  return <AdminTabs pathname={usePathname()} />;
}

/** Also what shows until the address is known. */
export function AdminTabs({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Admin" className="border-b border-app-line">
      <div className="mx-auto flex max-w-[1240px] gap-7 px-8 text-[14.5px] font-bold max-[900px]:px-4">
        {TABS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={`-mb-px flex min-h-12 items-center border-b-2 pt-0.5 ${
              pathname === href ? "border-app-violet text-white" : "border-transparent text-app-muted hover:text-white"
            } ${focusRing}`}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
