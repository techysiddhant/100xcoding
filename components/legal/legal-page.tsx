import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { site } from "@/lib/site";

/** Shared frame for the Terms and Privacy pages: readable width and simple prose styles. */
export function LegalPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-24">
      <Link href="/" aria-label="100xcoding home">
        <Logo />
      </Link>
      <h1 className="mt-12 text-4xl font-semibold tracking-[-0.03em]">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated: {site.legalUpdated}</p>
      <div className="mt-6 text-white/80">{intro}</div>
      <article
        className={[
          "mt-10 space-y-4 leading-relaxed text-white/75",
          "[&_h2]:mt-12 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-white",
          "[&_h3]:mt-6 [&_h3]:font-semibold [&_h3]:text-white",
          "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5",
          "[&_a]:text-brand-soft [&_a]:underline-offset-4 [&_a]:hover:underline",
          "[&_strong]:text-white",
        ].join(" ")}
      >
        {children}
      </article>
      <p className="mt-16 border-t border-white/10 pt-6 text-sm text-muted-foreground">
        Questions? Email <a className="text-brand-soft" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
        {" "}See also our <Link className="text-brand-soft" href="/terms">Terms</Link> and{" "}
        <Link className="text-brand-soft" href="/privacy-policy">Privacy Policy</Link>.
      </p>
    </main>
  );
}
