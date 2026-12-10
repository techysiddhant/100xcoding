import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Crumb = { href: string; label: string };

/** Hero for a feature or lab page: breadcrumbs, eyebrow, headline, intro and actions. */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  children,
  aside,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: React.ReactNode;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className="relative mx-auto w-full max-w-6xl px-6 pt-12 sm:pt-16">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-white/45">
        {crumbs.map((c, i) => (
          <span key={c.href} className="flex items-center gap-1">
            {i > 0 ? <ChevronRightIcon className="size-3.5" aria-hidden /> : null}
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className="text-white/75">
                {c.label}
              </span>
            ) : (
              <Link href={c.href} className="hover:text-white">
                {c.label}
              </Link>
            )}
          </span>
        ))}
      </nav>

      <div className={cn("mt-10 grid gap-12", aside && "lg:grid-cols-[1.15fr_0.85fr] lg:items-center")}>
        <div>
          <p className="text-sm font-medium text-brand-soft">{eyebrow}</p>
          <h1 className="text-gradient mt-4 text-[42px] leading-[1.03] font-semibold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <div className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">{children}</div>
        </div>
        {aside ? <div className="mx-auto w-full max-w-sm">{aside}</div> : null}
      </div>
    </section>
  );
}
