ALTER TABLE "narrative_artifacts" ALTER COLUMN "payload" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "narrative_artifacts" ALTER COLUMN "source_run_ids" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "narrative_artifacts" ADD COLUMN "status" varchar(50) DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "narrative_artifacts" ADD COLUMN "client_action_id" varchar(100);--> statement-breakpoint
ALTER TABLE "narrative_artifacts" ADD COLUMN "created_by" uuid;--> statement-breakpoint
ALTER TABLE "narrative_artifacts" ADD COLUMN "completed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "narrative_artifacts" ADD COLUMN "failed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "narrative_artifacts" ADD COLUMN "cancelled_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "narrative_artifacts" ADD CONSTRAINT "narrative_artifacts_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;