import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc, inArray, sql } from "drizzle-orm";
import { focusRing, quietButton } from "@/components/editor/ui";
import { accountsIn, countAccounts, type AccountTab } from "@/lib/accounts";
import { requireAdmin } from "@/lib/admin";
import { countApproved } from "@/lib/approval";
import { db, schema } from "@/lib/db";
import { hasRole } from "@/lib/roles";
import { getAutoApproveLimit } from "@/lib/settings";
import { UsersTable, type UserRow } from "./users-table";

export const metadata: Metadata = { title: "Users · Admin", robots: { index: false } };

const TABS: Record<AccountTab, { label: string; empty: string }> = {
  waiting: { label: "Waiting", empty: "Nobody is waiting for approval." },
  approved: { label: "Approved", empty: "No approved accounts yet." },
  unverified: { label: "Unverified", empty: "Every account has confirmed its email." },
  all: { label: "All", empty: "No accounts yet." },
};

/** Rows per page: enough to work through, without loading every account on each approval. */
const PAGE_SIZE = 200;

const hrefOf = (tab: AccountTab, page = 1) => {
  const query = new URLSearchParams({ ...(tab === "waiting" ? {} : { tab }), ...(page > 1 ? { page: String(page) } : {}) }).toString();
  return query ? `/admin/users?${query}` : "/admin/users";
};

const isTab = (t: unknown): t is AccountTab => typeof t === "string" && Object.hasOwn(TABS, t);

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return (
    <Suspense
      fallback={
        <>
          <h1 className="text-3xl font-bold tracking-[-0.03em]">Users</h1>
          <div aria-hidden className="mt-6 h-96 animate-pulse rounded-2xl bg-app-card motion-reduce:animate-none" />
        </>
      }
    >
      <Users searchParams={searchParams} />
    </Suspense>
  );
}

async function Users({ searchParams }: Pick<PageProps<"/admin/users">, "searchParams">) {
  await requireAdmin("/admin/users");
  const { tab: requested, page: requestedPage } = await searchParams;
  const tab: AccountTab = isTab(requested) ? requested : "waiting";

  const { user, submissions } = schema;
  // Chapters, not submits: a learner may submit a chapter more than once.
  const chapters = sql`select count(distinct ${submissions.labSlug} || '/' || ${submissions.chapterSlug}) from ${submissions}
    where ${submissions.userId} = ${user.id} and ${submissions.status} = 'done'`;

  const counts = await countAccounts();
  // Approving people can leave fewer pages than the address asks for: show the last one.
  const pages = Math.max(1, Math.ceil(counts[tab] / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(requestedPage)) || 1));

  const [limit, approvedCount, users] = await Promise.all([
    getAutoApproveLimit(),
    countApproved(),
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
        submitted: sql<number>`(${chapters})`.mapWith(Number),
        solved: sql<number>`(${chapters} and ${submissions.passed} = ${submissions.total})`.mapWith(Number),
      })
      .from(user)
      .where(accountsIn[tab])
      // Oldest first, so the people who have waited longest are at the top; "All" shows the newest first.
      // The id settles ties, so nobody is on two pages or on none.
      .orderBy(tab === "all" ? desc(user.createdAt) : asc(user.createdAt), asc(user.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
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
      submitted: u.submitted,
      solved: u.solved,
    };
  });

  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
        <h1 className="text-3xl font-bold tracking-[-0.03em]">Users</h1>
        {/* Admin-only numbers: the limit is never shown to users. */}
        <p className="text-[14.5px] text-app-soft">
          {approvedCount} approved, not counting admins.{" "}
          {limit === 0
            ? "Automatic approval is off."
            : `Auto-approve limit ${limit}${approvedCount >= limit ? ", reached: new accounts wait for you" : ""}.`}{" "}
          <Link href="/admin#settings" className={`rounded-sm text-app-violet-soft underline underline-offset-4 hover:text-white ${focusRing}`}>
            Change the limit
          </Link>
        </p>
      </div>

      <nav aria-label="Filter users" className="mt-6 flex flex-wrap gap-1">
        {(Object.keys(TABS) as AccountTab[]).map((t) => (
          <Link
            key={t}
            href={hrefOf(t)}
            aria-current={t === tab ? "page" : undefined}
            className={`flex min-h-11 items-center gap-2 rounded-[9px] px-4 text-sm font-bold max-[480px]:px-3 ${
              t === tab ? "bg-app-line text-white" : "text-app-muted hover:text-white"
            } ${focusRing}`}
          >
            {TABS[t].label} <span className="font-semibold text-app-muted">{counts[t]}</span>
          </Link>
        ))}
      </nav>

      <UsersTable key={`${tab}-${page}`} tab={tab} label={TABS[tab].label} rows={rows} approvedCount={approvedCount} limit={limit} empty={TABS[tab].empty} />
      {pages > 1 ? (
        <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center gap-3 text-sm text-app-muted">
          <p className="mr-auto">
            {(page - 1) * PAGE_SIZE + 1} to {(page - 1) * PAGE_SIZE + rows.length} of {counts[tab]}, {tab === "all" ? "newest" : "oldest"} first
          </p>
          {page > 1 ? (
            <Link href={hrefOf(tab, page - 1)} className={quietButton}>
              Previous
            </Link>
          ) : null}
          {page < pages ? (
            <Link href={hrefOf(tab, page + 1)} className={quietButton}>
              Next
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
