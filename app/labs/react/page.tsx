import type { Metadata } from "next";
import { BetaCta } from "@/components/landing/beta-cta";
import { SignUpActions } from "@/components/landing/sign-up-actions";
import { CheckIcon } from "lucide-react";
import { Backdrop } from "@/components/landing/backdrop";
import { FirstLab } from "@/components/landing/first-lab";
import { LabCover } from "@/components/landing/lab-cover";
import { PageHero } from "@/components/landing/page-hero";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteNav } from "@/components/landing/site-nav";
import { reactTrack } from "@/components/landing/tracks";
import { baseOpenGraph } from "@/lib/site";

const description =
  "React: real implementation bugs, the first lab on 100xcoding. Five chapters, one production bug each: stale state, list keys, mutated state, effects and racing requests. Graded by hidden tests, in your browser.";

export const metadata: Metadata = {
  title: "React lab: fix real React bugs",
  description,
  alternates: { canonical: "/labs/react" },
  openGraph: { ...baseOpenGraph, title: "React lab · Labs · 100xcoding", description, url: "/labs/react" },
};

const forYou = [
  "You can build a React app, but bugs in someone else's code slow you down.",
  "You want to explain why a fix works, in a code review or an interview.",
  "You learn faster by doing than by watching.",
];

export default function ReactTrackPage() {
  return (
    <main className="relative flex-1 overflow-x-clip">
      <Backdrop height="h-225" />
      <SiteNav />

      <PageHero
        crumbs={[
          { href: "/", label: "100xcoding" },
          { href: "/labs", label: "Labs" },
          { href: "/labs/react", label: "React" },
        ]}
        eyebrow={`Lab ${reactTrack.n} · ${reactTrack.chapters} chapters`}
        title="Fix real React bugs."
        aside={<LabCover />}
      >
        <p>
          Five chapters, one bug each, the kind React teams actually ship: state that updates once instead of
          twice, notes that jump to the wrong row, state changed in place, effects that run twice, and searches
          that show stale results. Fix each one to unlock the next, then learn the idea behind it.
        </p>
        <SignUpActions source="react" className="mt-8" />
      </PageHero>

      <section className="mx-auto w-full max-w-6xl px-6 pt-28">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="reveal rounded-3xl border border-white/10 bg-white/2.5 p-7">
            <p className="text-sm font-medium text-brand-soft">What you&rsquo;ll practise</p>
            <ul className="mt-5 grid grid-cols-2 gap-3 text-sm text-white/80">
              {reactTrack.topics.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-brand-soft" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal rounded-3xl border border-white/10 bg-white/2.5 p-7">
            <p className="text-sm font-medium text-brand-soft">It&rsquo;s for you if</p>
            <ul className="mt-5 space-y-3 text-sm text-white/80">
              {forYou.map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-brand-soft" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <FirstLab />
      <BetaCta
        source="react"
        title="Start with the React lab."
        body="The beta opens with this lab. We're letting people in a few at a time. Free while the beta lasts."
      />
      <SiteFooter />
    </main>
  );
}
