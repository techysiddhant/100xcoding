import { sql } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

/* ---------- Better Auth tables (core + admin plugin fields) ---------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  // admin plugin
  role: text("role"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
  // Beta access (see lib/approval.ts): `pending` until approved automatically at email
  // verification (under the private auto-approve limit) or by an admin on /admin/users.
  access: text("access", { enum: ["pending", "approved"] }).notNull().default("pending"),
  approvedAt: timestamp("approved_at"),
  /** The approving admin's user id, or "auto" when approved under the limit. */
  approvedBy: text("approved_by"),
  /** When the "You're in" email went out after an admin approved them. Null = not sent (or it failed). */
  approvalEmailedAt: timestamp("approval_emailed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  // admin plugin
  impersonatedBy: text("impersonated_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/* ---------- App tables ---------- */

/** One task's result in a graded Submit. */
export type TaskResult = { id: string; title: string; passed: boolean; message: string | null };

/**
 * Graded attempts: one row per Submit, for (user, lab, chapter). How many a learner may make
 * comes from `app_settings` (submit_attempts_per_chapter); rows in `error` (our failure)
 * don't count. The partial unique index allows one `running` row per chapter at a time.
 */
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    labSlug: text("lab_slug").notNull(),
    chapterSlug: text("chapter_slug").notNull(),
    /** running → done (scored) or error (our side failed; the attempt isn't used). */
    status: text("status", { enum: ["running", "done", "error"] }).notNull(),
    passed: integer("passed"),
    total: integer("total"),
    taskResults: jsonb("task_results").$type<TaskResult[]>(),
    /** The submitted editable files, path → code. Kept for review and re-runs. */
    files: jsonb("files").$type<Record<string, string>>().notNull(),
    errorMessage: text("error_message"),
    durationMs: integer("duration_ms"),
    createdAt: timestamp("created_at")
      .notNull()
      .defaultNow()
      .$defaultFn(() => new Date()),
    finishedAt: timestamp("finished_at"),
  },
  (t) => [
    index("submissions_user_lab").on(t.userId, t.labSlug),
    uniqueIndex("submissions_one_running")
      .on(t.userId, t.labSlug, t.chapterSlug)
      .where(sql`${t.status} = 'running'`),
  ],
);

/**
 * Settings an admin can change on /admin without a deploy. One row per key; read on every
 * request that needs it. Known keys and their defaults live in lib/settings.ts.
 */
export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$defaultFn(() => new Date()),
  /** The admin who last changed it (user id), or null if set by a migration. */
  updatedBy: text("updated_by"),
});
