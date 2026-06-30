import { db } from './src/db';
import { CreateProjectUseCase } from './src/modules/core/application/CreateProjectUseCase';
import { users, projects } from './src/db/schema';
import { eq } from 'drizzle-orm';

async function run() {
  const [u] = await db.insert(users).values({ email: `test_${Date.now()}@test.com` }).returning();
  const uc = new CreateProjectUseCase();
  const res = await uc.execute({ name: 'Test', authorId: u.id });
  
  const [project] = await db.select().from(projects).where(eq(projects.id, res.project.id));
  console.log(project);
  process.exit(0);
}
run().catch(console.error);
