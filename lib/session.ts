import "server-only";
import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasAccess } from "./access";
import { auth } from "./auth";
import { hasRole } from "./roles";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  /** Approved for the beta (or an admin): may use Labs. Otherwise the account is waiting. */
  hasAccess: boolean;
};

/** The signed-in user, or null. Reads the request, so call it inside a <Suspense> boundary. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const requestHeaders = await headers();
  // Database reads open connections, and pg's sign-in to Postgres makes a random nonce
  // (crypto.getRandomValues). Tell Next.js this is request-time work, not prerender.
  await io();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) return null;
  const { id, name, email, role, access } = session.user as typeof session.user & { role?: string | null };
  const isAdmin = hasRole(role, "admin");
  return { id, name, email, isAdmin, hasAccess: hasAccess({ access, isAdmin }) };
}

/** The signed-in user; anyone else is sent to sign in and brought back to `next` afterwards. */
export async function requireUser(next: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  return user;
}

/** A signed-in user with beta access. Accounts still waiting for approval go to /waiting. */
export async function requireApprovedUser(next: string): Promise<CurrentUser> {
  const user = await requireUser(next);
  if (!user.hasAccess) redirect("/waiting");
  return user;
}

export { safeNext } from "./safe-next";
