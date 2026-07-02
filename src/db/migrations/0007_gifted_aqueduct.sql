CREATE TYPE "public"."perspective_session_status" AS ENUM('pending', 'running', 'partially_completed', 'completed', 'failed', 'cancelled');--> statement-breakpoint
CREATE TABLE "mechanical_perspective_bundles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"perspective_session_id" uuid NOT NULL,
	"base_revision_id" uuid NOT NULL,
	"algorithm_version" varchar(50) NOT NULL,
	"input_hash" varchar(64) NOT NULL,
	"result_json" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "mechanical_perspective_bundles_perspective_session_id_algorithm_version_input_hash_unique" UNIQUE("perspective_session_id","algorithm_version","input_hash")
);
--> statement-breakpoint
CREATE TABLE "perspective_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"base_revision_id" uuid NOT NULL,
	"workflow_run_id" uuid,
	"request_text" text NOT NULL,
	"status" "perspective_session_status" DEFAULT 'pending' NOT NULL,
	"expected_specialist_count" integer NOT NULL,
	"completed_specialist_count" integer DEFAULT 0 NOT NULL,
	"failed_specialist_count" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "mechanical_perspective_bundles" ADD CONSTRAINT "mechanical_perspective_bundles_perspective_session_id_perspective_sessions_id_fk" FOREIGN KEY ("perspective_session_id") REFERENCES "public"."perspective_sessions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mechanical_perspective_bundles" ADD CONSTRAINT "mechanical_perspective_bundles_base_revision_id_revisions_id_fk" FOREIGN KEY ("base_revision_id") REFERENCES "public"."revisions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perspective_sessions" ADD CONSTRAINT "perspective_sessions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perspective_sessions" ADD CONSTRAINT "perspective_sessions_base_revision_id_revisions_id_fk" FOREIGN KEY ("base_revision_id") REFERENCES "public"."revisions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "specialist_perspectives" ADD CONSTRAINT "specialist_perspectives_perspective_session_id_perspective_sessions_id_fk" FOREIGN KEY ("perspective_session_id") REFERENCES "public"."perspective_sessions"("id") ON DELETE restrict ON UPDATE no action;