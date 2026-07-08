CREATE TYPE "public"."answer_status" AS ENUM('proposed_by_room', 'approved');--> statement-breakpoint
CREATE TABLE "exploration_answer_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"answer_id" uuid NOT NULL,
	"content" text NOT NULL,
	"status" "answer_status" DEFAULT 'proposed_by_room' NOT NULL,
	"interaction_mode" varchar(50) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exploration_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"question_key" varchar(100) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "story_exploration_sessions" DROP CONSTRAINT "story_exploration_sessions_project_id_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "chat_turns" ADD COLUMN "exploration_session_id" uuid;--> statement-breakpoint
ALTER TABLE "chat_turns" ADD COLUMN "questionnaire_version" varchar(50);--> statement-breakpoint
ALTER TABLE "chat_turns" ADD COLUMN "question_key" varchar(100);--> statement-breakpoint
ALTER TABLE "chat_turns" ADD COLUMN "interaction_mode" varchar(50);--> statement-breakpoint
ALTER TABLE "chat_turns" ADD COLUMN "target_type" varchar(50);--> statement-breakpoint
ALTER TABLE "inspiration_sources" ADD COLUMN "ai_interpretation" text;--> statement-breakpoint
ALTER TABLE "inspiration_sources" ADD COLUMN "uncertainties" jsonb;--> statement-breakpoint
ALTER TABLE "inspiration_sources" ADD COLUMN "status" varchar(50) DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE "story_exploration_sessions" ADD COLUMN "questionnaire_key" varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE "story_exploration_sessions" ADD COLUMN "questionnaire_version" varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE "story_exploration_sessions" ADD COLUMN "active_question_key" varchar(100);--> statement-breakpoint
ALTER TABLE "exploration_answer_versions" ADD CONSTRAINT "exploration_answer_versions_answer_id_exploration_answers_id_fk" FOREIGN KEY ("answer_id") REFERENCES "public"."exploration_answers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exploration_answers" ADD CONSTRAINT "exploration_answers_session_id_story_exploration_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."story_exploration_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "story_exploration_sessions" ADD CONSTRAINT "story_exploration_sessions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "story_exploration_sessions" ADD CONSTRAINT "story_exploration_sessions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;