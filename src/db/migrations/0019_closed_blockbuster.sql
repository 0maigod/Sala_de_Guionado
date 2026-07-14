DO $$ BEGIN ALTER TABLE "projects" ADD CONSTRAINT "projects_id_proj_unq" UNIQUE("id"); EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "revisions" ADD CONSTRAINT "revisions_id_proj_unq" UNIQUE("id","project_id"); EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "characters" ADD CONSTRAINT "characters_id_proj_unq" UNIQUE("id","project_id"); EXCEPTION WHEN others THEN null; END $$;
DO $$ BEGIN CREATE TYPE "public"."narrative_direction_answer_status" AS ENUM('open', 'proposed_by_room', 'answered_by_user', 'agreed_for_exploration', 'needs_review', 'discarded'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."narrative_direction_derivation_type" AS ENUM('duplicate', 'alternative', 'combination'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."narrative_direction_interaction_mode" AS ENUM('manual', 'propose', 'collaborate', 'skip', 'leave_open', 'apply_candidate'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."narrative_direction_provenance" AS ENUM('user', 'vonclo', 'specialist', 'combined', 'migration', 'unknown'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."narrative_direction_section_key" AS ENUM('tone_and_atmosphere', 'conflict_engine', 'stakes_and_dilemmas', 'thematic_axes', 'character_trajectories', 'escalation_logic', 'resolution_horizon', 'main_arc_pitch'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."narrative_direction_status" AS ENUM('draft', 'in_progress', 'ready_for_comparison'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."narrative_exploration_status" AS ENUM('draft', 'in_progress', 'ready_for_selection', 'direction_selected'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."entity_type" AS ENUM('project', 'character', 'relationship'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."knowledge_policy" AS ENUM('public', 'restricted', 'unknown_to_characters', 'author_only', 'unspecified'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."knowledge_state" AS ENUM('knows', 'believes', 'suspects', 'does_not_know', 'is_hidden_from'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."open_question_status" AS ENUM('open', 'deferred', 'resolved', 'discarded'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."provenance_type" AS ENUM('user', 'vonclo', 'combined', 'migration', 'system'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."statement_kind" AS ENUM('canonical_fact', 'character_belief', 'emotional_state', 'character_motivation', 'narrative_direction'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."statement_status" AS ENUM('active', 'retired'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."temporal_scope_type" AS ENUM('timeless', 'current', 'past', 'future_expected', 'valid_during_range', 'unknown'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN CREATE TYPE "public"."truth_status" AS ENUM('true_in_canon', 'false_in_canon', 'unknown_in_canon', 'not_applicable'); EXCEPTION WHEN duplicate_object THEN null; END $$;--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "idempotency_keys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"command_type" varchar(100) NOT NULL,
	"client_action_id" uuid NOT NULL,
	"requested_by" uuid NOT NULL,
	"request_hash" varchar(256) NOT NULL,
	"status" varchar(50) DEFAULT 'pending' NOT NULL,
	"result_entity_type" varchar(100),
	"result_entity_id" uuid,
	"result_revision_id" uuid,
	"response_payload" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	CONSTRAINT "idempotency_keys_unq" UNIQUE("project_id","command_type","client_action_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "operations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"type" varchar NOT NULL,
	"payload" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	"reverted_at" timestamp,
	"status" varchar DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_direction_draft_field_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"field_id" uuid NOT NULL,
	"base_field_version_id" uuid,
	"content" text NOT NULL,
	"structured_data" jsonb,
	"answer_status" "narrative_direction_answer_status" NOT NULL,
	"interaction_mode" "narrative_direction_interaction_mode" NOT NULL,
	"provenance" "narrative_direction_provenance" NOT NULL,
	"source_artifact_id" uuid,
	"source_message_ids" jsonb,
	"source_agent_id" varchar,
	"client_action_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_direction_draft_field_versions_id_field_id_unique" UNIQUE("id","field_id"),
	CONSTRAINT "narrative_direction_draft_field_versions_field_id_client_action_id_unique" UNIQUE("field_id","client_action_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_direction_draft_fields" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"direction_draft_id" uuid NOT NULL,
	"section_key" "narrative_direction_section_key" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_direction_draft_fields_direction_draft_id_section_key_unique" UNIQUE("direction_draft_id","section_key")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_direction_draft_sources" (
	"derived_direction_draft_id" uuid NOT NULL,
	"source_direction_draft_id" uuid NOT NULL,
	"exploration_id" uuid NOT NULL,
	"derivation_type" "narrative_direction_derivation_type" NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_direction_draft_sources_derived_direction_draft_id_source_direction_draft_id_unique" UNIQUE("derived_direction_draft_id","source_direction_draft_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_direction_drafts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"exploration_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"title" varchar NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"status" "narrative_direction_status" DEFAULT 'draft' NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"archived_at" timestamp,
	CONSTRAINT "narrative_direction_drafts_id_exploration_id_unique" UNIQUE("id","exploration_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_direction_explorations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"questionnaire_key" varchar NOT NULL,
	"questionnaire_version" varchar NOT NULL,
	"status" "narrative_exploration_status" DEFAULT 'draft' NOT NULL,
	"selected_direction_draft_id" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"archived_at" timestamp,
	CONSTRAINT "narrative_direction_explorations_id_project_id_unique" UNIQUE("id","project_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_direction_selection_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"exploration_id" uuid NOT NULL,
	"previous_direction_draft_id" uuid,
	"selected_direction_draft_id" uuid,
	"client_action_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_direction_selection_events_exploration_id_client_action_id_unique" UNIQUE("exploration_id","client_action_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "character_relationship_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"relationship_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"revision_id" uuid NOT NULL,
	"base_relationship_version_id" uuid,
	"label" varchar NOT NULL,
	"description" text,
	"status" "statement_status" DEFAULT 'active' NOT NULL,
	"provenance_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_rel_versions_id_rel_unq" UNIQUE("id","relationship_id"),
	CONSTRAINT "character_rel_versions_rel_rev_unq" UNIQUE("relationship_id","revision_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "character_relationships" (
	"id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"entity_type" "entity_type" DEFAULT 'relationship' NOT NULL,
	"character_a_id" uuid NOT NULL,
	"character_b_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "character_relationships_pair_unq" UNIQUE("project_id","character_a_id","character_b_id"),
	CONSTRAINT "character_relationships_id_proj_unq" UNIQUE("id","project_id"),
	CONSTRAINT "chk_entity_type_rel" CHECK ("character_relationships"."entity_type" = 'relationship'),
	CONSTRAINT "chk_rel_order" CHECK ("character_relationships"."character_a_id" < "character_relationships"."character_b_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_entities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"entity_type" "entity_type" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_entities_id_proj_unq" UNIQUE("id","project_id"),
	CONSTRAINT "narrative_entities_id_proj_typ_unq" UNIQUE("id","project_id","entity_type")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_entity_characters" (
	"entity_id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"entity_type" "entity_type" DEFAULT 'character' NOT NULL,
	"character_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_entity_characters_char_unq" UNIQUE("character_id"),
	CONSTRAINT "chk_entity_type_char" CHECK ("narrative_entity_characters"."entity_type" = 'character')
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_entity_projects" (
	"entity_id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"entity_type" "entity_type" DEFAULT 'project' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_entity_projects_proj_unq" UNIQUE("project_id"),
	CONSTRAINT "chk_entity_type_proj" CHECK ("narrative_entity_projects"."entity_type" = 'project')
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_provenance" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"provenance_type" "provenance_type" NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"originating_command_id" uuid
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_provenance_artifacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provenance_id" uuid NOT NULL,
	"artifact_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_provenance_legacy_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provenance_id" uuid NOT NULL,
	"legacy_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_statement_knowledge" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"statement_version_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"character_id" uuid NOT NULL,
	"knowledge_state" "knowledge_state" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_statement_knowledge_stat_char_unq" UNIQUE("statement_version_id","character_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_statement_legacy_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"legacy_character_fact_id" uuid NOT NULL,
	"narrative_statement_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_statement_legacy_mappings_fact_unq" UNIQUE("legacy_character_fact_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_statement_version_legacy_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"legacy_character_fact_version_id" uuid NOT NULL,
	"narrative_statement_version_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_statement_version_legacy_mappings_ver_unq" UNIQUE("legacy_character_fact_version_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_statement_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"statement_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"revision_id" uuid NOT NULL,
	"base_statement_version_id" uuid,
	"content" text NOT NULL,
	"structured_data" jsonb,
	"truth_status" "truth_status" NOT NULL,
	"temporal_scope_type" "temporal_scope_type" NOT NULL,
	"valid_from_label" varchar,
	"valid_until_label" varchar,
	"knowledge_policy" "knowledge_policy" DEFAULT 'public' NOT NULL,
	"status" "statement_status" DEFAULT 'active' NOT NULL,
	"provenance_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "narrative_statement_versions_id_stat_unq" UNIQUE("id","statement_id"),
	CONSTRAINT "narrative_statement_versions_stat_rev_unq" UNIQUE("statement_id","revision_id"),
	CONSTRAINT "narrative_statement_versions_id_proj_unq" UNIQUE("id","project_id"),
	CONSTRAINT "chk_statement_temp_range" CHECK ("narrative_statement_versions"."temporal_scope_type" != 'valid_during_range' OR "narrative_statement_versions"."valid_from_label" IS NOT NULL OR "narrative_statement_versions"."valid_until_label" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "narrative_statements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"statement_kind" "statement_kind" NOT NULL,
	"subject_entity_id" uuid NOT NULL,
	"object_entity_id" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "narrative_statements_id_proj_unq" UNIQUE("id","project_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "open_question_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"revision_id" uuid NOT NULL,
	"base_question_version_id" uuid,
	"content" text NOT NULL,
	"status" "open_question_status" DEFAULT 'open' NOT NULL,
	"priority" varchar(50),
	"provenance_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "open_question_versions_id_ques_unq" UNIQUE("id","question_id"),
	CONSTRAINT "open_question_versions_ques_rev_unq" UNIQUE("question_id","revision_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "open_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"related_entity_id" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "open_questions_id_proj_unq" UNIQUE("id","project_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "project_principle_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"principle_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"revision_id" uuid NOT NULL,
	"base_principle_version_id" uuid,
	"content" text NOT NULL,
	"is_constraint" boolean DEFAULT false NOT NULL,
	"status" "statement_status" DEFAULT 'active' NOT NULL,
	"provenance_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_principle_versions_id_prin_unq" UNIQUE("id","principle_id"),
	CONSTRAINT "project_principle_versions_prin_rev_unq" UNIQUE("principle_id","revision_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "project_principles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_principles_id_proj_unq" UNIQUE("id","project_id")
);
--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "idempotency_keys" ADD CONSTRAINT "idempotency_keys_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "idempotency_keys" ADD CONSTRAINT "idempotency_keys_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "operations" ADD CONSTRAINT "operations_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_direction_draft_field_versions" ADD CONSTRAINT "narrative_direction_draft_field_versions_field_id_narrative_direction_draft_fields_id_fk" FOREIGN KEY ("field_id") REFERENCES "public"."narrative_direction_draft_fields"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_direction_draft_field_versions" ADD CONSTRAINT "narrative_direction_draft_field_versions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_direction_draft_fields" ADD CONSTRAINT "narrative_direction_draft_fields_direction_draft_id_narrative_direction_drafts_id_fk" FOREIGN KEY ("direction_draft_id") REFERENCES "public"."narrative_direction_drafts"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_direction_drafts" ADD CONSTRAINT "narrative_direction_drafts_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_direction_explorations" ADD CONSTRAINT "narrative_direction_explorations_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_direction_explorations" ADD CONSTRAINT "narrative_direction_explorations_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_direction_selection_events" ADD CONSTRAINT "narrative_direction_selection_events_exploration_id_narrative_direction_explorations_id_fk" FOREIGN KEY ("exploration_id") REFERENCES "public"."narrative_direction_explorations"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_direction_selection_events" ADD CONSTRAINT "narrative_direction_selection_events_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationship_versions" ADD CONSTRAINT "character_relationship_versions_provenance_id_narrative_provenance_id_fk" FOREIGN KEY ("provenance_id") REFERENCES "public"."narrative_provenance"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationship_versions" ADD CONSTRAINT "character_relationship_versions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationship_versions" ADD CONSTRAINT "character_rel_versions_rel_fk" FOREIGN KEY ("relationship_id","project_id") REFERENCES "public"."character_relationships"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationship_versions" ADD CONSTRAINT "character_rel_versions_rev_fk" FOREIGN KEY ("revision_id","project_id") REFERENCES "public"."revisions"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationship_versions" ADD CONSTRAINT "character_rel_versions_base_fk" FOREIGN KEY ("base_relationship_version_id","relationship_id") REFERENCES "public"."character_relationship_versions"("id","relationship_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationships" ADD CONSTRAINT "character_relationships_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationships" ADD CONSTRAINT "character_relationships_entity_fk" FOREIGN KEY ("id","project_id","entity_type") REFERENCES "public"."narrative_entities"("id","project_id","entity_type") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationships" ADD CONSTRAINT "character_relationships_char_a_fk" FOREIGN KEY ("character_a_id","project_id") REFERENCES "public"."characters"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "character_relationships" ADD CONSTRAINT "character_relationships_char_b_fk" FOREIGN KEY ("character_b_id","project_id") REFERENCES "public"."characters"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_entities" ADD CONSTRAINT "narrative_entities_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_entity_characters" ADD CONSTRAINT "narrative_entity_characters_entity_fk" FOREIGN KEY ("entity_id","project_id","entity_type") REFERENCES "public"."narrative_entities"("id","project_id","entity_type") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_entity_characters" ADD CONSTRAINT "narrative_entity_characters_char_fk" FOREIGN KEY ("character_id","project_id") REFERENCES "public"."characters"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_entity_projects" ADD CONSTRAINT "narrative_entity_projects_entity_fk" FOREIGN KEY ("entity_id","project_id","entity_type") REFERENCES "public"."narrative_entities"("id","project_id","entity_type") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_provenance" ADD CONSTRAINT "narrative_provenance_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_provenance" ADD CONSTRAINT "narrative_provenance_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_provenance_artifacts" ADD CONSTRAINT "narrative_provenance_artifacts_provenance_id_narrative_provenance_id_fk" FOREIGN KEY ("provenance_id") REFERENCES "public"."narrative_provenance"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_provenance_legacy_sources" ADD CONSTRAINT "narrative_provenance_legacy_sources_provenance_id_narrative_provenance_id_fk" FOREIGN KEY ("provenance_id") REFERENCES "public"."narrative_provenance"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_knowledge" ADD CONSTRAINT "narrative_statement_knowledge_stat_fk" FOREIGN KEY ("statement_version_id","project_id") REFERENCES "public"."narrative_statement_versions"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_knowledge" ADD CONSTRAINT "narrative_statement_knowledge_char_fk" FOREIGN KEY ("character_id","project_id") REFERENCES "public"."characters"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_legacy_mappings" ADD CONSTRAINT "narrative_statement_legacy_mappings_narrative_statement_id_narrative_statements_id_fk" FOREIGN KEY ("narrative_statement_id") REFERENCES "public"."narrative_statements"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_version_legacy_mappings" ADD CONSTRAINT "narrative_statement_version_legacy_mappings_narrative_statement_version_id_narrative_statement_versions_id_fk" FOREIGN KEY ("narrative_statement_version_id") REFERENCES "public"."narrative_statement_versions"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_versions" ADD CONSTRAINT "narrative_statement_versions_provenance_id_narrative_provenance_id_fk" FOREIGN KEY ("provenance_id") REFERENCES "public"."narrative_provenance"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_versions" ADD CONSTRAINT "narrative_statement_versions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_versions" ADD CONSTRAINT "narrative_statement_versions_stat_fk" FOREIGN KEY ("statement_id","project_id") REFERENCES "public"."narrative_statements"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_versions" ADD CONSTRAINT "narrative_statement_versions_rev_fk" FOREIGN KEY ("revision_id","project_id") REFERENCES "public"."revisions"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statement_versions" ADD CONSTRAINT "narrative_statement_versions_base_fk" FOREIGN KEY ("base_statement_version_id","statement_id") REFERENCES "public"."narrative_statement_versions"("id","statement_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statements" ADD CONSTRAINT "narrative_statements_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statements" ADD CONSTRAINT "narrative_statements_proj_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statements" ADD CONSTRAINT "narrative_statements_subject_fk" FOREIGN KEY ("subject_entity_id","project_id") REFERENCES "public"."narrative_entities"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "narrative_statements" ADD CONSTRAINT "narrative_statements_object_fk" FOREIGN KEY ("object_entity_id","project_id") REFERENCES "public"."narrative_entities"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "open_question_versions" ADD CONSTRAINT "open_question_versions_provenance_id_narrative_provenance_id_fk" FOREIGN KEY ("provenance_id") REFERENCES "public"."narrative_provenance"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "open_question_versions" ADD CONSTRAINT "open_question_versions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "open_question_versions" ADD CONSTRAINT "open_question_versions_ques_fk" FOREIGN KEY ("question_id","project_id") REFERENCES "public"."open_questions"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "open_question_versions" ADD CONSTRAINT "open_question_versions_rev_fk" FOREIGN KEY ("revision_id","project_id") REFERENCES "public"."revisions"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "open_question_versions" ADD CONSTRAINT "open_question_versions_base_fk" FOREIGN KEY ("base_question_version_id","question_id") REFERENCES "public"."open_question_versions"("id","question_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "open_questions" ADD CONSTRAINT "open_questions_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "open_questions" ADD CONSTRAINT "open_questions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "open_questions" ADD CONSTRAINT "open_questions_entity_fk" FOREIGN KEY ("related_entity_id","project_id") REFERENCES "public"."narrative_entities"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "project_principle_versions" ADD CONSTRAINT "project_principle_versions_provenance_id_narrative_provenance_id_fk" FOREIGN KEY ("provenance_id") REFERENCES "public"."narrative_provenance"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "project_principle_versions" ADD CONSTRAINT "project_principle_versions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "project_principle_versions" ADD CONSTRAINT "project_principle_versions_prin_fk" FOREIGN KEY ("principle_id","project_id") REFERENCES "public"."project_principles"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "project_principle_versions" ADD CONSTRAINT "project_principle_versions_rev_fk" FOREIGN KEY ("revision_id","project_id") REFERENCES "public"."revisions"("id","project_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "project_principle_versions" ADD CONSTRAINT "project_principle_versions_base_fk" FOREIGN KEY ("base_principle_version_id","principle_id") REFERENCES "public"."project_principle_versions"("id","principle_id") ON DELETE restrict ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "project_principles" ADD CONSTRAINT "project_principles_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpoint
DO $$ BEGIN ALTER TABLE "project_principles" ADD CONSTRAINT "project_principles_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action; EXCEPTION WHEN others THEN null; END $$;--> statement-breakpointCREATE TABLE IF NOT EXISTS "pr4a_rollback_fact_mappings" (
	"narrative_statement_id" uuid NOT NULL,
	"rollback_character_fact_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "pr4a_rollback_fact_mappings_narrative_statement_id_unique" UNIQUE("narrative_statement_id"),
	CONSTRAINT "pr4a_rollback_fact_mappings_rollback_character_fact_id_unique" UNIQUE("rollback_character_fact_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "pr4a_rollback_fact_version_mappings" (
	"narrative_statement_version_id" uuid NOT NULL,
	"rollback_character_fact_version_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "pr4a_rollback_fact_version_mappings_narrative_statement_version_id_unique" UNIQUE("narrative_statement_version_id"),
	CONSTRAINT "pr4a_rollback_fact_version_mappings_rollback_character_fact_version_id_unique" UNIQUE("rollback_character_fact_version_id")
);

-- Custom triggers for immutability
CREATE OR REPLACE FUNCTION prevent_update_revisions() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Updates are not allowed on versions table';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION prevent_delete_revisions() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Deletes are not allowed on versions table';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_update_narrative_statement_versions
  BEFORE UPDATE ON narrative_statement_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();

CREATE TRIGGER prevent_delete_narrative_statement_versions
  BEFORE DELETE ON narrative_statement_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_delete_revisions();

CREATE TRIGGER prevent_update_character_relationship_versions
  BEFORE UPDATE ON character_relationship_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();

CREATE TRIGGER prevent_delete_character_relationship_versions
  BEFORE DELETE ON character_relationship_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_delete_revisions();

CREATE TRIGGER prevent_update_project_principle_versions
  BEFORE UPDATE ON project_principle_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();

CREATE TRIGGER prevent_delete_project_principle_versions
  BEFORE DELETE ON project_principle_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_delete_revisions();

CREATE TRIGGER prevent_update_open_question_versions
  BEFORE UPDATE ON open_question_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();

CREATE TRIGGER prevent_delete_open_question_versions
  BEFORE DELETE ON open_question_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_delete_revisions();

CREATE TRIGGER prevent_update_narrative_provenance
  BEFORE UPDATE ON narrative_provenance
  FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();

CREATE TRIGGER prevent_delete_narrative_provenance
  BEFORE DELETE ON narrative_provenance
  FOR EACH ROW EXECUTE FUNCTION prevent_delete_revisions();

