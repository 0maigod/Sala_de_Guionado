CREATE TABLE "external_agent_connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" varchar NOT NULL,
	"external_agent_id" varchar NOT NULL,
	"display_name_snapshot" varchar NOT NULL,
	"workspace_id_snapshot" varchar,
	"model_snapshot" varchar,
	"status" varchar NOT NULL,
	"first_discovered_at" timestamp DEFAULT now() NOT NULL,
	"last_seen_at" timestamp DEFAULT now() NOT NULL,
	"last_synced_at" timestamp DEFAULT now() NOT NULL,
	"metadata_json" jsonb,
	CONSTRAINT "external_agent_connections_provider_external_agent_id_unique" UNIQUE("provider","external_agent_id")
);
--> statement-breakpoint
CREATE TABLE "project_agent_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"external_agent_connection_id" uuid NOT NULL,
	"execution_role" varchar NOT NULL,
	"output_contract" varchar NOT NULL,
	"required" boolean DEFAULT false NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "project_agent_assignments" ADD CONSTRAINT "project_agent_assignments_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_agent_assignments" ADD CONSTRAINT "project_agent_assignments_external_agent_connection_id_external_agent_connections_id_fk" FOREIGN KEY ("external_agent_connection_id") REFERENCES "public"."external_agent_connections"("id") ON DELETE restrict ON UPDATE no action;