import type { ReactNode } from "react";
import { ChapterHeader, type HeaderInfo } from "./chapter-header";

/** The coding page without an editor: while it loads, or when it's locked or waiting for approval. */
export function ChapterFrame({ header, ticket, children }: { header: HeaderInfo; ticket: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-app-ground text-app-text min-[900px]:h-dvh">
      <ChapterHeader info={header} />
      <div className="flex min-h-0 flex-1 max-[900px]:flex-col">
        <aside aria-label="Ticket" className="overflow-y-auto border-app-line p-5 max-[900px]:border-b min-[900px]:w-[348px] min-[900px]:shrink-0 min-[900px]:border-r">
          {ticket}
        </aside>
        <main className="grid min-h-96 min-w-0 flex-1 place-items-center bg-app-code p-6">
          {children ?? <p className="animate-pulse text-sm text-app-muted motion-reduce:animate-none">Opening the editor…</p>}
        </main>
      </div>
    </div>
  );
}
