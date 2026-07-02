CREATE TYPE "public"."chat_thread_type" AS ENUM('orchestration', 'direct');--> statement-breakpoint
CREATE TABLE "specialist_perspectives" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"base_revision_id" uuid NOT NULL,
	"assignment_id" uuid NOT NULL,
	"agent_run_id" uuid NOT NULL,
	"perspective_session_id" uuid NOT NULL,
	"discipline" varchar NOT NULL,
	"summary" varchar NOT NULL,
	"findings" jsonb NOT NULL,
	"risks" jsonb NOT NULL,
	"alternatives" jsonb NOT NULL,
	"evidence" jsonb NOT NULL,
	"unresolved_questions" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chat_messages" ADD COLUMN "openclaw_session_key" text;--> statement-breakpoint
ALTER TABLE "chat_threads" ADD COLUMN "thread_type" "chat_thread_type" DEFAULT 'orchestration' NOT NULL;--> statement-breakpoint
ALTER TABLE "chat_threads" ADD COLUMN "assignment_id" uuid;--> statement-breakpoint
ALTER TABLE "chat_threads" ADD COLUMN "openclaw_session_key" text;--> statement-breakpoint
ALTER TABLE "specialist_perspectives" ADD CONSTRAINT "specialist_perspectives_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "specialist_perspectives" ADD CONSTRAINT "specialist_perspectives_base_revision_id_revisions_id_fk" FOREIGN KEY ("base_revision_id") REFERENCES "public"."revisions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "specialist_perspectives" ADD CONSTRAINT "specialist_perspectives_assignment_id_project_agent_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."project_agent_assignments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "specialist_perspectives" ADD CONSTRAINT "specialist_perspectives_agent_run_id_agent_runs_id_fk" FOREIGN KEY ("agent_run_id") REFERENCES "public"."agent_runs"("id") ON DELETE restrict ON UPDATE no action;