CREATE TABLE "app_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by" text
);
--> statement-breakpoint
ALTER TABLE "submissions" RENAME COLUMN "track_slug" TO "lab_slug";--> statement-breakpoint
ALTER TABLE "submissions" RENAME COLUMN "case_slug" TO "chapter_slug";--> statement-breakpoint
ALTER TABLE "submissions" DROP CONSTRAINT "submissions_user_case";--> statement-breakpoint
CREATE INDEX "submissions_user_lab" ON "submissions" USING btree ("user_id","lab_slug");--> statement-breakpoint
CREATE UNIQUE INDEX "submissions_one_running" ON "submissions" USING btree ("user_id","lab_slug","chapter_slug") WHERE "submissions"."status" = 'running';--> statement-breakpoint
-- The React track became the lab "react-real-bugs"; chapter slugs didn't change.
UPDATE "submissions" SET "lab_slug" = 'react-real-bugs' WHERE "lab_slug" = 'react';--> statement-breakpoint
-- One graded submit per chapter until an admin raises it on /admin (0 = unlimited).
INSERT INTO "app_settings" ("key", "value") VALUES ('submit_attempts_per_chapter', '1'::jsonb) ON CONFLICT ("key") DO NOTHING;
