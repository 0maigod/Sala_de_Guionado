ALTER TABLE "change_proposals" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "change_proposals" ADD COLUMN "dry_run_result_json" jsonb;