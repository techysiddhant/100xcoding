import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ConfirmWaitlistForm } from "@/components/landing/confirm-waitlist-form";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false },
  // The token is in the URL; don't send it to other sites in the Referer header.
  referrer: "no-referrer",
};

export default function ConfirmWaitlistPage({ searchParams }: PageProps<"/waitlist/confirm">) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-sm">
        <Link href="/" aria-label="100xcoding home">
          <Logo />
        </Link>
        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Confirm your email</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          One click to save your spot on the waitlist for the private beta.
        </p>
        <div className="mt-8">
          <Suspense>
            <TokenForm searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function TokenForm({ searchParams }: Pick<PageProps<"/waitlist/confirm">, "searchParams">) {
  const { token } = await searchParams;
  return <ConfirmWaitlistForm token={typeof token === "string" ? token : ""} />;
}
