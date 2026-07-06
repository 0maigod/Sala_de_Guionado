CREATE TABLE "agent_run_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_run_id" uuid NOT NULL,
	"attempt_number" integer NOT NULL,
	"attempt_type" varchar(50) NOT NULL,
	"session_key" varchar(255) NOT NULL,
	"model" varchar(100) NOT NULL,
	"raw_output" text NOT NULL,
	"validation_errors" jsonb,
	"validation_status" varchar(50) NOT NULL,
	"duration_ms" integer NOT NULL,
	"contract_version" varchar(50) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
