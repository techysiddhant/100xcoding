"use server";

import { refresh } from "next/cache";
import { getAdmin } from "@/lib/admin";
import { SETTINGS, setNumberSetting } from "@/lib/settings";

export type SettingState = { status: "idle" | "saved" | "error"; message: string };

/** The settings this form may change, by form name. */
const EDITABLE = {
  submitLimit: {
    setting: SETTINGS.submitAttemptsPerChapter,
    saved: (v: number) => (v === 0 ? "Saved: unlimited submits per chapter." : `Saved: ${v} submit${v === 1 ? "" : "s"} per chapter.`),
  },
  autoApproveLimit: {
    setting: SETTINGS.autoApproveLimit,
    saved: (v: number) =>
      v === 0 ? "Saved: nobody is approved automatically now." : `Saved: up to ${v} accounts are approved automatically.`,
  },
} as const;

export type EditableSetting = keyof typeof EDITABLE;

/** Admins only: change a whole-number setting. Applies to the next request. */
export async function saveSetting(_prev: SettingState, formData: FormData): Promise<SettingState> {
  const admin = await getAdmin();
  if (!admin) return { status: "error", message: "Admins only." };

  const name = String(formData.get("setting") ?? "");
  if (!(name in EDITABLE)) return { status: "error", message: "Unknown setting." };
  const { setting, saved } = EDITABLE[name as EditableSetting];

  const raw = String(formData.get("value") ?? "").trim();
  const value = Number(raw);
  if (raw === "" || !Number.isInteger(value) || value < setting.min || value > setting.max) {
    return { status: "error", message: `Enter a whole number from ${setting.min} to ${setting.max}.` };
  }
  await setNumberSetting(setting, value, admin.id);
  refresh(); // re-render /admin so the settings section shows the new value and when it changed
  return { status: "saved", message: saved(value) };
}
