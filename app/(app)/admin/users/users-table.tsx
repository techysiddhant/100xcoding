"use client";

import { useState, useTransition } from "react";
import { CheckIcon, Loader2Icon, MailIcon } from "lucide-react";
import { AdminTable, Mono } from "@/components/admin/table";
import { ConfirmDialog } from "@/components/editor/confirm-dialog";
import { focusRing, mainButton, quietButton } from "@/components/editor/ui";
import { MAX_APPROVE_AT_ONCE as MAX_AT_ONCE } from "@/lib/access";
import type { AccountTab } from "@/lib/accounts";
import { utc } from "@/lib/utc";
import { approveUsers, resendEmail, type ActionResult } from "./actions";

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
  /** Chapters submitted at least once, and those with every task passing. */
  submitted: number;
  solved: number;
};

type Props = {
  tab: AccountTab;
  label: string;
  rows: UserRow[];
  /** Approved non-admin accounts now, and the private auto-approve limit (0 = off). */
  approvedCount: number;
  limit: number;
  empty: string;
};

const canApprove = (r: UserRow) => r.access === "pending" && r.verified && !r.isAdmin;
const spinner = <Loader2Icon aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />;
const rowButton = `${quietButton} disabled:pointer-events-none disabled:opacity-50`;

export function UsersTable({ tab, label, rows, approvedCount, limit, empty }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [asking, setAsking] = useState<{ ids: string[]; key: string } | null>(null);
  const [, startTransition] = useTransition();

  const approvable = rows.filter(canApprove);
  const picked = approvable.filter((r) => selected.has(r.id));
  // "Select" picks the longest-waiting accounts, up to the per-click cap.
  const firstBatch = approvable.slice(0, MAX_AT_ONCE);
  const allPicked = firstBatch.length > 0 && picked.length >= firstBatch.length;
  const tooMany = picked.length > MAX_AT_ONCE;
  const pastLimit = (n: number) => limit > 0 && approvedCount + n > limit;
  // Waiting accounts have no approval, and rarely chapters; unverified ones have neither.
  const history = tab === "approved" || tab === "all";

  function approve(ids: string[], key: string) {
    // Past the limit is fine (admins decide), but say so before it happens.
    if (pastLimit(ids.length)) setAsking({ ids, key });
    else run(ids, key);
  }

  function run(ids: string[], key: string) {
    setAsking(null);
    setBusy(key);
    setResult(null);
    startTransition(async () => {
      try {
        const res = await approveUsers(ids);
        setResult(res);
        if (res.ok) setSelected(new Set());
      } catch {
        setResult({ ok: false, message: "Couldn’t reach the server. Reload to see who was approved." });
      }
      setBusy(null);
    });
  }

  function resend(id: string) {
    setBusy(`resend:${id}`);
    setResult(null);
    startTransition(async () => {
      try {
        setResult(await resendEmail(id));
      } catch {
        setResult({ ok: false, message: "Couldn’t reach the server. Please try again." });
      }
      setBusy(null);
    });
  }

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  const head = ["Name", "Email", "Signed up (UTC)", "Status", ...(history ? ["Approved (UTC)", "Chapters"] : [])];
  const selects = approvable.length > 0;

  return (
    <div className="mt-5">
      {selects ? (
        <div className="mb-3.5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <button
            type="button"
            disabled={picked.length === 0 || tooMany || busy !== null}
            onClick={() => approve(picked.map((r) => r.id), "bulk")}
            className={`${mainButton} disabled:pointer-events-none disabled:opacity-45`}
          >
            {busy === "bulk" ? spinner : <CheckIcon aria-hidden className="size-4" />}
            {picked.length ? `Approve ${picked.length}` : "Approve selected"}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => setSelected(allPicked ? new Set() : new Set(firstBatch.map((r) => r.id)))}
            className={rowButton}
          >
            {allPicked ? "Clear selection" : approvable.length > MAX_AT_ONCE ? `Select the first ${MAX_AT_ONCE}` : `Select all ${approvable.length}`}
          </button>
          {picked.length > 0 ? (
            <span role="status" className={`text-sm ${tooMany || pastLimit(picked.length) ? "text-app-yellow" : "text-app-soft"}`}>
              {tooMany
                ? `Pick at most ${MAX_AT_ONCE} at a time.`
                : `Approved accounts will be ${approvedCount + picked.length}${limit > 0 ? `. The limit is ${limit}` : ""}.`}
            </span>
          ) : null}
        </div>
      ) : null}

      {result ? (
        <p role="status" className={`mb-3.5 text-sm font-semibold wrap-anywhere ${result.ok ? "text-app-green" : "text-app-yellow"}`}>
          {result.message}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <p className="text-[15px] text-app-muted">{empty}</p>
      ) : (
        <AdminTable label={`${label} accounts`} head={[...(selects ? [<span key="s" className="sr-only">Select</span>] : []), ...head, <span key="a" className="sr-only">Actions</span>]}>
          {rows.map((r) => (
            <tr key={r.id}>
              {selects ? (
                <td className="w-12">
                  {canApprove(r) ? (
                    <label className="-m-3 grid size-11 cursor-pointer place-items-center">
                      <input
                        type="checkbox"
                        aria-label={`Select ${r.name}, ${r.email}`}
                        checked={selected.has(r.id)}
                        onChange={() => toggle(r.id)}
                        className={`size-5 accent-app-violet scheme-dark ${focusRing}`}
                      />
                    </label>
                  ) : null}
                </td>
              ) : null}
              <th scope="row" className="font-bold wrap-anywhere">
                {r.name}
                {r.isAdmin ? <span className="ml-2 text-[13px] font-semibold text-app-violet-soft">Admin</span> : null}
              </th>
              <td className="wrap-anywhere">{r.email}</td>
              <td className="whitespace-nowrap">
                <Mono>{utc(r.signedUpAt)}</Mono>
              </td>
              <td className="font-bold whitespace-nowrap">
                <Status row={r} />
              </td>
              {history ? (
                <>
                  <td>
                    {r.approvedAt ? (
                      <>
                        <Mono>{utc(r.approvedAt)}</Mono>
                        <span className="block text-[13px] text-app-muted">
                          {r.approvedBy === "auto" ? "Automatically" : `By ${r.approvedBy ?? "an admin"}`}
                          {r.emailed === "sent" ? ", emailed" : null}
                          {r.emailed === "failed" ? <span className="text-app-yellow">, email not sent</span> : null}
                        </span>
                      </>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap">
                    {r.submitted ? (
                      <>
                        {r.submitted} submitted
                        <span className="block text-[13px] text-app-muted">{r.solved} solved</span>
                      </>
                    ) : null}
                  </td>
                </>
              ) : null}
              <td className="text-right whitespace-nowrap">
                {canApprove(r) ? (
                  <button type="button" disabled={busy !== null} onClick={() => approve([r.id], r.id)} className={rowButton}>
                    {busy === r.id ? spinner : null} Approve<span className="sr-only"> {r.name}</span>
                  </button>
                ) : r.emailed === "failed" ? (
                  <button type="button" disabled={busy !== null} onClick={() => resend(r.id)} className={rowButton}>
                    {busy === `resend:${r.id}` ? spinner : <MailIcon aria-hidden className="size-4" />} Resend email
                    <span className="sr-only"> to {r.name}</span>
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
      {selects ? (
        <p className="mt-[18px] text-sm text-app-muted">
          Everyone you approve gets the &ldquo;You&rsquo;re in&rdquo; email{picked.length > 10 ? ", sent one by one, so this takes a minute" : ""}.
        </p>
      ) : null}

      <ConfirmDialog
        open={asking !== null}
        title="Go past the limit?"
        description={`This makes ${approvedCount + (asking?.ids.length ?? 0)} approved accounts. The auto-approve limit is ${limit}.`}
        cancel="Cancel"
        action={asking && asking.ids.length > 1 ? `Approve ${asking.ids.length}` : "Approve"}
        onOpenChange={(open) => (open ? null : setAsking(null))}
        onConfirm={() => asking && run(asking.ids, asking.key)}
      />
    </div>
  );
}

function Status({ row }: { row: UserRow }) {
  if (!row.verified) return <span className="text-app-muted">Unverified</span>;
  if (row.isAdmin || row.access === "approved") return <span className="text-app-green">Approved</span>;
  return <span className="text-app-yellow">Waiting</span>;
}
