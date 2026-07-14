-- 0018_pr4a_schema_preflight.sql
-- Comprehensive Validation of legacy schema to ensure compatibility before adopting into journal.

DO $$
DECLARE
  v_col_count INT;
BEGIN

  -- Validate table: agent_execution_briefs
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'agent_execution_briefs') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'external_agent_connection_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'external_agent_connection_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'output_contract' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'output_contract', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'output_contract_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'output_contract_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'prohibitions_json' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'prohibitions_json', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'responsibilities_json' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'responsibilities_json', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'role_summary' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'role_summary', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'stable_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'stable_key', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'supersedes_brief_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'supersedes_brief_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_execution_briefs' AND column_name = 'version' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_execution_briefs', 'version', 'integer', 'NO';
    END IF;
  END IF;

  -- Validate table: agent_run_attempts
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'agent_run_attempts') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'agent_run_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'agent_run_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'attempt_number' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'attempt_number', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'attempt_type' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'attempt_type', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'contract_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'contract_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'duration_ms' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'duration_ms', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'model' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'model', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'raw_output' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'raw_output', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'session_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'session_key', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'validation_errors' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'validation_errors', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_run_attempts' AND column_name = 'validation_status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_run_attempts', 'validation_status', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: agent_runs
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'agent_runs') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'answer_version_ids' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'answer_version_ids', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'attempt_number' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'attempt_number', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'base_revision_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'change_request_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'change_request_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'context_builder_version' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'context_builder_version', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'context_hash' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'context_hash', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'duration_ms' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'duration_ms', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'error_code' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'error_code', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'execution_brief_hash' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'execution_brief_hash', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'execution_brief_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'execution_brief_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'execution_brief_snapshot_json' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'execution_brief_snapshot_json', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'execution_brief_version' 
    AND data_type = 'integer' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'execution_brief_version', 'integer', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'exploration_session_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'exploration_session_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'fallback_reason' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'fallback_reason', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'fallback_used' 
    AND data_type = 'boolean' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'fallback_used', 'boolean', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'input_snapshot_hash' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'input_snapshot_hash', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'model' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'model', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'model_profile' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'model_profile', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'normalized_response' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'normalized_response', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'orchestrator' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'orchestrator', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'profile' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'profile', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'prompt_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'prompt_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'provider' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'provider', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'question_key' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'question_key', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'raw_response' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'raw_response', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'reference_ids' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'reference_ids', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'request_payload' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'request_payload', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'schema_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'schema_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'task_type' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'task_type', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'agent_runs' AND column_name = 'validation_status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'agent_runs', 'validation_status', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: audit_events
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'audit_events') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'audit_events' AND column_name = 'action' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'audit_events', 'action', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'audit_events' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'audit_events', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'audit_events' AND column_name = 'details' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'audit_events', 'details', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'audit_events' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'audit_events', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'audit_events' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'audit_events', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'audit_events' AND column_name = 'user_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'audit_events', 'user_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: auth_identities
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'auth_identities') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'auth_identities' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'auth_identities', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'auth_identities' AND column_name = 'provider' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'auth_identities', 'provider', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'auth_identities' AND column_name = 'provider_id' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'auth_identities', 'provider_id', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'auth_identities' AND column_name = 'user_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'auth_identities', 'user_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: change_proposals
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'change_proposals') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'dry_run_result_json' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'dry_run_result_json', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'proposal_lineage_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'proposal_lineage_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'proposal_number' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'proposal_number', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'proposal_version' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'proposal_version', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'rejection_reason' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'rejection_reason', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'report_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'report_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'showrunner_run_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'showrunner_run_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_proposals' AND column_name = 'supersedes_proposal_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_proposals', 'supersedes_proposal_id', 'uuid', 'YES';
    END IF;
  END IF;

  -- Validate table: change_requests
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'change_requests') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_requests' AND column_name = 'author_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_requests', 'author_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_requests' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_requests', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_requests' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_requests', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_requests' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_requests', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_requests' AND column_name = 'intent_text' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_requests', 'intent_text', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_requests' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_requests', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'change_requests' AND column_name = 'status' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'change_requests', 'status', 'USER-DEFINED', 'NO';
    END IF;
  END IF;

  -- Validate table: character_draft_answer_versions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_draft_answer_versions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'answer_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'answer_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'base_answer_version_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'base_answer_version_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'client_action_id' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'client_action_id', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'content' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'content', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'interaction_mode' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'interaction_mode', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'provenance' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'provenance', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'questionnaire_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'questionnaire_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'source_artifact_id' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'source_artifact_id', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'source_message_ids' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'source_message_ids', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'status' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'status', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answer_versions' AND column_name = 'structured_data' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answer_versions', 'structured_data', 'jsonb', 'YES';
    END IF;
  END IF;

  -- Validate table: character_draft_answers
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_draft_answers') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answers' AND column_name = 'character_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answers', 'character_draft_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answers' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answers', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answers' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answers', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_draft_answers' AND column_name = 'question_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_draft_answers', 'question_key', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: character_drafts
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_drafts') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'active_question_key' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'active_question_key', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'archived_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'archived_at', 'timestamp with time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'chat_thread_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'chat_thread_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'position' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'position', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'provisional_name' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'provisional_name', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'questionnaire_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'questionnaire_key', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'questionnaire_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'questionnaire_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_drafts' AND column_name = 'updated_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_drafts', 'updated_at', 'timestamp with time zone', 'NO';
    END IF;
  END IF;

  -- Validate table: character_fact_versions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_fact_versions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_fact_versions' AND column_name = 'fact_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_fact_versions', 'fact_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_fact_versions' AND column_name = 'fact_text' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_fact_versions', 'fact_text', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_fact_versions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_fact_versions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_fact_versions' AND column_name = 'revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_fact_versions', 'revision_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: character_facts
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_facts') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_facts' AND column_name = 'character_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_facts', 'character_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_facts' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_facts', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_facts' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_facts', 'id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: character_relationship_draft_field_versions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_relationship_draft_field_versions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'answer_status' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'answer_status', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'base_field_version_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'base_field_version_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'client_action_id' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'client_action_id', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'content' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'content', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'field_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'field_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'interaction_mode' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'interaction_mode', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'provenance' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'provenance', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'questionnaire_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'questionnaire_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'source_artifact_id' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'source_artifact_id', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'source_message_ids' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'source_message_ids', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_field_versions' AND column_name = 'structured_data' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_field_versions', 'structured_data', 'jsonb', 'YES';
    END IF;
  END IF;

  -- Validate table: character_relationship_draft_fields
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_relationship_draft_fields') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_fields' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_fields', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_fields' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_fields', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_fields' AND column_name = 'perspective' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_fields', 'perspective', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_fields' AND column_name = 'relationship_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_fields', 'relationship_draft_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_draft_fields' AND column_name = 'section_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_draft_fields', 'section_key', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: character_relationship_drafts
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_relationship_drafts') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'archived_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'archived_at', 'timestamp with time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'first_character_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'first_character_draft_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'questionnaire_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'questionnaire_key', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'questionnaire_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'questionnaire_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'second_character_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'second_character_draft_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_relationship_drafts' AND column_name = 'updated_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_relationship_drafts', 'updated_at', 'timestamp with time zone', 'NO';
    END IF;
  END IF;

  -- Validate table: character_versions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'character_versions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_versions' AND column_name = 'character_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_versions', 'character_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_versions' AND column_name = 'description' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_versions', 'description', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_versions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_versions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_versions' AND column_name = 'name' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_versions', 'name', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_versions' AND column_name = 'revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_versions', 'revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'character_versions' AND column_name = 'role' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'character_versions', 'role', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: characters
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'characters') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'characters' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'characters', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'characters' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'characters', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'characters' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'characters', 'project_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: chat_artifacts
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'chat_artifacts') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_artifacts' AND column_name = 'artifact_type' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_artifacts', 'artifact_type', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_artifacts' AND column_name = 'change_proposal_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_artifacts', 'change_proposal_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_artifacts' AND column_name = 'change_request_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_artifacts', 'change_request_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_artifacts' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_artifacts', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_artifacts' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_artifacts', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_artifacts' AND column_name = 'impact_report_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_artifacts', 'impact_report_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_artifacts' AND column_name = 'proposal_evaluation_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_artifacts', 'proposal_evaluation_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_artifacts' AND column_name = 'turn_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_artifacts', 'turn_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: chat_messages
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'chat_messages') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_messages' AND column_name = 'client_message_id' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_messages', 'client_message_id', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_messages' AND column_name = 'content' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_messages', 'content', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_messages' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_messages', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_messages' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_messages', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_messages' AND column_name = 'openclaw_session_key' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_messages', 'openclaw_session_key', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_messages' AND column_name = 'role' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_messages', 'role', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_messages' AND column_name = 'thread_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_messages', 'thread_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_messages' AND column_name = 'turn_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_messages', 'turn_id', 'uuid', 'YES';
    END IF;
  END IF;

  -- Validate table: chat_threads
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'chat_threads') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_threads' AND column_name = 'assignment_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_threads', 'assignment_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_threads' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_threads', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_threads' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_threads', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_threads' AND column_name = 'openclaw_session_key' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_threads', 'openclaw_session_key', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_threads' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_threads', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_threads' AND column_name = 'thread_type' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_threads', 'thread_type', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_threads' AND column_name = 'updated_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_threads', 'updated_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_threads' AND column_name = 'user_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_threads', 'user_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: chat_turns
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'chat_turns') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'cancellation_info' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'cancellation_info', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'context_hash' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'context_hash', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'error_info' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'error_info', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'exploration_session_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'exploration_session_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'idempotency_key' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'idempotency_key', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'intent' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'intent', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'intent_confidence' 
    AND data_type = 'integer' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'intent_confidence', 'integer', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'intent_source' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'intent_source', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'interaction_mode' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'interaction_mode', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'message_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'message_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'question_key' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'question_key', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'questionnaire_version' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'questionnaire_version', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'status' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'status', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'target_type' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'target_type', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'updated_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'updated_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'chat_turns' AND column_name = 'workflow_type' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'chat_turns', 'workflow_type', 'text', 'YES';
    END IF;
  END IF;

  -- Validate table: exploration_answer_versions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'exploration_answer_versions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'answer_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'answer_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'base_answer_version_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'base_answer_version_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'client_action_id' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'client_action_id', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'content' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'content', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'interaction_mode' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'interaction_mode', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'source_message_ids' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'source_message_ids', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'status' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'status', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answer_versions' AND column_name = 'structured_data' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answer_versions', 'structured_data', 'jsonb', 'YES';
    END IF;
  END IF;

  -- Validate table: exploration_answers
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'exploration_answers') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answers' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answers', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answers' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answers', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answers' AND column_name = 'question_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answers', 'question_key', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'exploration_answers' AND column_name = 'session_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'exploration_answers', 'session_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: external_agent_connections
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'external_agent_connections') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'display_name_snapshot' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'display_name_snapshot', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'external_agent_id' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'external_agent_id', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'first_discovered_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'first_discovered_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'last_seen_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'last_seen_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'last_synced_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'last_synced_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'metadata_json' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'metadata_json', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'model_snapshot' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'model_snapshot', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'provider' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'provider', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'external_agent_connections' AND column_name = 'workspace_id_snapshot' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'external_agent_connections', 'workspace_id_snapshot', 'character varying', 'YES';
    END IF;
  END IF;

  -- Validate table: impact_items
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'impact_items') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'affected_entity_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'affected_entity_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'affected_entity_type' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'affected_entity_type', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'agent_run_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'agent_run_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'evidence' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'evidence', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'impact_type' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'impact_type', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'provenance' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'provenance', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'report_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'report_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'resolved_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'resolved_at', 'timestamp with time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'severity' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'severity', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'source_entity_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'source_entity_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'source_entity_type' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'source_entity_type', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_items' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_items', 'status', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: impact_reports
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'impact_reports') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_reports' AND column_name = 'change_request_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_reports', 'change_request_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_reports' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_reports', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'impact_reports' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'impact_reports', 'id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: inspiration_sources
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'inspiration_sources') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'ai_interpretation' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'ai_interpretation', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'attachment_reference' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'attachment_reference', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'original_text' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'original_text', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'session_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'session_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'source_type' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'source_type', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'source_url' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'source_url', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'inspiration_sources' AND column_name = 'uncertainties' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'inspiration_sources', 'uncertainties', 'jsonb', 'YES';
    END IF;
  END IF;

  -- Validate table: mechanical_perspective_bundles
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'mechanical_perspective_bundles') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'mechanical_perspective_bundles' AND column_name = 'algorithm_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'mechanical_perspective_bundles', 'algorithm_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'mechanical_perspective_bundles' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'mechanical_perspective_bundles', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'mechanical_perspective_bundles' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'mechanical_perspective_bundles', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'mechanical_perspective_bundles' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'mechanical_perspective_bundles', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'mechanical_perspective_bundles' AND column_name = 'input_hash' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'mechanical_perspective_bundles', 'input_hash', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'mechanical_perspective_bundles' AND column_name = 'perspective_session_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'mechanical_perspective_bundles', 'perspective_session_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'mechanical_perspective_bundles' AND column_name = 'result_json' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'mechanical_perspective_bundles', 'result_json', 'jsonb', 'NO';
    END IF;
  END IF;

  -- Validate table: narrative_artifacts
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'narrative_artifacts') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'artifact_type' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'artifact_type', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'cancelled_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'cancelled_at', 'timestamp with time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'client_action_id' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'client_action_id', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'completed_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'completed_at', 'timestamp with time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'created_by', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'failed_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'failed_at', 'timestamp with time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'payload' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'payload', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'schema_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'schema_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'source_run_ids' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'source_run_ids', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'target_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'target_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_artifacts' AND column_name = 'updated_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_artifacts', 'updated_at', 'timestamp with time zone', 'NO';
    END IF;
  END IF;

  -- Validate table: narrative_direction_draft_field_versions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'narrative_direction_draft_field_versions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'answer_status' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'answer_status', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'base_field_version_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'base_field_version_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'client_action_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'client_action_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'content' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'content', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'field_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'field_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'interaction_mode' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'interaction_mode', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'provenance' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'provenance', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'source_agent_id' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'source_agent_id', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'source_artifact_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'source_artifact_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'source_message_ids' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'source_message_ids', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_field_versions' AND column_name = 'structured_data' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_field_versions', 'structured_data', 'jsonb', 'YES';
    END IF;
  END IF;

  -- Validate table: narrative_direction_draft_fields
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'narrative_direction_draft_fields') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_fields' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_fields', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_fields' AND column_name = 'direction_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_fields', 'direction_draft_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_fields' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_fields', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_fields' AND column_name = 'section_key' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_fields', 'section_key', 'USER-DEFINED', 'NO';
    END IF;
  END IF;

  -- Validate table: narrative_direction_draft_sources
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'narrative_direction_draft_sources') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_sources' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_sources', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_sources' AND column_name = 'derivation_type' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_sources', 'derivation_type', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_sources' AND column_name = 'derived_direction_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_sources', 'derived_direction_draft_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_sources' AND column_name = 'exploration_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_sources', 'exploration_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_sources' AND column_name = 'position' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_sources', 'position', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_draft_sources' AND column_name = 'source_direction_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_draft_sources', 'source_direction_draft_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: narrative_direction_drafts
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'narrative_direction_drafts') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'archived_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'archived_at', 'timestamp without time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'exploration_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'exploration_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'position' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'position', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'status' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'status', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_drafts' AND column_name = 'title' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_drafts', 'title', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: narrative_direction_explorations
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'narrative_direction_explorations') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'archived_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'archived_at', 'timestamp without time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'questionnaire_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'questionnaire_key', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'questionnaire_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'questionnaire_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'selected_direction_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'selected_direction_draft_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_explorations' AND column_name = 'status' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_explorations', 'status', 'USER-DEFINED', 'NO';
    END IF;
  END IF;

  -- Validate table: narrative_direction_selection_events
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'narrative_direction_selection_events') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_selection_events' AND column_name = 'client_action_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_selection_events', 'client_action_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_selection_events' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_selection_events', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_selection_events' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_selection_events', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_selection_events' AND column_name = 'exploration_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_selection_events', 'exploration_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_selection_events' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_selection_events', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_selection_events' AND column_name = 'previous_direction_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_selection_events', 'previous_direction_draft_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'narrative_direction_selection_events' AND column_name = 'selected_direction_draft_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'narrative_direction_selection_events', 'selected_direction_draft_id', 'uuid', 'YES';
    END IF;
  END IF;

  -- Validate table: perspective_sessions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'perspective_sessions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'completed_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'completed_at', 'timestamp without time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'completed_specialist_count' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'completed_specialist_count', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'expected_specialist_count' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'expected_specialist_count', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'failed_specialist_count' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'failed_specialist_count', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'request_text' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'request_text', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'started_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'started_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'status' 
    AND data_type = 'USER-DEFINED' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'status', 'USER-DEFINED', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'perspective_sessions' AND column_name = 'workflow_run_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'perspective_sessions', 'workflow_run_id', 'uuid', 'YES';
    END IF;
  END IF;

  -- Validate table: project_agent_assignments
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'project_agent_assignments') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'display_order' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'display_order', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'enabled' 
    AND data_type = 'boolean' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'enabled', 'boolean', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'execution_brief_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'execution_brief_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'execution_role' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'execution_role', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'external_agent_connection_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'external_agent_connection_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'output_contract' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'output_contract', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'required' 
    AND data_type = 'boolean' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'required', 'boolean', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_agent_assignments' AND column_name = 'updated_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_agent_assignments', 'updated_at', 'timestamp without time zone', 'NO';
    END IF;
  END IF;

  -- Validate table: project_counters
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'project_counters') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_counters' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_counters', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_counters' AND column_name = 'revision_counter' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_counters', 'revision_counter', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_counters' AND column_name = 'scene_counter' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_counters', 'scene_counter', 'integer', 'NO';
    END IF;
  END IF;

  -- Validate table: project_members
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'project_members') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_members' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_members', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_members' AND column_name = 'role' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_members', 'role', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'project_members' AND column_name = 'user_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'project_members', 'user_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: projects
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'projects') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'projects' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'projects', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'projects' AND column_name = 'current_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'projects', 'current_revision_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'projects' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'projects', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'projects' AND column_name = 'name' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'projects', 'name', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: proposal_batches
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'proposal_batches') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_batches' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_batches', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_batches' AND column_name = 'name' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_batches', 'name', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_batches' AND column_name = 'proposal_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_batches', 'proposal_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_batches' AND column_name = 'sequence' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_batches', 'sequence', 'integer', 'NO';
    END IF;
  END IF;

  -- Validate table: proposal_dry_runs
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'proposal_dry_runs') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_dry_runs' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_dry_runs', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_dry_runs' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_dry_runs', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_dry_runs' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_dry_runs', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_dry_runs' AND column_name = 'operations_fingerprint' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_dry_runs', 'operations_fingerprint', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_dry_runs' AND column_name = 'proposal_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_dry_runs', 'proposal_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_dry_runs' AND column_name = 'result_json' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_dry_runs', 'result_json', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_dry_runs' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_dry_runs', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_dry_runs' AND column_name = 'user_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_dry_runs', 'user_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: proposal_evaluation_dimensions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'proposal_evaluation_dimensions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluation_dimensions' AND column_name = 'confidence' 
    AND data_type = 'integer' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluation_dimensions', 'confidence', 'integer', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluation_dimensions' AND column_name = 'dimension' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluation_dimensions', 'dimension', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluation_dimensions' AND column_name = 'evaluation_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluation_dimensions', 'evaluation_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluation_dimensions' AND column_name = 'evidence' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluation_dimensions', 'evidence', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluation_dimensions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluation_dimensions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluation_dimensions' AND column_name = 'rating' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluation_dimensions', 'rating', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluation_dimensions' AND column_name = 'reasoning' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluation_dimensions', 'reasoning', 'text', 'NO';
    END IF;
  END IF;

  -- Validate table: proposal_evaluations
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'proposal_evaluations') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluations' AND column_name = 'agent_run_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluations', 'agent_run_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluations' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluations', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluations' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluations', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluations' AND column_name = 'evaluator_profile' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluations', 'evaluator_profile', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluations' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluations', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluations' AND column_name = 'proposal_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluations', 'proposal_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluations' AND column_name = 'rubric_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluations', 'rubric_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_evaluations' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_evaluations', 'status', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: proposal_operation_decisions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'proposal_operation_decisions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_decisions' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_decisions', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_decisions' AND column_name = 'decision' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_decisions', 'decision', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_decisions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_decisions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_decisions' AND column_name = 'modified_payload' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_decisions', 'modified_payload', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_decisions' AND column_name = 'operation_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_decisions', 'operation_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_decisions' AND column_name = 'reason' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_decisions', 'reason', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_decisions' AND column_name = 'user_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_decisions', 'user_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: proposal_operation_dependencies
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'proposal_operation_dependencies') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_dependencies' AND column_name = 'depends_on_operation_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_dependencies', 'depends_on_operation_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_dependencies' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_dependencies', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operation_dependencies' AND column_name = 'operation_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operation_dependencies', 'operation_id', 'uuid', 'NO';
    END IF;
  END IF;

  -- Validate table: proposal_operations
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'proposal_operations') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operations' AND column_name = 'batch_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operations', 'batch_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operations' AND column_name = 'expected_entity_version_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operations', 'expected_entity_version_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operations' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operations', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operations' AND column_name = 'operation_type' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operations', 'operation_type', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operations' AND column_name = 'payload' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operations', 'payload', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operations' AND column_name = 'status' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operations', 'status', 'text', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operations' AND column_name = 'target_entity_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operations', 'target_entity_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'proposal_operations' AND column_name = 'target_entity_type' 
    AND data_type = 'text' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'proposal_operations', 'target_entity_type', 'text', 'NO';
    END IF;
  END IF;

  -- Validate table: revisions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'revisions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'revisions' AND column_name = 'author_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'revisions', 'author_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'revisions' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'revisions', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'revisions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'revisions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'revisions' AND column_name = 'parent_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'revisions', 'parent_revision_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'revisions' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'revisions', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'revisions' AND column_name = 'reason' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'revisions', 'reason', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'revisions' AND column_name = 'revision_number' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'revisions', 'revision_number', 'integer', 'NO';
    END IF;
  END IF;

  -- Validate table: scene_versions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'scene_versions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scene_versions' AND column_name = 'content' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scene_versions', 'content', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scene_versions' AND column_name = 'heading' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scene_versions', 'heading', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scene_versions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scene_versions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scene_versions' AND column_name = 'position' 
    AND data_type = 'integer' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scene_versions', 'position', 'integer', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scene_versions' AND column_name = 'revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scene_versions', 'revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scene_versions' AND column_name = 'scene_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scene_versions', 'scene_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scene_versions' AND column_name = 'summary' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scene_versions', 'summary', 'text', 'YES';
    END IF;
  END IF;

  -- Validate table: scenes
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'scenes') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scenes' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scenes', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scenes' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scenes', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scenes' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scenes', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'scenes' AND column_name = 'scene_code' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'scenes', 'scene_code', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: showrunner_runs
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'showrunner_runs') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'change_request_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'change_request_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'completed_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'completed_at', 'timestamp with time zone', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'decisions_json' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'decisions_json', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'error' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'error', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'model_profile_id' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'model_profile_id', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'narrative_artifact_json' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'narrative_artifact_json', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'perspective_session_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'perspective_session_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'proposed_changes_json' 
    AND data_type = 'jsonb' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'proposed_changes_json', 'jsonb', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'raw_output' 
    AND data_type = 'text' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'raw_output', 'text', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'started_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'started_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'showrunner_runs' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'showrunner_runs', 'status', 'character varying', 'NO';
    END IF;
  END IF;

  -- Validate table: specialist_perspectives
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'specialist_perspectives') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'agent_run_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'agent_run_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'alternatives' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'alternatives', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'assignment_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'assignment_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'base_revision_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'base_revision_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'discipline' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'discipline', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'evidence' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'evidence', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'findings' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'findings', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'perspective_session_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'perspective_session_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'risks' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'risks', 'jsonb', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'summary' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'summary', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'specialist_perspectives' AND column_name = 'unresolved_questions' 
    AND data_type = 'jsonb' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'specialist_perspectives', 'unresolved_questions', 'jsonb', 'NO';
    END IF;
  END IF;

  -- Validate table: story_exploration_sessions
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'story_exploration_sessions') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'active_question_key' 
    AND data_type = 'character varying' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'active_question_key', 'character varying', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'chat_thread_id' 
    AND data_type = 'uuid' AND is_nullable = 'YES';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'chat_thread_id', 'uuid', 'YES';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'created_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'created_at', 'timestamp with time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'created_by' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'created_by', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'project_id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'project_id', 'uuid', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'questionnaire_key' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'questionnaire_key', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'questionnaire_version' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'questionnaire_version', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'status' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'status', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'story_exploration_sessions' AND column_name = 'updated_at' 
    AND data_type = 'timestamp with time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'story_exploration_sessions', 'updated_at', 'timestamp with time zone', 'NO';
    END IF;
  END IF;

  -- Validate table: users
  IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'users') THEN

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'created_at' 
    AND data_type = 'timestamp without time zone' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'users', 'created_at', 'timestamp without time zone', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'email' 
    AND data_type = 'character varying' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'users', 'email', 'character varying', 'NO';
    END IF;

    SELECT count(*) INTO v_col_count FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'id' 
    AND data_type = 'uuid' AND is_nullable = 'NO';
    
    IF v_col_count = 0 THEN
      RAISE EXCEPTION 'Schema drift detected in table %: column % does not match expected definition (type: %, nullable: %). Manual action required: Reconcile schema via psql.', 'users', 'id', 'uuid', 'NO';
    END IF;
  END IF;
END $$;
