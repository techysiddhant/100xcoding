import type { Metadata } from "next";
import { BetaCta } from "@/components/landing/beta-cta";
import { SignUpActions } from "@/components/landing/sign-up-actions";
import { CheckIcon } from "lucide-react";
import { Backdrop } from "@/components/landing/backdrop";
import { Features } from "@/components/landing/features";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LabEditor } from "@/components/landing/lab-editor";
import { LabsLineup } from "@/components/landing/labs-lineup";
import { PageHero } from "@/components/landing/page-hero";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteNav } from "@/components/landing/site-nav";
import { baseOpenGraph } from "@/lib/site";

const description =
  "Labs is the first feature of 100xcoding: real production bugs you fix in your browser, graded by hidden tests. Each lab is a short course of real bugs, starting with React.";

export const metadata: Metadata = {
  title: "Labs: fix real bugs, graded by hidden tests",
  description,
  alternates: { canonical: "/labs" },
  openGraph: { ...baseOpenGraph, title: "Labs · 100xcoding", description, url: "/labs" },
};

export default function LabsPage() {
  return (
    <main className="relative flex-1 overflow-x-clip">
      <Backdrop height="h-225" />
      <SiteNav />

      <PageHero
        crumbs={[
          { href: "/", label: "100xcoding" },
          { href: "/labs", label: "Labs" },
        ]}
        eyebrow="Labs · our first feature"
        title={
          <>
            Fix real bugs. <br className="hidden sm:block" />
            Graded by hidden tests.
          </>
        }
      >
        <p>
          Each lab is a short course of real bugs from one product team&rsquo;s codebase, one bug per chapter.
          Read the ticket, fix the code in your browser, run it as often as you like, then submit to hidden
          tests. Finish a chapter to unlock the next, and learn the idea behind each fix.
        </p>
        <SignUpActions source="labs" className="mt-8" />
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-white/50">
          {["First lab: React", "Runs in your browser", "Free during beta"].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <CheckIcon className="size-3.5 text-brand-soft" /> {t}
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="relative mx-auto mt-20 w-full max-w-6xl px-4 sm:px-6">
        <div className="absolute inset-x-10 top-10 -z-10 h-2/3 rounded-full bg-brand/20 blur-[100px]" aria-hidden />
        <div className="overflow-hidden rounded-[18px] border border-white/10">
          <LabEditor />
        </div>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Chapter 1 of the React lab. Try it: <span className="text-white/80">Run tests</span>, fix lines 7
          and 8 yourself (or <span className="text-white/80">Show me the fix</span>), then run them again.
        </p>
      </section>

      <HowItWorks />
      <Features />
      <LabsLineup />
      <BetaCta
        source="labs"
        body="Labs opens with the React lab for a small first group, so we can listen closely and ship fast. Free while the beta lasts."
      />
      <SiteFooter />
    </main>
  );
}
