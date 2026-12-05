import { Suspense } from "react";
import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-sm">
        <Link href="/" aria-label="100xcoding home">
          <Logo />
        </Link>
        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Got an invite?{" "}
          <Link href="/sign-up" className="text-brand-soft underline-offset-4 hover:underline">
            Create your account
          </Link>
          . No invite yet?{" "}
          <Link href="/#waitlist" className="text-brand-soft underline-offset-4 hover:underline">
            Join the waitlist
          </Link>
        </p>
        <div className="mt-8">
          <Suspense>
            <SignInForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
