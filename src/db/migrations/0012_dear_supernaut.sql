CREATE TABLE "character_draft_answer_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"answer_id" uuid NOT NULL,
	"questionnaire_version" varchar(50) NOT NULL,
	"interaction_mode" varchar(50) NOT NULL,
	"content" text NOT NULL,
	"status" "answer_status" DEFAULT 'proposed_by_room' NOT NULL,
	"structured_data" jsonb,
	"provenance" varchar(50),
	"source_message_ids" jsonb,
	"source_artifact_id" varchar(100),
	"base_answer_version_id" uuid,
	"client_action_id" varchar(100),
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "character_draft_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"character_draft_id" uuid NOT NULL,
	"question_key" varchar(100) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_draft_answers_character_draft_id_question_key_unique" UNIQUE("character_draft_id","question_key")
);
--> statement-breakpoint
CREATE TABLE "character_drafts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"chat_thread_id" uuid,
	"questionnaire_key" varchar(100) NOT NULL,
	"questionnaire_version" varchar(50) NOT NULL,
	"active_question_key" varchar(100),
	"provisional_name" varchar(255) NOT NULL,
	"status" varchar(50) DEFAULT 'draft' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"archived_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "character_draft_answer_versions" ADD CONSTRAINT "character_draft_answer_versions_answer_id_character_draft_answers_id_fk" FOREIGN KEY ("answer_id") REFERENCES "public"."character_draft_answers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_draft_answer_versions" ADD CONSTRAINT "character_draft_answer_versions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_draft_answers" ADD CONSTRAINT "character_draft_answers_character_draft_id_character_drafts_id_fk" FOREIGN KEY ("character_draft_id") REFERENCES "public"."character_drafts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_drafts" ADD CONSTRAINT "character_drafts_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_drafts" ADD CONSTRAINT "character_drafts_chat_thread_id_chat_threads_id_fk" FOREIGN KEY ("chat_thread_id") REFERENCES "public"."chat_threads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_drafts" ADD CONSTRAINT "character_drafts_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;