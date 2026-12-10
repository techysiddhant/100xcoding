import "server-only";
import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { hasRole } from "./roles";

export type Admin = { id: string; name: string; email: string };

/** The signed-in admin, or null (not signed in, or not an admin). For server actions. */
export async function getAdmin(): Promise<Admin | null> {
  const requestHeaders = await headers();
  await io(); // pg makes a random nonce when it opens a connection: request-time work
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session || !hasRole(session.user.role, "admin")) return null;
  const { id, name, email } = session.user;
  return { id, name, email };
}

/** For admin pages: anyone else is sent to sign in (or home, if signed in but not an admin). */
export async function requireAdmin(next: string): Promise<Admin> {
  const admin = await getAdmin();
  if (admin) return admin;
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  redirect(session ? "/" : `/sign-in?next=${encodeURIComponent(next)}`);
}
