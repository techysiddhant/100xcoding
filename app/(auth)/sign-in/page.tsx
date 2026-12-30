import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { authLink, authNote, AuthTitle } from "@/components/auth/auth-form";
import { LinkNotice } from "@/components/auth/link-notice";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  return (
    <>
      <AuthTitle title="Welcome back">Sign in and pick up where you left off.</AuthTitle>
      <Suspense>
        <LinkNotice />
      </Suspense>
      <SignInForm />
      <p className={authNote}>
        New here?{" "}
        <Link href="/sign-up" className={authLink}>
          Create your account
        </Link>
      </p>
    </>
  );
}
