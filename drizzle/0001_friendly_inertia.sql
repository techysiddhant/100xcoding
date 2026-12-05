ALTER TABLE "waitlist" ADD COLUMN "confirmed_at" timestamp;--> statement-breakpoint
ALTER TABLE "waitlist" ADD COLUMN "confirm_token_hash" text;--> statement-breakpoint
ALTER TABLE "waitlist" ADD COLUMN "confirm_sent_at" timestamp;--> statement-breakpoint
ALTER TABLE "waitlist" ADD COLUMN "confirm_expires_at" timestamp;--> statement-breakpoint
ALTER TABLE "waitlist" ADD CONSTRAINT "waitlist_confirm_token_hash_unique" UNIQUE("confirm_token_hash");