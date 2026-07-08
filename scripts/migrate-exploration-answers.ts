import { db } from '../src/db';
import { sql } from 'drizzle-orm';

async function migrate() {
  console.log('Migrating legacy exploration answers...');
  // update exploration_answer_versions
  
  // Si fue creado por el sistema o agentId no es nulo, es proposed_by_room.
  // Si fue creado por usuario (agentId es nulo y provenance_type != ai), es answered_by_user.
  // Si es confuso, needs_review.
  
  await db.execute(sql`
    UPDATE exploration_answer_versions
    SET answer_status = 'proposed_by_room'
    WHERE provenance_type = 'ai' OR provenance_agent_id IS NOT NULL;
  `);
  
  await db.execute(sql`
    UPDATE exploration_answer_versions
    SET answer_status = 'answered_by_user'
    WHERE provenance_type = 'human' AND answer_status NOT IN ('agreed_for_exploration', 'discarded', 'needs_review');
  `);
  
  console.log('Done migrating');
}

migrate().catch(console.error);
