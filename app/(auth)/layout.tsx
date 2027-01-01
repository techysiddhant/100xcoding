import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { focusRing } from "@/components/editor/ui";

/** Every page for getting in: the promise on the left, the form on the right, our name along the bottom. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-zinc-950 text-app-text">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-[420px] left-1/2 h-[820px] w-[1700px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(108_62_232/0.42),transparent)]"
      />
      <header className="relative px-[clamp(20px,4vw,48px)] py-5">
        <Link href="/" aria-label="100xcoding home" className={`inline-flex min-h-11 items-center rounded-lg ${focusRing}`}>
          <Logo markClassName="size-7" className="text-[13px]" />
        </Link>
      </header>
      <main className="relative mx-auto flex w-full max-w-[1240px] flex-1 items-center justify-between gap-x-16 gap-y-10 px-5 pt-1 pb-12 max-[860px]:flex-col max-[860px]:items-stretch max-[860px]:justify-center">
        <h1 className="text-gradient min-w-0 flex-1 text-[clamp(44px,6.4vw,92px)] leading-none font-semibold tracking-[-0.055em] max-[860px]:flex-none">
          Become a better developer.
        </h1>
        <div className="w-full max-w-[400px] max-[860px]:max-w-none">{children}</div>
      </main>
      <div
        aria-hidden
        className="pointer-events-none relative h-[0.66em] text-center text-[19.4vw] leading-[0.86] font-bold tracking-[-0.07em] whitespace-nowrap text-white/[0.045] select-none"
      >
        100<span className="text-app-violet/20">x</span>coding
      </div>
    </div>
  );
}
