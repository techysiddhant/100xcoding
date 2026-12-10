"use client";

import { useActionState } from "react";
import { saveSetting, type EditableSetting, type SettingState } from "./actions";

type Props = {
  setting: EditableSetting;
  label: string;
  help: string;
  value: number;
  max: number;
  /** "Last changed …" or "At its default". */
  note: string;
};

/** One admin setting: a whole number, saved on its own. */
export function SettingForm({ setting, label, help, value, max, note }: Props) {
  const [state, action, pending] = useActionState<SettingState, FormData>(saveSetting, { status: "idle", message: "" });
  return (
    <form action={action} className="flex flex-wrap items-end gap-3 rounded-xl border border-white/10 p-4">
      <input type="hidden" name="setting" value={setting} />
      <label className="grid min-w-60 flex-1 gap-1 text-sm">
        <span className="text-white">{label}</span>
        <span className="text-xs text-muted-foreground">{help}</span>
        <input
          name="value"
          type="number"
          min={0}
          max={max}
          step={1}
          defaultValue={value}
          required
          className="mt-1 w-32 rounded-lg border border-white/15 bg-black/30 px-3 py-1.5 text-sm text-white"
        />
      </label>
      <div className="flex flex-col items-end gap-1">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <span className="text-[11px] text-muted-foreground">{note}</span>
      </div>
      {state.message ? (
        <p role="status" className={`basis-full text-xs ${state.status === "error" ? "text-red-300" : "text-emerald-300"}`}>
          {state.message}
          {state.status === "saved" ? " It applies straight away." : null}
        </p>
      ) : null}
    </form>
  );
}
