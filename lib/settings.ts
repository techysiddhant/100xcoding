import "server-only";
import { io } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { isMissingTable } from "./db/errors";
import { appSettings } from "./db/schema";

/**
 * Settings an admin changes on /admin without a deploy, stored in `app_settings`.
 * Read on each request that needs them (one small indexed query), so a change applies at once.
 * Admin-only: never show these values on a public page or in an email.
 */
export const SETTINGS = {
  /** Graded submits each learner gets per chapter. 0 = unlimited. */
  submitAttemptsPerChapter: { key: "submit_attempts_per_chapter", default: 1, min: 0, max: 100 },
  /**
   * How many (non-admin) accounts are approved automatically when they verify their email.
   * Past it, new accounts wait for an admin. 0 = approve nobody automatically. Private:
   * users never see it.
   */
  autoApproveLimit: { key: "auto_approve_limit", default: 50, min: 0, max: 100_000 },
} as const;

export type NumberSetting = (typeof SETTINGS)[keyof typeof SETTINGS];

export const UNLIMITED = 0;

const valid = (s: NumberSetting, n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= s.min && n <= s.max;

/** A whole-number setting. Falls back to its default if unset, invalid, or before its migration. */
export async function getNumberSetting(s: NumberSetting): Promise<number> {
  await io(); // a database read at request time (see lib/submissions.ts)
  try {
    const [row] = await db.select({ value: appSettings.value }).from(appSettings).where(eq(appSettings.key, s.key)).limit(1);
    const n = row?.value;
    return valid(s, n) ? n : s.default;
  } catch (e) {
    // Until the migration that adds app_settings is applied the table doesn't exist.
    if (isMissingTable(e)) return s.default;
    throw e;
  }
}

export async function setNumberSetting(s: NumberSetting, value: number, adminId: string): Promise<void> {
  if (!valid(s, value)) throw new Error(`Must be a whole number from ${s.min} to ${s.max}`);
  await db
    .insert(appSettings)
    .values({ key: s.key, value, updatedBy: adminId, updatedAt: new Date() })
    .onConflictDoUpdate({ target: appSettings.key, set: { value, updatedBy: adminId, updatedAt: new Date() } });
}

/** The value, and who changed it last and when, for the admin page. */
export async function getNumberSettingInfo(
  s: NumberSetting,
): Promise<{ value: number; updatedAt: Date | null; updatedBy: string | null }> {
  const value = await getNumberSetting(s);
  try {
    const [row] = await db
      .select({ updatedAt: appSettings.updatedAt, updatedBy: appSettings.updatedBy })
      .from(appSettings)
      .where(eq(appSettings.key, s.key))
      .limit(1);
    return { value, updatedAt: row?.updatedAt ?? null, updatedBy: row?.updatedBy ?? null };
  } catch (e) {
    if (isMissingTable(e)) return { value, updatedAt: null, updatedBy: null };
    throw e;
  }
}

/* ---------- Named helpers ---------- */

/** Graded submits per chapter (0 = unlimited). */
export const getSubmitLimit = () => getNumberSetting(SETTINGS.submitAttemptsPerChapter);
export const setSubmitLimit = (value: number, adminId: string) => setNumberSetting(SETTINGS.submitAttemptsPerChapter, value, adminId);
export const getSubmitLimitInfo = () => getNumberSettingInfo(SETTINGS.submitAttemptsPerChapter);

/** Accounts approved automatically at email verification (0 = none). Admin-only. */
export const getAutoApproveLimit = () => getNumberSetting(SETTINGS.autoApproveLimit);
export const setAutoApproveLimit = (value: number, adminId: string) => setNumberSetting(SETTINGS.autoApproveLimit, value, adminId);
export const getAutoApproveLimitInfo = () => getNumberSettingInfo(SETTINGS.autoApproveLimit);
