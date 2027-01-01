import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { ArrowRightIcon } from "lucide-react";
import { AdminTable, Mono } from "@/components/admin/table";
import { scoreBars, TaskMeter } from "@/components/app/task-meter";
import { focusRing } from "@/components/editor/ui";
import { countAccounts } from "@/lib/accounts";
import { requireAdmin } from "@/lib/admin";
import { countApproved } from "@/lib/approval";
import { getContentVersion } from "@/lib/content/version";
import { db, schema } from "@/lib/db";
import { getAutoApproveLimitInfo, getSubmitLimitInfo, SETTINGS } from "@/lib/settings";
import { utc } from "@/lib/utc";
import { SettingForm } from "./setting-form";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const RECENT = 50;

export default function AdminPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-[-0.03em]">Overview</h1>
      <Suspense fallback={<div aria-hidden className="mt-6 h-96 animate-pulse rounded-2xl bg-app-card motion-reduce:animate-none" />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  await requireAdmin("/admin");

  const { user, submissions } = schema;
  const [content, submitInfo, approveInfo, approved, accounts, [submits], recent] = await Promise.all([
    getContentVersion(),
    getSubmitLimitInfo(),
    getAutoApproveLimitInfo(),
    countApproved(),
    countAccounts(),
    db.select({ n: count() }).from(submissions),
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
      .limit(RECENT),
  ]);
  const limit = approveInfo.value;
  const limitReached = limit > 0 && approved >= limit;
  const failures = recent.filter((r) => r.status === "error").length;

  return (
    <>
      {accounts.waiting > 0 ? (
        <section
          aria-label="Needs attention"
          className="mt-[22px] flex flex-wrap items-center gap-x-6 gap-y-3.5 rounded-2xl bg-app-yellow px-6 py-5 text-[#231b00]"
        >
          <p className="flex-[1_1_280px] text-[17px] font-bold">
            {accounts.waiting === 1 ? "1 person is" : `${accounts.waiting} people are`} waiting for approval
          </p>
          <Link
            href="/admin/users"
            className={`inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[#231b00] px-5 text-sm font-bold text-app-yellow hover:bg-black ${focusRing}`}
          >
            Review them <ArrowRightIcon aria-hidden className="size-4" />
          </Link>
        </section>
      ) : null}

      <dl className="mt-9 grid grid-cols-4 gap-x-10 gap-y-7 max-[900px]:grid-cols-2 max-[900px]:gap-x-5">
        <Stat
          label="Approved accounts"
          value={limit === 0 ? approved : `${approved} of ${limit}`}
          note={limit === 0 ? "Automatic approval is off" : limitReached ? "Auto-approve limit reached" : `${limit - approved} more before people wait`}
          warn={limitReached}
        />
        <Stat label="Accounts" value={accounts.all} note={`${accounts.all - accounts.unverified} with a confirmed email`} />
        <Stat label="Graded submits" value={submits.n} note="All time" />
        <Stat label="Grading failures" value={failures} note={`In the last ${RECENT} submits`} warn={failures > 0} />
      </dl>

      <h2 id="settings" className="mt-12 mb-3.5 scroll-mt-6 text-xl font-bold">
        Settings
      </h2>
      <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
        <SettingForm
          setting="autoApproveLimit"
          label="Auto-approve limit"
          help="Accounts approved automatically when they confirm their email, not counting admins. After that, people wait for you. 0 turns it off. Users never see this."
          value={limit}
          max={SETTINGS.autoApproveLimit.max}
          note={changed(approveInfo.updatedAt)}
        />
        <SettingForm
          setting="submitLimit"
          label="Graded submits per chapter"
          help="Each submit runs on Daytona and costs money. 0 means unlimited."
          value={submitInfo.value}
          max={SETTINGS.submitAttemptsPerChapter.max}
          note={changed(submitInfo.updatedAt)}
        />
      </div>

      <div className="mt-12 mb-3.5 flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
        <h2 className="text-xl font-bold">Recent submits</h2>
        <span className="text-[13.5px] text-app-muted">Latest {RECENT}, times in UTC</span>
      </div>
      {recent.length === 0 ? (
        <p className="text-[15px] text-app-muted">No submits yet.</p>
      ) : (
        <AdminTable label="Recent submits" head={["Time", "User", "Chapter", "Result", "Took", "Error"]}>
          {recent.map((r) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap">
                <Mono>{utc(r.createdAt)}</Mono>
              </td>
              <th scope="row" className="font-medium wrap-anywhere">
                {r.email}
              </th>
              <td>
                <Mono>{r.chapterSlug}</Mono>
                <span className="block text-[13px] text-app-muted">{r.labSlug}</span>
              </td>
              <td>
                {r.status === "done" && r.total !== null ? (
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <TaskMeter tasks={scoreBars({ passed: r.passed ?? 0, total: r.total })} />
                    {r.passed ?? 0}/{r.total}
                  </span>
                ) : r.status === "error" ? (
                  <span className="text-app-yellow">Our error, attempt given back</span>
                ) : (
                  <span className="text-app-muted">Grading…</span>
                )}
              </td>
              <td className="whitespace-nowrap">{r.durationMs ? `${(r.durationMs / 1000).toFixed(1)} s` : null}</td>
              <td className="max-w-60">
                {r.errorMessage ? (
                  <span className="line-clamp-2 font-mono text-[13px] wrap-anywhere" title={r.errorMessage}>
                    {r.errorMessage}
                  </span>
                ) : null}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      <p className="mt-7 text-[13.5px] text-app-muted">
        {content.source === "pulled" ? (
          <>
            Labs are from the content repo at <Mono>{content.sha.slice(0, 7)}</Mono> on {content.ref}
            {content.pulledAt ? `, pulled ${utc(content.pulledAt)} UTC` : ""}.
          </>
        ) : (
          <>
            Labs are from the local folder <Mono>{content.dir}/</Mono>
            {content.sample ? <span className="text-app-yellow"> (the public sample lab: never in production)</span> : null}.
          </>
        )}
      </p>
    </>
  );
}

const changed = (at: Date | null) => (at ? `Changed ${utc(at).slice(0, 10)}` : "At its default");

function Stat({ label, value, note, warn = false }: { label: string; value: ReactNode; note: string; warn?: boolean }) {
  return (
    <div>
      <dt className="text-sm text-app-muted">{label}</dt>
      <dd className={`mt-1.5 text-[34px] leading-tight font-bold tracking-[-0.03em] max-[480px]:text-[28px] ${warn ? "text-app-yellow" : "text-white"}`}>{value}</dd>
      <dd className="mt-0.5 text-[13.5px] text-app-muted">{note}</dd>
    </div>
  );
}
