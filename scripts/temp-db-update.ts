import postgres from 'postgres';

async function updateDB() {
  const sql = postgres(process.env.DATABASE_URL || 'postgres://sala_user:sala_password@localhost:5432/sala_db');

  try {
    console.log('Connected to DB');
    await sql`ALTER TYPE "public"."answer_status" ADD VALUE IF NOT EXISTS 'needs_review';`;
    await sql`ALTER TYPE "public"."answer_status" ADD VALUE IF NOT EXISTS 'open';`;
    console.log('Added needs_review and open to answer_status');
    
    // Also apply the rest of the migration manually
    await sql`ALTER TABLE "agent_runs" ALTER COLUMN "change_request_id" DROP NOT NULL;`;
    await sql`ALTER TABLE "agent_runs" ALTER COLUMN "base_revision_id" DROP NOT NULL;`;
    await sql`ALTER TABLE "agent_runs" ALTER COLUMN "execution_brief_id" DROP NOT NULL;`;
    await sql`ALTER TABLE "agent_runs" ALTER COLUMN "execution_brief_version" DROP NOT NULL;`;
    await sql`ALTER TABLE "agent_runs" ALTER COLUMN "execution_brief_hash" DROP NOT NULL;`;
    await sql`ALTER TABLE "agent_runs" ALTER COLUMN "execution_brief_snapshot_json" DROP NOT NULL;`;
    await sql`ALTER TABLE "agent_runs" ALTER COLUMN "input_snapshot_hash" DROP NOT NULL;`;
    await sql`ALTER TABLE "agent_runs" ADD COLUMN IF NOT EXISTS "exploration_session_id" uuid;`;
    await sql`ALTER TABLE "agent_runs" ADD COLUMN IF NOT EXISTS "question_key" varchar(100);`;
    await sql`ALTER TABLE "agent_runs" ADD COLUMN IF NOT EXISTS "context_builder_version" varchar(50);`;
    await sql`ALTER TABLE "agent_runs" ADD COLUMN IF NOT EXISTS "answer_version_ids" jsonb;`;
    await sql`ALTER TABLE "agent_runs" ADD COLUMN IF NOT EXISTS "reference_ids" jsonb;`;
    await sql`ALTER TABLE "exploration_answer_versions" ADD COLUMN IF NOT EXISTS "client_action_id" varchar(100);`;
    await sql`ALTER TABLE "exploration_answer_versions" ADD COLUMN IF NOT EXISTS "base_answer_version_id" uuid;`;
    await sql`ALTER TABLE "exploration_answer_versions" ADD COLUMN IF NOT EXISTS "source_message_ids" jsonb;`;
    await sql`ALTER TABLE "exploration_answer_versions" ADD COLUMN IF NOT EXISTS "structured_data" jsonb;`;
    console.log('Added new columns successfully');

  } catch (err) {
    console.error('Error updating DB:', err);
  } finally {
    await sql.end();
  }
}

updateDB();
