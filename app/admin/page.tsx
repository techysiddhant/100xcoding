import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { hasRole } from "@/lib/roles";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <WaitlistTable />
      </Suspense>
    </main>
  );
}

async function WaitlistTable() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  if (!hasRole(session.user.role, "admin")) redirect("/");

  const rows = await db.select().from(schema.waitlist).orderBy(desc(schema.waitlist.createdAt));

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Waitlist</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {rows.length} people · {rows.filter((r) => r.confirmedAt).length} confirmed
      </p>
      <div className="mt-6 overflow-hidden rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Email</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">From</th>
              <th className="px-4 py-2 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2">{r.email}</td>
                <td className="px-4 py-2">
                  {r.confirmedAt ? (
                    <span className="text-emerald-400">Confirmed</span>
                  ) : (
                    <span className="text-muted-foreground">Unconfirmed</span>
                  )}
                </td>
                <td className="px-4 py-2 text-muted-foreground">{r.source ?? "—"}</td>
                <td className="px-4 py-2 text-muted-foreground">
                  {r.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
