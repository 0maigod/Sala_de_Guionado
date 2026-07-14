import postgres from 'postgres';
import { v4 as uuidv4 } from 'uuid';

const client = postgres('postgresql://sala_user:sala_password@localhost:5432/sala_db');

async function seed() {
  const p1 = uuidv4();
  const p2 = uuidv4();
  const c1 = uuidv4();
  const c2 = uuidv4();
  const user1 = uuidv4();
  
  await client`DELETE FROM users WHERE email = 'fixture@example.com'`;
  await client`INSERT INTO users (id, email) VALUES (${user1}, 'fixture@example.com')`;
  await client`INSERT INTO projects (id, name) VALUES (${p1}, 'Legacy Project 1')`;
  await client`INSERT INTO projects (id, name) VALUES (${p2}, 'Legacy Project 2')`;
  
  await client`INSERT INTO characters (id, project_id) VALUES (${c1}, ${p1})`;
  await client`INSERT INTO characters (id, project_id) VALUES (${c2}, ${p2})`;
  
  const rev1 = uuidv4();
  const rev2 = uuidv4();
  await client`INSERT INTO revisions (id, project_id, author_id, revision_number, reason) VALUES (${rev1}, ${p1}, ${user1}, 1, 'Rev 1')`;
  await client`INSERT INTO revisions (id, project_id, author_id, revision_number, reason) VALUES (${rev2}, ${p1}, ${user1}, 2, 'Rev 2')`;
  
  // Fact with 1 version
  const f1 = uuidv4();
  await client`INSERT INTO character_facts (id, character_id) VALUES (${f1}, ${c1})`;
  const v1 = uuidv4();
  await client`INSERT INTO character_fact_versions (id, fact_id, revision_id, fact_text) VALUES (${v1}, ${f1}, ${rev1}, 'Fact 1')`;
  
  // Fact with multiple versions in distinct revisions
  const f2 = uuidv4();
  await client`INSERT INTO character_facts (id, character_id) VALUES (${f2}, ${c1})`;
  const v2 = uuidv4();
  await client`INSERT INTO character_fact_versions (id, fact_id, revision_id, fact_text) VALUES (${v2}, ${f2}, ${rev1}, 'Fact 2 v1')`;
  const v3 = uuidv4();
  await client`INSERT INTO character_fact_versions (id, fact_id, revision_id, fact_text) VALUES (${v3}, ${f2}, ${rev2}, 'Fact 2 v2')`;
  
  // Fact without versions (orphan)
  const f3 = uuidv4();
  await client`INSERT INTO character_facts (id, character_id) VALUES (${f3}, ${c1})`;
  
  console.log('Seeded legacy fixtures into sala_db');
  await client.end();
}

seed().catch(console.error);
