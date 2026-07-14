CREATE TABLE "agent_execution_briefs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"stable_key" varchar NOT NULL,
	"version" integer NOT NULL,
	"external_agent_connection_id" uuid NOT NULL,
	"role_summary" varchar NOT NULL,
	"responsibilities_json" jsonb NOT NULL,
	"prohibitions_json" jsonb NOT NULL,
	"output_contract" varchar NOT NULL,
	"output_contract_version" varchar NOT NULL,
	"status" varchar DEFAULT 'active' NOT NULL,
	"supersedes_brief_id" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "agent_execution_briefs_stable_key_version_unique" UNIQUE("stable_key","version")
);
--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "execution_brief_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "execution_brief_version" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "execution_brief_hash" varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "execution_brief_snapshot_json" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "input_snapshot_hash" varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE "project_agent_assignments" ADD COLUMN "execution_brief_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_execution_briefs" ADD CONSTRAINT "agent_execution_briefs_external_agent_connection_id_external_agent_connections_id_fk" FOREIGN KEY ("external_agent_connection_id") REFERENCES "public"."external_agent_connections"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_agent_assignments" ADD CONSTRAINT "project_agent_assignments_execution_brief_id_agent_execution_briefs_id_fk" FOREIGN KEY ("execution_brief_id") REFERENCES "public"."agent_execution_briefs"("id") ON DELETE restrict ON UPDATE no action;