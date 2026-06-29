CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- PostgreSQL 18 supports uuid_generate_v7() natively. 
-- For testing on PG16/17, we add a simple polyfill function.

CREATE OR REPLACE FUNCTION uuid_generate_v7()
RETURNS uuid
AS $$
DECLARE
  unix_ts_ms bytea;
  uuid_bytes bytea;
BEGIN
  unix_ts_ms = substring(int8send(floor(extract(epoch from clock_timestamp()) * 1000)::bigint) from 3);
  uuid_bytes = unix_ts_ms || gen_random_bytes(10);
  uuid_bytes = set_byte(uuid_bytes, 6, (btrim(get_byte(uuid_bytes, 6)::text)::integer & 15 | 112)::integer);
  uuid_bytes = set_byte(uuid_bytes, 8, (btrim(get_byte(uuid_bytes, 8)::text)::integer & 63 | 128)::integer);
  RETURN encode(uuid_bytes, 'hex')::uuid;
END
$$ LANGUAGE plpgsql VOLATILE;

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "email" varchar NOT NULL UNIQUE,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "auth_identities" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "provider" varchar NOT NULL,
  "provider_id" varchar NOT NULL,
  UNIQUE("provider", "provider_id")
);

CREATE TABLE "projects" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "name" varchar NOT NULL,
  "current_revision_id" uuid,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "project_counters" (
  "project_id" uuid PRIMARY KEY REFERENCES "projects"("id") ON DELETE RESTRICT,
  "scene_counter" integer NOT NULL DEFAULT 0,
  "revision_counter" integer NOT NULL DEFAULT 0
);

CREATE TABLE "project_members" (
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE RESTRICT,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "role" varchar NOT NULL,
  PRIMARY KEY("project_id", "user_id")
);

CREATE TABLE "revisions" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE RESTRICT,
  "revision_number" integer NOT NULL,
  "parent_revision_id" uuid REFERENCES "revisions"("id") ON DELETE RESTRICT,
  "author_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "reason" varchar NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  UNIQUE("project_id", "revision_number")
);

ALTER TABLE "projects" ADD CONSTRAINT "fk_current_revision" 
FOREIGN KEY ("current_revision_id") REFERENCES "revisions"("id") DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE "audit_events" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE RESTRICT,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "action" varchar NOT NULL,
  "details" jsonb NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);

-- Append-only trigger for revisions
CREATE OR REPLACE FUNCTION prevent_update_revisions() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Updates are not allowed on historical tables.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_revisions_append_only
BEFORE UPDATE OR DELETE ON "revisions"
FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();

-- Narrative Entities
CREATE TABLE "characters" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE RESTRICT,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "character_versions" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "character_id" uuid NOT NULL REFERENCES "characters"("id") ON DELETE RESTRICT,
  "revision_id" uuid NOT NULL REFERENCES "revisions"("id") ON DELETE RESTRICT,
  "name" varchar NOT NULL,
  "role" varchar NOT NULL,
  "description" text
);

CREATE TRIGGER trg_character_versions_append_only
BEFORE UPDATE OR DELETE ON "character_versions"
FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();

CREATE TABLE "character_facts" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "character_id" uuid NOT NULL REFERENCES "characters"("id") ON DELETE RESTRICT,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "character_fact_versions" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "fact_id" uuid NOT NULL REFERENCES "character_facts"("id") ON DELETE RESTRICT,
  "revision_id" uuid NOT NULL REFERENCES "revisions"("id") ON DELETE RESTRICT,
  "fact_text" text NOT NULL
);

CREATE TRIGGER trg_character_fact_versions_append_only
BEFORE UPDATE OR DELETE ON "character_fact_versions"
FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();

CREATE TABLE "scenes" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE RESTRICT,
  "scene_code" varchar NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE "scene_versions" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v7(),
  "scene_id" uuid NOT NULL REFERENCES "scenes"("id") ON DELETE RESTRICT,
  "revision_id" uuid NOT NULL REFERENCES "revisions"("id") ON DELETE RESTRICT,
  "position" integer NOT NULL,
  "heading" varchar NOT NULL,
  "summary" text,
  "content" jsonb
);

CREATE TRIGGER trg_scene_versions_append_only
BEFORE UPDATE OR DELETE ON "scene_versions"
FOR EACH ROW EXECUTE FUNCTION prevent_update_revisions();
