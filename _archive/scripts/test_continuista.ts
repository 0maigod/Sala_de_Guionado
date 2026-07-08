import { RunAssignedSpecialistUseCase } from './src/modules/ai/application/RunAssignedSpecialistUseCase';
import { randomUUID } from 'crypto';

async function testContinuista() {
  const useCase = new RunAssignedSpecialistUseCase();
  const assignmentId = process.env.CONTINUISTA_ASSIGNMENT_ID;
  const projectId = process.env.PROJECT_ID;

  if (!assignmentId || !projectId) {
    throw new Error('Missing ASSIGNMENT_ID or PROJECT_ID');
  }

  const baseRevisionId = randomUUID();
  const changeRequestId = randomUUID();

  const input = `
ESCENA 4 - EXT. CALLEJÓN - NOCHE

Juan (vestido con un abrigo pesado que no tenía en la escena anterior) corre desesperado. 
Saca un teléfono móvil moderno de su bolsillo, a pesar de que la historia ocurre en 1985.

JUAN
(agitado)
¡Tengo que enviarles el mensaje por WhatsApp!

De repente, un helicóptero aparece de la nada y lo rescata, aunque el callejón es demasiado estrecho.
`;

  console.log('Running CONTINUISTA...');
  try {
    const result = await useCase.execute({
      assignmentId,
      projectId,
      baseRevisionId,
      changeRequestId,
      input,
    });
    console.log('Result payload:', JSON.stringify(result.payload, null, 2));
    console.log('Agent Run ID:', result.agentRunId);
    console.log('Perspective ID:', result.perspectiveId);
  } catch (err: any) {
    console.error('Error executing CONTINUISTA:', err);
  }
}

testContinuista().catch(console.error).then(() => process.exit(0));
