import type { Metadata } from "next";
import { BetaCta } from "@/components/landing/beta-cta";
import { SignUpActions } from "@/components/landing/sign-up-actions";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { HomeJsonLd } from "@/components/seo/json-ld";
import { baseOpenGraph } from "@/lib/site";
import { Backdrop } from "@/components/landing/backdrop";
import { Faq } from "@/components/landing/faq";
import { TopicMarquee } from "@/components/landing/features";
import { GrowthLoop } from "@/components/landing/growth-loop";
import { LabEditor } from "@/components/landing/lab-editor";
import { LabsTeaser } from "@/components/landing/labs-teaser";
import { WordRotator } from "@/components/landing/motion";
import { Problem } from "@/components/landing/problem";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteNav } from "@/components/landing/site-nav";
import { SpotTheBug } from "@/components/landing/spot-the-bug";

// The home page owns the canonical URL for the brand; Labs and each lab have their own pages.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  // A page's openGraph replaces the layout's whole object, so spread the shared fields.
  openGraph: { ...baseOpenGraph, url: "/" },
};

export default function HomePage() {
  return (
    <main className="relative flex-1 overflow-x-clip">
      <HomeJsonLd />
      <Backdrop />
      <SiteNav />

      {/* hero: the platform promise */}
      <section className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-6 pt-16 text-center sm:pt-24">
        <Link
          href="/labs"
          className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/4 py-1 pr-3 pl-1 text-[13px] text-white/75 backdrop-blur transition-colors hover:border-brand/40"
        >
          <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">Beta</span>
          Labs is opening with React
          <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <h1 className="text-gradient mt-7 max-w-5xl text-[44px] leading-[1.02] font-semibold tracking-tighter text-balance sm:text-7xl lg:text-[84px]">
          Become a better <br className="hidden sm:block" />developer.
        </h1>

        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 font-mono text-sm text-white/50 sm:text-base">
          <span className="text-brand-soft">$</span> practise →
          <WordRotator
            className="min-w-[17ch] text-left"
            wordClassName="text-gradient-brand font-semibold"
            words={["debugging", "reading code", "shipping fixes", "explaining your fix", "writing tests"]}
          />
        </p>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
          Practise the work developers actually do: fixing real bugs, reading code you didn&rsquo;t
          write, shipping fixes that pass review. Starting with <span className="text-white">Labs</span>,
          real React bugs you fix in your browser.
        </p>

        <SignUpActions source="hero" className="mt-9 justify-center" />

        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-white/50">
          {["Free during beta", "Runs in your browser", "Graded by hidden tests"].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <CheckIcon className="size-3.5 text-brand-soft" /> {t}
            </li>
          ))}
        </ul>
      </section>

      {/* product demo with glowing frame */}
      <section className="relative mx-auto mt-20 w-full max-w-6xl px-4 sm:px-6">
        <div className="absolute inset-x-10 top-10 -z-10 h-2/3 rounded-full bg-brand/25 blur-[100px]" aria-hidden />
        <div className="tilt-in origin-top">
          <div className="relative overflow-hidden rounded-[18px] p-px">
            <div className="glow-frame absolute -inset-full" aria-hidden />
            <div className="relative rounded-[17px] bg-zinc-950">
              <LabEditor />
            </div>
          </div>
        </div>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Chapter 1 of the React lab. Try it: <span className="text-white/80">Run tests</span>, fix
          lines 7 and 8 yourself (or <span className="text-white/80">Show me the fix</span>), then run them again.
        </p>
      </section>

      <SpotTheBug />

      <div className="mt-28">
        <TopicMarquee />
      </div>

      <Problem />
      <GrowthLoop />
      <LabsTeaser />
      <BetaCta source="footer" />
      <Faq />
      <SiteFooter />
    </main>
  );
}
