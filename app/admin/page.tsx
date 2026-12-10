import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { count, desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { countApproved } from "@/lib/approval";
import { db, schema } from "@/lib/db";
import { hasRole } from "@/lib/roles";
import { getContentVersion } from "@/lib/content/version";
import { getAutoApproveLimitInfo, getSubmitLimitInfo, SETTINGS } from "@/lib/settings";
import { SettingForm } from "./setting-form";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const RECENT_SUBMISSIONS = 50;

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <Admin />
      </Suspense>
    </main>
  );
}

async function Admin() {
  await requireAdmin("/admin");

  const { user, submissions } = schema;
  const [content, limitInfo, approveInfo, approvedCount, users, recent] = await Promise.all([
    getContentVersion(),
    getSubmitLimitInfo(),
    getAutoApproveLimitInfo(),
    countApproved(),
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        verified: user.emailVerified,
        access: user.access,
        role: user.role,
        createdAt: user.createdAt,
        // Chapters, not submits: a learner may submit a chapter more than once.
        completed: sql<number>`count(distinct ${submissions.labSlug} || '/' || ${submissions.chapterSlug}) filter (where ${submissions.status} = 'done')`.mapWith(Number),
        allPassed:
          sql<number>`count(distinct ${submissions.labSlug} || '/' || ${submissions.chapterSlug}) filter (where ${submissions.status} = 'done' and ${submissions.passed} = ${submissions.total})`.mapWith(
            Number,
          ),
      })
      .from(user)
      .leftJoin(submissions, eq(submissions.userId, user.id))
      .groupBy(user.id)
      .orderBy(desc(user.createdAt)),
    db
      .select({
        id: submissions.id,
        email: user.email,
        labSlug: submissions.labSlug,
        chapterSlug: submissions.chapterSlug,
        status: submissions.status,
        passed: submissions.passed,
        total: submissions.total,
        durationMs: submissions.durationMs,
        errorMessage: submissions.errorMessage,
        createdAt: submissions.createdAt,
      })
      .from(submissions)
      .innerJoin(user, eq(user.id, submissions.userId))
      .orderBy(desc(submissions.createdAt))
      .limit(RECENT_SUBMISSIONS),
  ]);
  const [{ value: submissionCount }] = await db.select({ value: count() }).from(submissions);

  const failures = recent.filter((r) => r.status === "error").length;

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
      <nav className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
        {[
          ["/admin/users", "Users & approvals"],
          ["#settings", "Settings"],
          ["#users", "Users"],
          ["#submissions", "Submissions"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="hover:text-white">
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="Approved (auto-approve limit)"
          value={approveInfo.value === 0 ? `${approvedCount} (auto off)` : `${approvedCount} / ${approveInfo.value}`}
          tone={approveInfo.value > 0 && approvedCount >= approveInfo.value ? "warn" : undefined}
        />
        <Stat label="Accounts" value={`${users.length} (${users.filter((u) => u.verified).length} verified)`} />
        <Stat label="Graded submits" value={String(submissionCount)} />
        <Stat
          label={`Grading failures (last ${RECENT_SUBMISSIONS})`}
          value={String(failures)}
          tone={failures ? "warn" : undefined}
        />
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Labs:{" "}
        {content.source === "pulled" ? (
          <>
            content repo <span className="font-mono text-white">{content.sha.slice(0, 7)}</span> ({content.ref})
            {content.pulledAt ? `, pulled ${when(content.pulledAt)}` : ""}
          </>
        ) : (
          <>
            local folder <span className="font-mono text-white">{content.dir}/</span>
            {content.sample ? <span className="text-amber-300"> (the public sample lab: never in production)</span> : null}
          </>
        )}
      </p>

      <Section id="settings" title="Settings" note="admin-only: never shown to users">
        <div className="mt-3 grid gap-3">
          <SettingForm
            setting="autoApproveLimit"
            label="Auto-approve limit"
            help="Accounts approved automatically when they verify their email (admins don't count). Past it, new accounts wait for you on Users & approvals. 0 = approve nobody automatically."
            value={approveInfo.value}
            max={SETTINGS.autoApproveLimit.max}
            note={changed(approveInfo.updatedAt)}
          />
          <SettingForm
            setting="submitLimit"
            label="Graded submits per chapter"
            help="Each submit runs on Daytona and costs money. 0 = unlimited."
            value={limitInfo.value}
            max={SETTINGS.submitAttemptsPerChapter.max}
            note={changed(limitInfo.updatedAt)}
          />
        </div>
      </Section>


      <Section id="users" title="Users" note={`${users.length} accounts`}>
        <p className="mt-1 text-sm text-muted-foreground">
          To approve people waiting for access, open{" "}
          <Link href="/admin/users" className="text-brand-soft hover:text-white">
            Users &amp; approvals
          </Link>
          .
        </p>
        <Table
          head={["Name", "Email", "Status", "Chapters", "Joined"]}
          rows={users.map((u) => [
            <span key="n">
              {u.name}
              {hasRole(u.role, "admin") ? <span className="ml-2 text-xs text-brand-soft">admin</span> : null}
            </span>,
            u.email,
            !u.verified ? (
              <span key="v" className="text-muted-foreground">
                Unverified
              </span>
            ) : u.access === "approved" || hasRole(u.role, "admin") ? (
              <span key="v" className="text-emerald-400">
                Approved
              </span>
            ) : (
              <span key="v" className="text-amber-300">
                Waiting
              </span>
            ),
            u.completed ? `${u.completed} submitted (${u.allPassed} solved)` : "—",
            when(u.createdAt),
          ])}
          empty="No accounts yet."
        />
      </Section>

      <Section id="submissions" title="Recent submissions" note={`latest ${Math.min(recent.length, RECENT_SUBMISSIONS)}`}>
        <Table
          head={["When", "User", "Chapter", "Result", "Time", "Error"]}
          rows={recent.map((r) => [
            when(r.createdAt),
            r.email,
            `${r.labSlug}/${r.chapterSlug}`,
            r.status === "done" ? (
              <span key="r" className={r.passed === r.total ? "text-emerald-400" : undefined}>
                {r.passed}/{r.total}
              </span>
            ) : r.status === "error" ? (
              <span key="r" className="text-amber-300">
                our error · attempt given back
              </span>
            ) : (
              <span key="r" className="text-muted-foreground">
                running
              </span>
            ),
            r.durationMs ? `${(r.durationMs / 1000).toFixed(1)} s` : "—",
            r.errorMessage ? (
              <span key="e" className="line-clamp-2 max-w-sm text-xs text-amber-300/80" title={r.errorMessage}>
                {r.errorMessage}
              </span>
            ) : (
              "—"
            ),
          ])}
          empty="No submissions yet."
        />
      </Section>

    </>
  );
}

function changed(at: Date | null) {
  return at ? `last changed ${when(at)}` : "at its default";
}

/** UTC, like every timestamp we store. */
function when(d: Date) {
  return `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "warn" }) {
  return (
    <div className="rounded-xl border border-white/10 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${tone === "warn" ? "text-amber-300" : "text-white"}`}>{value}</p>
    </div>
  );
}

function Section({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-20">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <span className="text-xs text-muted-foreground">{note}</span>
      </div>
      {children}
    </section>
  );
}

function Table({ head, rows, empty }: { head: string[]; rows: ReactNode[][]; empty: string }) {
  if (rows.length === 0) return <p className="mt-3 text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-sm">
        <thead className="bg-white/5 text-left text-xs text-muted-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-2 font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {rows.map((cells, i) => (
            <tr key={i}>
              {cells.map((c, j) => (
                <td key={j} className="px-4 py-2 align-top">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
