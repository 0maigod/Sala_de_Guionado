CREATE TABLE "character_relationship_draft_field_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"field_id" uuid NOT NULL,
	"questionnaire_version" varchar(50) NOT NULL,
	"interaction_mode" varchar(50) NOT NULL,
	"content" text NOT NULL,
	"answer_status" "answer_status" NOT NULL,
	"structured_data" jsonb,
	"provenance" varchar(50) NOT NULL,
	"source_message_ids" jsonb,
	"source_artifact_id" varchar(100),
	"base_field_version_id" uuid,
	"client_action_id" varchar(100) NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_relationship_draft_field_versions_idemp_unq" UNIQUE("field_id","client_action_id")
);
--> statement-breakpoint
CREATE TABLE "character_relationship_draft_fields" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"relationship_draft_id" uuid NOT NULL,
	"section_key" varchar(100) NOT NULL,
	"perspective" varchar(50) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_relationship_draft_fields_unq" UNIQUE("relationship_draft_id","section_key","perspective")
);
--> statement-breakpoint
CREATE TABLE "character_relationship_drafts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"first_character_draft_id" uuid NOT NULL,
	"second_character_draft_id" uuid NOT NULL,
	"questionnaire_key" varchar(100) NOT NULL,
	"questionnaire_version" varchar(50) NOT NULL,
	"status" varchar(50) DEFAULT 'draft' NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "character_relationship_drafts_project_pair_unq" UNIQUE("project_id","first_character_draft_id","second_character_draft_id"),
	CONSTRAINT "chk_first_less_than_second" CHECK ("character_relationship_drafts"."first_character_draft_id" < "character_relationship_drafts"."second_character_draft_id")
);
--> statement-breakpoint
ALTER TABLE "character_drafts" ADD CONSTRAINT "character_drafts_project_id_id_unique" UNIQUE("project_id","id");
--> statement-breakpoint
ALTER TABLE "character_relationship_draft_field_versions" ADD CONSTRAINT "character_relationship_draft_field_versions_field_id_character_relationship_draft_fields_id_fk" FOREIGN KEY ("field_id") REFERENCES "public"."character_relationship_draft_fields"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_relationship_draft_field_versions" ADD CONSTRAINT "character_relationship_draft_field_versions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_relationship_draft_field_versions" ADD CONSTRAINT "character_relationship_draft_field_versions_base_fk" FOREIGN KEY ("base_field_version_id") REFERENCES "public"."character_relationship_draft_field_versions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_relationship_draft_fields" ADD CONSTRAINT "character_relationship_draft_fields_relationship_draft_id_character_relationship_drafts_id_fk" FOREIGN KEY ("relationship_draft_id") REFERENCES "public"."character_relationship_drafts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_relationship_drafts" ADD CONSTRAINT "character_relationship_drafts_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_relationship_drafts" ADD CONSTRAINT "character_relationship_drafts_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_relationship_drafts" ADD CONSTRAINT "character_relationship_drafts_project_first_char_fk" FOREIGN KEY ("project_id","first_character_draft_id") REFERENCES "public"."character_drafts"("project_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "character_relationship_drafts" ADD CONSTRAINT "character_relationship_drafts_project_second_char_fk" FOREIGN KEY ("project_id","second_character_draft_id") REFERENCES "public"."character_drafts"("project_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint

CREATE OR REPLACE FUNCTION prevent_version_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Updates and Deletes are strictly forbidden on append-only version tables.';
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER enforce_append_only_relationship_field_versions
BEFORE UPDATE OR DELETE ON character_relationship_draft_field_versions
FOR EACH ROW EXECUTE FUNCTION prevent_version_mutation();
--> statement-breakpoint
CREATE UNIQUE INDEX "character_relationship_draft_field_versions_concurrency_unq" ON "character_relationship_draft_field_versions" ("field_id", "base_field_version_id") WHERE "base_field_version_id" IS NOT NULL;