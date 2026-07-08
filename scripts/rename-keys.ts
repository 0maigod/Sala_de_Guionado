import postgres from 'postgres';

async function renameKeys() {
  const sql = postgres(process.env.DATABASE_URL || 'postgres://sala_user:sala_password@localhost:5432/sala_db');

  const keyMap: Record<string, string> = {
    'universo': 'universe',
    'genero': 'genre',
    'formato': 'format',
    'punto_de_vista': 'point_of_view',
    'referencias': 'references',
    'sensacion_final': 'final_feeling',
    'deseo': 'desire',
    'conflicto': 'conflict',
    'riesgo': 'risk',
    'sintesis_argumental': 'argument_synopsis',
    'tematicas': 'themes'
  };

  try {
    console.log('Connected to DB, renaming keys...');
    
    for (const [oldKey, newKey] of Object.entries(keyMap)) {
      await sql`UPDATE "exploration_answers" SET "question_key" = ${newKey} WHERE "question_key" = ${oldKey};`;
      await sql`UPDATE "agent_runs" SET "question_key" = ${newKey} WHERE "question_key" = ${oldKey};`;
      await sql`UPDATE "story_exploration_sessions" SET "active_question_key" = ${newKey} WHERE "active_question_key" = ${oldKey};`;
      await sql`UPDATE "chat_turns" SET "question_key" = ${newKey} WHERE "question_key" = ${oldKey};`;
    }
    
    console.log('Keys renamed successfully');
  } catch (err) {
    console.error('Error renaming keys:', err);
  } finally {
    await sql.end();
  }
}

renameKeys();
