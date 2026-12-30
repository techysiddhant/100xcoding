"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import { SandpackLayout, SandpackPreview, SandpackProvider, useSandpack } from "@codesandbox/sandpack-react";
import type { ChapterSummary } from "@/lib/content";
import type { LabRuntime } from "@/lib/content/schema";
import type { Attempt } from "@/lib/submissions";
import { draftKey, openingCode, parseDraft } from "@/lib/workspace/drafts";
import { SANDBOX_ANCHOR, SANDBOX_SETUP, SANDBOX_THEME, sandboxFiles } from "./sandbox";

type Props = { userId: string; meta: ChapterSummary; runtime: LabRuntime; files: Record<string, string>; attempts: Attempt[] };

const subscribeNothing = () => () => {};

/** The learner's app on a page of its own. It follows the code as they edit it in the other tab. */
export function StandalonePreview(props: Props) {
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
  return mounted ? <Preview {...props} /> : null;
}

function Preview({ userId, meta, runtime, files, attempts }: Props) {
  const [sandbox] = useState(() => sandboxFiles(openingCode(userId, meta, files, attempts), {}, runtime));
  return (
    <SandpackProvider template="react" theme={SANDBOX_THEME} files={sandbox} customSetup={SANDBOX_SETUP} style={{ height: "100dvh" }}>
      <FollowDraft storageKey={draftKey(userId, meta.labSlug, meta.slug)} editable={meta.editableFiles} />
      <SandpackLayout className={SANDBOX_ANCHOR}>
        <SandpackPreview showOpenInCodeSandbox={false} showRefreshButton={false} showRestartButton={false} style={{ height: "100%" }} />
      </SandpackLayout>
    </SandpackProvider>
  );
}

function FollowDraft({ storageKey, editable }: { storageKey: string; editable: string[] }) {
  const { sandpack } = useSandpack();
  const follow = useEffectEvent((e: StorageEvent) => {
    if (e.key !== storageKey) return;
    for (const [path, code] of Object.entries(parseDraft(e.newValue, editable))) sandpack.updateFile(path, code);
  });
  useEffect(() => {
    const listener = (e: StorageEvent) => follow(e);
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  return null;
}
