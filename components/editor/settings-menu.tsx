"use client";

import { Popover } from "@base-ui/react/popover";
import { Switch } from "@base-ui/react/switch";
import { SettingsIcon } from "lucide-react";
import { clampFontSize, MAX_FONT_SIZE, MIN_FONT_SIZE, type EditorSettings } from "@/lib/workspace/settings";
import { focusRing, popup } from "./ui";

const SWITCHES = [
  { key: "wrap", label: "Wrap long lines", help: "No sideways scrolling" },
  { key: "vim", label: "Vim keys", help: "For people who already use Vim" },
  { key: "formatOnRun", label: "Format when I press Run", help: "Tidies your code with Prettier" },
  { key: "checkAsYouType", label: "Check as I type", help: "Off: checks only when you press Run" },
] as const;

export function SettingsMenu({ settings, onChange, mod }: { settings: EditorSettings; onChange: (s: EditorSettings) => void; mod: string }) {
  const size = (by: number) => onChange({ ...settings, fontSize: clampFontSize(settings.fontSize + by) });
  const sizeButton = `grid size-11 place-items-center rounded-lg border border-app-line-strong text-lg hover:bg-app-raised disabled:text-app-faint ${focusRing}`;
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label="Editor settings"
        className={`grid size-11 place-items-center rounded-[10px] border border-app-line text-app-soft hover:text-white data-popup-open:bg-app-raised ${focusRing}`}
      >
        <SettingsIcon className="size-[18px]" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={8} collisionPadding={14} className="z-50">
          <Popover.Popup className={`${popup} w-80 max-w-[calc(100vw-28px)] p-[18px]`}>
            <Popover.Title className="mb-2 text-[15px] font-bold">Editor settings</Popover.Title>
            <div className="flex items-center gap-2 py-1.5" role="group" aria-label="Font size">
              <span className="flex-1 text-[13px] font-semibold">Font size</span>
              <button type="button" aria-label="Smaller" onClick={() => size(-1)} disabled={settings.fontSize <= MIN_FONT_SIZE} className={sizeButton}>
                −
              </button>
              <output className="w-7 text-center font-mono text-[13px]">{settings.fontSize}</output>
              <button type="button" aria-label="Larger" onClick={() => size(1)} disabled={settings.fontSize >= MAX_FONT_SIZE} className={sizeButton}>
                +
              </button>
            </div>
            {SWITCHES.map(({ key, label, help }) => (
              <label key={key} className="flex min-h-12 cursor-pointer items-center gap-3 py-1.5">
                <span className="flex-1">
                  <span className="block text-[13px] font-semibold">{label}</span>
                  <span className="block text-xs text-app-muted">{help}</span>
                </span>
                <Switch.Root
                  checked={settings[key]}
                  onCheckedChange={(on) => onChange({ ...settings, [key]: on })}
                  className={`flex h-6 w-10 shrink-0 items-center rounded-full bg-[#4a4a57] p-[3px] data-checked:bg-[#7f5ce0] ${focusRing}`}
                >
                  <Switch.Thumb className="size-[18px] rounded-full bg-white transition-transform data-checked:translate-x-4 motion-reduce:transition-none" />
                </Switch.Root>
              </label>
            ))}
            <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1.5 border-t border-app-line pt-3 text-xs text-app-muted">
              {[
                ["Run", `${mod}↵`],
                ["Find and replace", `${mod}F`],
                ["Format this file", "Shift Alt F"],
                ["Leave the editor", "Esc, then Tab"],
              ].map(([what, keys]) => (
                <div key={what} className="contents">
                  <dt>{what}</dt>
                  <dd className="font-mono text-app-soft">{keys}</dd>
                </div>
              ))}
            </dl>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
