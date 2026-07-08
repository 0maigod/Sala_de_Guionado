import { db } from './src/db';
import { showrunnerRuns } from './src/db/schema';
import { desc } from 'drizzle-orm';

async function run() {
  const runs = await db.query.showrunnerRuns.findMany({
    orderBy: [desc(showrunnerRuns.startedAt)],
    limit: 1
  });
  console.log("RAW OUTPUT:");
  console.log(runs[0]?.rawOutput);
  process.exit(0);
}
run().catch(console.error);
