import { db } from './src/db';
import { SyncOpenClawAgentCatalogUseCase } from './src/modules/ai/application/SyncOpenClawAgentCatalogUseCase';

async function run() {
  const useCase = new SyncOpenClawAgentCatalogUseCase();
  const result = await useCase.execute();
  console.log(JSON.stringify(result, null, 2));
}
run().catch(console.error).then(() => process.exit(0));
