ALTER TABLE "user" ADD COLUMN "access" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "approved_at" timestamp;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "approved_by" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "approval_emailed_at" timestamp;--> statement-breakpoint
-- Everyone who already has a verified account (the team, testers) keeps access. Unverified
-- accounts stay pending and go through the usual check when they verify.
UPDATE "user" SET "access" = 'approved', "approved_at" = now(), "approved_by" = 'auto' WHERE "email_verified" = true;--> statement-breakpoint
-- Private: how many accounts are approved automatically at email verification. Admins change it on /admin.
INSERT INTO "app_settings" ("key", "value") VALUES ('auto_approve_limit', '50'::jsonb) ON CONFLICT ("key") DO NOTHING;
