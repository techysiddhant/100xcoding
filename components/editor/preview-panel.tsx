"use client";

import { useState } from "react";
import { SandpackPreview, useSandpackNavigation } from "@codesandbox/sandpack-react";
import { ExternalLinkIcon, MonitorIcon, RotateCwIcon, SmartphoneIcon } from "lucide-react";
import { toggle, toolButton } from "./ui";

/** The learner's app, running. A Node.js lab shows its service here instead of a page. */
export function PreviewPanel({
  service,
  name,
  openHref,
  clientId,
  onClient,
  off,
}: {
  service: boolean;
  name: string;
  openHref: string;
  clientId: string;
  onClient: (id: string) => void;
  /** Take the app away for a moment, to replace it when it's stuck. */
  off: boolean;
}) {
  const [phone, setPhone] = useState(false);
  const { refresh } = useSandpackNavigation(clientId);
  const label = service ? "Service" : "Preview";

  return (
    <>
      <div className="flex items-center gap-1 border-b border-app-line px-2.5 py-2">
        <button type="button" onClick={refresh} disabled={!clientId} aria-label={service ? undefined : "Reload preview"} title={service ? undefined : "Reload preview"} className={toolButton}>
          <RotateCwIcon className="size-4" />
          {service ? "Restart" : null}
        </button>
        <p className="h-8 min-w-0 flex-1 truncate rounded-[7px] bg-app-raised px-3 py-[7px] font-mono text-xs text-app-soft max-[900px]:h-11 max-[900px]:py-3.5">
          {label} · {name}
        </p>
        {service ? null : (
          <div role="group" aria-label="Preview width" className="flex">
            <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)} aria-label="Full width" title="Full width" className={toggle(!phone)}>
              <MonitorIcon className="size-4" />
            </button>
            <button type="button" aria-pressed={phone} onClick={() => setPhone(true)} aria-label="Phone width" title="Phone width (360 px)" className={toggle(phone)}>
              <SmartphoneIcon className="size-4" />
            </button>
          </div>
        )}
        <a href={openHref} target="_blank" rel="noopener" aria-label={`Open ${label.toLowerCase()} in a new tab`} title="Open in a new tab" className={toolButton}>
          <ExternalLinkIcon className="size-4" />
        </a>
      </div>
      <div className={`flex min-h-0 flex-1 justify-center overflow-auto ${phone ? "bg-app-line" : ""}`}>
        <div className="h-full min-w-0 shrink-0" style={{ width: phone ? 360 : "100%" }}>
          {off ? (
            <p className="p-6 text-center text-sm text-app-muted">Opening a fresh sandbox. This takes about 15 seconds.</p>
          ) : (
            <SandpackPreview
              ref={(handle) => {
                if (handle && handle.clientId !== clientId) onClient(handle.clientId);
              }}
              showOpenInCodeSandbox={false}
              showRefreshButton={false}
              showRestartButton={false}
              style={{ height: "100%" }}
            />
          )}
        </div>
      </div>
    </>
  );
}
