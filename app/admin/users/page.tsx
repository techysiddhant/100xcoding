import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, count, desc, eq, inArray, not, or, sql, type SQL } from "drizzle-orm";
import { ChevronLeftIcon } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { countApproved, isAdminRole } from "@/lib/approval";
import { db, schema } from "@/lib/db";
import { hasRole } from "@/lib/roles";
import { getAutoApproveLimit } from "@/lib/settings";
import { UsersTable, type UserRow } from "./users-table";

export const metadata: Metadata = { title: "Users · Admin", robots: { index: false } };

const TABS = {
  waiting: { label: "Waiting", empty: "Nobody is waiting for approval." },
  approved: { label: "Approved", empty: "No approved accounts yet." },
  unverified: { label: "Unverified", empty: "Every account has verified its email." },
  all: { label: "All", empty: "No accounts yet." },
} as const;
type Tab = keyof typeof TABS;

/** Rows per tab: enough to work through, without loading every account on each approval. */
const PAGE_SIZE = 200;

const isTab = (t: unknown): t is Tab => typeof t === "string" && t in TABS;

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <Users searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Users({ searchParams }: { searchParams: PageProps<"/admin/users">["searchParams"] }) {
  await requireAdmin("/admin/users");
  const requested = (await searchParams).tab;
  const tab: Tab = isTab(requested) ? requested : "waiting";

  const { user, submissions } = schema;
  const isAdmin = sql`(${isAdminRole})`;
  const where: Record<Tab, SQL | undefined> = {
    waiting: and(eq(user.emailVerified, true), eq(user.access, "pending"), not(isAdmin)),
    approved: and(eq(user.emailVerified, true), or(eq(user.access, "approved"), isAdmin)),
    unverified: eq(user.emailVerified, false),
    all: undefined,
  };

  const [limit, approvedCount, [counts], users] = await Promise.all([
    getAutoApproveLimit(),
    countApproved(),
    db
      .select({
        waiting: sql<number>`count(*) filter (where ${where.waiting})`.mapWith(Number),
        approved: sql<number>`count(*) filter (where ${where.approved})`.mapWith(Number),
        unverified: sql<number>`count(*) filter (where ${where.unverified})`.mapWith(Number),
        all: count(),
      })
      .from(user),
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        verified: user.emailVerified,
        access: user.access,
        createdAt: user.createdAt,
        approvedAt: user.approvedAt,
        approvedBy: user.approvedBy,
        approvalEmailedAt: user.approvalEmailedAt,
        chapters: sql<number>`(
          select count(distinct ${submissions.labSlug} || '/' || ${submissions.chapterSlug})
          from ${submissions}
          where ${submissions.userId} = ${user.id} and ${submissions.status} = 'done'
        )`.mapWith(Number),
      })
      .from(user)
      .where(where[tab])
      // Oldest first, so the people who have waited longest are at the top; "All" shows the newest first.
      .orderBy(tab === "all" ? desc(user.createdAt) : asc(user.createdAt))
      .limit(PAGE_SIZE),
  ]);

  // Who approved each account: an admin's id, shown as their email.
  const adminIds = [...new Set(users.map((u) => u.approvedBy).filter((id): id is string => !!id && id !== "auto"))];
  const admins = adminIds.length
    ? await db.select({ id: user.id, email: user.email }).from(user).where(inArray(user.id, adminIds))
    : [];
  const emailById = new Map(admins.map((a) => [a.id, a.email]));

  const rows: UserRow[] = users.map((u) => {
    const byAdmin = u.approvedBy !== null && u.approvedBy !== "auto";
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      isAdmin: hasRole(u.role, "admin"),
      verified: u.verified,
      access: u.access,
      signedUpAt: u.createdAt.toISOString(),
      approvedAt: u.approvedAt?.toISOString() ?? null,
      approvedBy: u.approvedBy === "auto" ? "auto" : u.approvedBy ? (emailById.get(u.approvedBy) ?? "an admin") : null,
      emailed: byAdmin ? (u.approvalEmailedAt ? "sent" : "failed") : null,
      chapters: u.chapters,
    };
  });

  return (
    <>
      <Link href="/admin" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-white">
        <ChevronLeftIcon className="size-3.5" /> Admin
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Users</h1>

      {/* Admin-only numbers: the limit is never shown to users. */}
      <p className="mt-2 text-sm text-muted-foreground">
        <span className="text-white">{approvedCount}</span> approved ·{" "}
        {limit === 0 ? (
          "automatic approval is off"
        ) : (
          <>
            auto-approve limit <span className="text-white">{limit}</span>
            {approvedCount >= limit ? " (reached: new accounts wait for you)" : ` (${limit - approvedCount} left)`}
          </>
        )}{" "}
        ·{" "}
        <span className={counts.waiting ? "text-amber-300" : undefined}>{counts.waiting} waiting</span>{" "}
        ·{" "}
        <Link href="/admin#settings" className="text-brand-soft hover:text-white">
          change the limit
        </Link>
      </p>

      <nav aria-label="Filter users" className="mt-6 flex flex-wrap gap-1 border-b border-white/10">
        {(Object.keys(TABS) as Tab[]).map((t) => (
          <Link
            key={t}
            href={t === "waiting" ? "/admin/users" : `/admin/users?tab=${t}`}
            aria-current={t === tab ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 py-2 text-sm ${
              t === tab ? "border-brand text-white" : "border-transparent text-muted-foreground hover:text-white"
            }`}
          >
            {TABS[t].label} <span className="text-xs text-muted-foreground">{counts[t]}</span>
          </Link>
        ))}
      </nav>

      <UsersTable key={tab} rows={rows} approvedCount={approvedCount} limit={limit} empty={TABS[tab].empty} />
      {counts[tab] > rows.length ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Showing the {tab === "all" ? "newest" : "oldest"} {rows.length} of {counts[tab]}. Approve some to see the next ones.
        </p>
      ) : null}
    </>
  );
}
