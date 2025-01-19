"use server";

import { redirect } from "next/navigation";
import { getSession } from "./get-session";

export function withAuth(action: any, defaultCallbackUrl: string = "/") {
  return async (...args: Parameters<typeof action>) => {
    const session = await getSession();

    // Redirect to sign-in if no authenticated session
    if (!session || !session.user) {
      redirect(
        `/sign-in?msg=Sign-in required&callbackUrl=${encodeURIComponent(
          defaultCallbackUrl
        )}`
      );
    }

    // Proceed to the wrapped action
    return action(...args, session.user);
  };
}
