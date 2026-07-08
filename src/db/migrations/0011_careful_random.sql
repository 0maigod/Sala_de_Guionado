ALTER TYPE "public"."answer_status" ADD VALUE 'needs_review';
ALTER TYPE "public"."answer_status" ADD VALUE 'open';
ALTER TABLE "agent_runs" ALTER COLUMN "change_request_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ALTER COLUMN "base_revision_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ALTER COLUMN "execution_brief_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ALTER COLUMN "execution_brief_version" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ALTER COLUMN "execution_brief_hash" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ALTER COLUMN "execution_brief_snapshot_json" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ALTER COLUMN "input_snapshot_hash" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "exploration_session_id" uuid;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "question_key" varchar(100);--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "context_builder_version" varchar(50);--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "answer_version_ids" jsonb;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD COLUMN "reference_ids" jsonb;--> statement-breakpoint
ALTER TABLE "exploration_answer_versions" ADD COLUMN "client_action_id" varchar(100);--> statement-breakpoint
ALTER TABLE "exploration_answer_versions" ADD COLUMN "base_answer_version_id" uuid;--> statement-breakpoint
ALTER TABLE "exploration_answer_versions" ADD COLUMN "source_message_ids" jsonb;--> statement-breakpoint
ALTER TABLE "exploration_answer_versions" ADD COLUMN "structured_data" jsonb;