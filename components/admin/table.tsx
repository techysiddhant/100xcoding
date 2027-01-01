import type { ReactNode } from "react";
import { focusRing } from "@/components/editor/ui";

/** A wide table that scrolls sideways inside its card on small screens (by keyboard too). */
export function AdminTable({ label, head, children }: { label: string; head: ReactNode[]; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className={`relative overflow-x-auto rounded-[14px] bg-app-card ${focusRing}`}>
      <table className="w-full min-w-[860px] text-left text-sm [&_td]:px-3.5 [&_td]:py-3 [&_th]:px-3.5 [&_th]:py-3 [&_tr]:border-b [&_tr]:border-app-line [&_tbody_tr:last-child]:border-b-0">
        <thead className="text-[13px] text-app-muted">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className="font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export const Mono = ({ children }: { children: ReactNode }) => <span className="font-mono text-[13px]">{children}</span>;
