"use client";

import { startTransition, useActionState } from "react";
import { focusRing, quietButton } from "@/components/editor/ui";
import { saveSetting, type EditableSetting, type SettingState } from "./actions";

type Props = {
  setting: EditableSetting;
  label: string;
  help: string;
  value: number;
  max: number;
  /** "Changed …" or "At its default". */
  note: string;
};

/** One admin setting: a whole number, saved on its own. */
export function SettingForm({ setting, label, help, value, max, note }: Props) {
  const [state, action, pending] = useActionState<SettingState, FormData>(saveSetting, { status: "idle", message: "" });
  return (
    <form
      // Not `action`: React would put the old number back after each save.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="flex flex-col rounded-2xl bg-app-card p-6 max-[480px]:p-5"
    >
      <input type="hidden" name="setting" value={setting} />
      <label htmlFor={setting} className="text-base font-bold">
        {label}
      </label>
      <p id={`${setting}-help`} className="mt-1.5 mb-[18px] text-sm leading-[1.55] text-app-muted">
        {help}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-3">
        <input
          id={setting}
          name="value"
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          step={1}
          defaultValue={value}
          required
          aria-describedby={`${setting}-help`}
          className={`h-[46px] w-[110px] rounded-[10px] border border-[#6b6976] bg-app-ground px-3.5 font-mono text-base font-semibold text-white ${focusRing}`}
        />
        <button type="submit" disabled={pending} className={`${quietButton} disabled:opacity-60`}>
          {pending ? "Saving…" : "Save"}
        </button>
        <span className="text-[13px] text-app-muted">{note}</span>
      </div>
      <p role="status" className={`text-sm ${state.status === "error" ? "text-app-coral" : "text-app-green"} ${state.message && !pending ? "mt-3.5" : ""}`}>
        {pending ? null : state.message}
        {!pending && state.status === "saved" ? " It applies straight away." : null}
      </p>
    </form>
  );
}
