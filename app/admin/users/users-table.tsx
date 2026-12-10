"use client";

import { useState, useTransition } from "react";
import { CheckIcon, Loader2Icon, MailIcon } from "lucide-react";
import { approveUsers, resendEmail, type ActionResult } from "./actions";
import { MAX_APPROVE_AT_ONCE as MAX_AT_ONCE } from "@/lib/access";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  verified: boolean;
  access: "pending" | "approved";
  /** ISO times (UTC). */
  signedUpAt: string;
  approvedAt: string | null;
  /** "auto", an admin's email, or null while pending. */
  approvedBy: string | null;
  /** Only for accounts an admin approved: did the "You're in" email go out? */
  emailed: "sent" | "failed" | null;
  chapters: number;
};

type Props = {
  rows: UserRow[];
  /** Approved non-admin accounts now, and the private auto-approve limit (0 = off). */
  approvedCount: number;
  limit: number;
  empty: string;
};

const canApprove = (r: UserRow) => r.access === "pending" && r.verified && !r.isAdmin;

export function UsersTable({ rows, approvedCount, limit, empty }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const approvable = rows.filter(canApprove);
  const picked = approvable.filter((r) => selected.has(r.id));
  // "Select all" picks the longest-waiting accounts, up to the per-click cap.
  const firstBatch = approvable.slice(0, MAX_AT_ONCE);
  const allPicked = firstBatch.length > 0 && picked.length >= firstBatch.length;
  const tooMany = picked.length > MAX_AT_ONCE;

  function approve(ids: string[], key: string) {
    const after = approvedCount + ids.length;
    // Past the limit is fine (admins decide), but say so before it happens.
    if (limit > 0 && after > limit) {
      const ok = window.confirm(
        `This puts approved accounts at ${after}, above the auto-approve limit of ${limit}. Approve anyway?`,
      );
      if (!ok) return;
    }
    setBusy(key);
    setResult(null);
    startTransition(async () => {
      const res = await approveUsers(ids);
      setResult(res);
      setBusy(null);
      if (res.ok) setSelected(new Set());
    });
  }

  function resend(id: string) {
    setBusy(`resend:${id}`);
    setResult(null);
    startTransition(async () => {
      setResult(await resendEmail(id));
      setBusy(null);
    });
  }

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="mt-4">
      {approvable.length > 0 ? (
        <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
          <button
            type="button"
            disabled={picked.length === 0 || tooMany || busy !== null}
            onClick={() => approve(picked.map((r) => r.id), "bulk")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand/90 disabled:opacity-50"
          >
            {busy === "bulk" ? <Loader2Icon className="size-4 animate-spin" /> : <CheckIcon className="size-4" />}
            Approve selected{picked.length ? ` (${picked.length})` : ""}
          </button>
          <span className={`text-xs ${tooMany ? "text-amber-300" : "text-muted-foreground"}`}>
            {tooMany
              ? `Pick at most ${MAX_AT_ONCE} at a time.`
              : <>Each approved person gets the &ldquo;You&rsquo;re in&rdquo; email{picked.length > 10 ? " (sent one by one, so this takes a minute)" : ""}.</>}
          </span>
        </div>
      ) : null}

      {result ? (
        <p role="status" className={`mb-3 text-sm ${result.ok ? "text-emerald-300" : "text-amber-300"}`}>
          {result.message}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-left text-xs text-muted-foreground">
              <tr>
                <th className="w-10 px-4 py-2">
                  {approvable.length > 0 ? (
                    <input
                      type="checkbox"
                      aria-label={`Select up to ${MAX_AT_ONCE} accounts that can be approved`}
                      checked={allPicked}
                      onChange={() => setSelected(allPicked ? new Set() : new Set(firstBatch.map((r) => r.id)))}
                    />
                  ) : null}
                </th>
                {["Name", "Email", "Signed up", "Status", "Approved", "Chapters", ""].map((h, i) => (
                  <th key={i} className="px-4 py-2 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2 align-top">
                    {canApprove(r) ? (
                      <input
                        type="checkbox"
                        aria-label={`Select ${r.email}`}
                        checked={selected.has(r.id)}
                        onChange={() => toggle(r.id)}
                      />
                    ) : null}
                  </td>
                  <td className="px-4 py-2 align-top">
                    {r.name}
                    {r.isAdmin ? <span className="ml-2 text-xs text-brand-soft">admin</span> : null}
                  </td>
                  <td className="px-4 py-2 align-top">{r.email}</td>
                  <td className="px-4 py-2 align-top whitespace-nowrap">{when(r.signedUpAt)}</td>
                  <td className="px-4 py-2 align-top whitespace-nowrap">
                    <Status row={r} />
                  </td>
                  <td className="px-4 py-2 align-top text-xs whitespace-nowrap text-muted-foreground">
                    {r.approvedAt ? (
                      <>
                        {when(r.approvedAt)}
                        <br />
                        {r.approvedBy === "auto" ? "automatically" : `by ${r.approvedBy ?? "an admin"}`}
                        {r.emailed === "sent" ? " · emailed" : null}
                        {r.emailed === "failed" ? <span className="text-amber-300"> · email not sent</span> : null}
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-2 align-top">{r.chapters || "—"}</td>
                  <td className="px-4 py-2 text-right align-top whitespace-nowrap">
                    {canApprove(r) ? (
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => approve([r.id], r.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/15 hover:bg-white/5 disabled:opacity-50"
                      >
                        {busy === r.id ? <Loader2Icon className="size-3.5 animate-spin" /> : <CheckIcon className="size-3.5" />}
                        Approve
                      </button>
                    ) : r.emailed === "failed" ? (
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => resend(r.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-amber-200 ring-1 ring-amber-300/30 hover:bg-amber-300/10 disabled:opacity-50"
                      >
                        {busy === `resend:${r.id}` ? (
                          <Loader2Icon className="size-3.5 animate-spin" />
                        ) : (
                          <MailIcon className="size-3.5" />
                        )}
                        Resend email
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Status({ row }: { row: UserRow }) {
  if (!row.verified) return <span className="text-muted-foreground">Unverified</span>;
  if (row.isAdmin || row.access === "approved") return <span className="text-emerald-400">Approved</span>;
  return <span className="text-amber-300">Waiting</span>;
}

/** UTC, like every timestamp we store. */
function when(iso: string) {
  return `${iso.slice(0, 16).replace("T", " ")} UTC`;
}
