import { Suspense } from "react";
import type { Metadata } from "next";
import { DeadLink, NewPasswordForm, OpenLinkAgain } from "@/components/auth/new-password-form";
import { getResetEmail } from "@/lib/password-reset";

// The URL holds the link's secret, so other sites never get it as the referrer.
export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <Suspense fallback={<div aria-hidden className="h-72" />}>
      <ResetPassword searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPassword({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  if (!token) return <OpenLinkAgain />;
  const email = typeof token === "string" ? await getResetEmail(token) : null;
  return email ? <NewPasswordForm key={String(token)} token={String(token)} email={email} /> : <DeadLink />;
}
