import { db } from './src/db';
import { agentRuns } from './src/db/schema/impact';
import { desc } from 'drizzle-orm';

async function fetchLast() {
  const last = await db.query.agentRuns.findFirst({
    orderBy: [desc(agentRuns.createdAt)]
  });
  console.log(last?.rawResponse);
}
fetchLast().catch(console.error).then(() => process.exit(0));
