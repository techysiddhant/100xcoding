import type { Metadata } from "next";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { HomeJsonLd } from "@/components/seo/json-ld";
import { baseOpenGraph } from "@/lib/site";
import { LabsLineup } from "@/components/landing/labs-lineup";
import { SiteNav } from "@/components/landing/site-nav";
import { Faq } from "@/components/landing/faq";
import { Features, TopicMarquee } from "@/components/landing/features";
import { FirstLab } from "@/components/landing/first-lab";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LabEditor } from "@/components/landing/lab-editor";
import { WordRotator } from "@/components/landing/motion";
import { WaitlistForm } from "@/components/landing/waitlist-form";

// The home page is the only page meant for search, so it owns the canonical URL.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  // A page's openGraph replaces the layout's whole object, so spread the shared fields.
  openGraph: { ...baseOpenGraph, url: "/" },
};

const footerLinks = [
  { href: "#labs", label: "Labs" },
  { href: "#how", label: "How it works" },
  { href: "#react", label: "React lab" },
  { href: "#faq", label: "FAQ" },
];

export default function ComingSoonPage() {
  return (
    <main className="relative flex-1 overflow-x-clip">
      <HomeJsonLd />
      {/* backdrop: aurora + braces pattern */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-275" aria-hidden>
        <div className="absolute -top-80 left-1/2 h-180 w-300 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,oklch(0.55_0.22_290/0.45),transparent)] blur-2xl" />
        <div className="absolute top-10 left-[12%] h-90 w-105 rounded-full bg-[radial-gradient(closest-side,oklch(0.6_0.15_220/0.18),transparent)] blur-2xl" />
        <div className="bg-braces absolute inset-0" />
      </div>

      <SiteNav />

      {/* hero */}
      <section className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-6 pt-16 text-center sm:pt-24">
        <a
          href="#labs"
          className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/4 py-1 pr-3 pl-1 text-[13px] text-white/75 backdrop-blur transition-colors hover:border-brand/40"
        >
          <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">New</span>
          First lab: React Interview Labs
          <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </a>

        <h1 className="text-gradient mt-7 max-w-5xl text-[44px] leading-[1.02] font-semibold tracking-tighter text-balance sm:text-7xl lg:text-[84px]">
          Become a better developer, <br className="hidden sm:block" />one lab at a time.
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
          Hands-on labs built from real production bugs. Read the ticket, fix it in your browser,
          submit once. Hidden tests decide. We&rsquo;re starting with React.
        </p>

        <WaitlistForm source="hero" className="mt-9 text-left" />

        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-white/50">
          {["Free during beta", "Nothing to install", "One attempt per case"].map((t) => (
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
          A case from React Interview Labs. Try it: <span className="text-white/80">Run tests</span>,
          then <span className="text-white/80">Try the fix</span>, then run them again.
        </p>
      </section>

      <div className="mt-24">
        <TopicMarquee />
      </div>

      <LabsLineup />
      <Features />
      <HowItWorks />
      <FirstLab />

      {/* closing CTA */}
      <section id="waitlist" className="mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-16">
        <div className="reveal relative isolate overflow-hidden rounded-[2rem] border border-white/10 px-6 py-20 text-center sm:px-12">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_90%_at_50%_110%,oklch(0.55_0.22_290/0.55),transparent)]" />
          <div className="grain absolute inset-0 -z-10 opacity-25" />

          <div className="mx-auto mb-10 grid w-fit grid-cols-10 gap-1.5" role="img" aria-label="50 seats">
            {Array.from({ length: 50 }, (_, i) => (
              <span
                key={i}
                className="size-2.5 rounded-[3px] bg-brand/70 shadow-[0_0_8px] shadow-brand/50"
                style={{ opacity: 0.35 + ((i * 37) % 65) / 100 }}
              />
            ))}
          </div>

          <h2 className="text-gradient text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">
            Be one of the first 50.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-white/70">
            The beta opens with React Interview Labs for a small first cohort, so we can listen closely and ship fast. Free while the beta lasts.
          </p>
          <div className="mt-9 flex justify-center">
            <WaitlistForm source="footer" className="text-left" />
          </div>
        </div>
      </section>

      <Faq />

      {/* footer */}
      <footer className="relative mt-10 overflow-hidden border-t border-white/5">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 pt-14 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Hands-on labs for developers who learn by doing.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/60">
            {footerLinks.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-white">
                {n.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mx-auto mt-10 flex w-full max-w-6xl flex-wrap gap-x-6 gap-y-2 px-6 text-xs text-white/40">
          <span>© 2026 100xcoding</span>
          <a href="/terms" className="hover:text-white/70">Terms</a>
          <a href="/privacy-policy" className="hover:text-white/70">Privacy</a>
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
    </main>
  );
}
