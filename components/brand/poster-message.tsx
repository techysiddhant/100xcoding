import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";

export const posterRing = "outline-offset-2 focus-visible:outline-2 focus-visible:outline-white";

export const posterButton = `inline-flex min-h-13 items-center justify-center rounded-[10px] bg-[#f5efe4] px-7 text-[15px] font-bold text-app-violet-ink hover:bg-white ${posterRing}`;

/** A full-page message in the brand purple: page not found, and the crash screen. */
export function PosterMessage({
  word,
  title,
  text,
  children,
}: {
  word: string;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[#5b2fc4] text-[#f5efe4]">
      <header className="px-[clamp(20px,4vw,48px)] py-5">
        {/* A plain link: after a crash, only a full page load is sure to work. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" aria-label="100xcoding home" className={`inline-flex min-h-11 items-center rounded-lg ${posterRing}`}>
          <Logo markClassName="size-7" className="text-[13px] [&_.text-brand]:text-app-violet-soft [&_.text-white\/60]:text-white/85" />
        </a>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        <p aria-hidden className="font-display text-[clamp(140px,26vw,340px)] leading-none text-app-yellow">
          {word}
        </p>
        <h1 className="mt-5 text-[40px] leading-[1.08] font-bold tracking-[-0.04em] text-white max-[480px]:text-[32px]">
          {title}
        </h1>
        <p className="mt-3 max-w-[46ch] text-[16.5px] text-[#f3edff]">{text}</p>
        {children}
      </main>
    </div>
  );
}
