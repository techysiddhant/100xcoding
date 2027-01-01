import type { ReactNode } from "react";
import Link from "next/link";
import { authButton, authLink, authNote, AuthTitle } from "./auth-form";

/** Shown in place of a form once its link is on the way. */
export function CheckEmail({ children, help, again }: { children: ReactNode; help: string; again: () => void }) {
  return (
    <>
      <AuthTitle title="Check your email" announce>
        {children}
      </AuthTitle>
      <Link href="/sign-in" className={authButton}>
        Go to sign in
      </Link>
      <p className={authNote}>
        Nothing there? {help} Wrong address?{" "}
        <button type="button" onClick={again} className={authLink}>
          Use a different email
        </button>
      </p>
    </>
  );
}
