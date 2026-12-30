import type { ReactNode } from "react";
import { CheckIcon, CircleIcon, ClockIcon, XIcon } from "lucide-react";
import type { Reporter } from "@/lib/workspace/ticket";
import type { TaskCheck } from "@/lib/workspace/checks";

type Task = { id: string; title: string };

/** The ticket as the learner reads it: who reported it, what's wrong, and when it's done. */
export function TicketBody({
  reporter,
  report,
  steps,
  tasks,
  checks,
}: {
  reporter: Reporter | null;
  /** The report and the steps, already rendered from MDX. */
  report: ReactNode;
  steps: ReactNode;
  tasks: Task[];
  /** Each task's state from the practice checks; left out while the editor isn't open. */
  checks?: Map<string, TaskCheck>;
}) {
  return (
    <>
      {reporter ? (
        <div className="flex items-center gap-3">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-app-yellow text-[13px] font-extrabold text-[#231b00]">
            {reporter.initials}
          </span>
          <div>
            <p className="text-sm font-bold text-app-text">
              {reporter.name}
              {reporter.role ? `, ${reporter.role}` : ""}
            </p>
            <p className="text-xs text-app-muted">
              {reporter.time}
              {reporter.urgent ? <span className="font-semibold text-app-coral">{reporter.time ? " · " : ""}urgent</span> : null}
            </p>
          </div>
        </div>
      ) : null}
      {report}
      <h2 className="mt-6 mb-2.5 text-sm font-bold text-app-text">Done when</h2>
      <ol className="grid gap-2.5 text-sm leading-[1.45] text-app-text">
        {tasks.map((t) => {
          const state = checks?.get(t.id)?.state;
          return (
            <li key={t.id} className="flex gap-2.5">
              <TaskMark state={state} />
              <span>
                {t.title}
                {state === "submit" ? <span className="block text-xs text-app-muted">Checked when you submit</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
      {steps ? <div className="mt-6 border-t border-app-line pt-4">{steps}</div> : null}
    </>
  );
}

export function TaskMark({ state }: { state: TaskCheck["state"] | undefined }) {
  const look = "mt-0.5 size-4 shrink-0";
  if (state === "pass") return <CheckIcon className={`${look} text-app-green`} role="img" aria-label="Passing:" strokeWidth={2.5} />;
  if (state === "fail") return <XIcon className={`${look} text-app-coral`} role="img" aria-label="Failing:" strokeWidth={2.5} />;
  if (state === "submit") return <ClockIcon className={`${look} text-app-muted`} aria-hidden />;
  if (state === "pending") return <CircleIcon className={`${look} text-app-faint`} role="img" aria-label="Not checked yet:" />;
  return <CircleIcon className={`${look} text-app-faint`} aria-hidden />;
}
