# ADR 0015: Paginación y fragmentación de propuestas (Proposal Batches)

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Las propuestas generadas por IA pueden abarcar cientos de operaciones si el alcance del cambio es muy grande (ej. reescritura de un acto completo). OpenClaw Gateway puede tener límites de payload para enviar o procesar información. El dominio no debe depender de estos límites de infraestructura para asegurar la atomicidad y el transporte.

## Decisión
Las propuestas extensas deberán generarse por fragmentos narrativos (`ProposalBatch`) y sus operaciones deberán consultarse de forma paginada.

1. **Agrupación por Batch (`ProposalBatch`)**:
   - Cada batch representará un alcance definido: una escena, un grupo de escenas, una secuencia, un análisis transversal, etc.
   - Campos mínimos: `id`, `proposalId`, `sequenceNumber`, `scopeType`, `scopeEntityId`, `status`, `operationCount`, `agentRunId`, `generatedAt`.
2. **Independencia del Batch**:
   - Un `ChangeProposal` puede contener múltiples batches.
   - Un fallo en un batch no obliga a regenerar toda la propuesta.
   - Las operaciones siguen perteneciendo a una única propuesta global.
3. **Paginación y Dependencias Cruzadas**:
   - Las dependencias (`dependsOn`, `conflictsWith`) pueden cruzar batches.
   - El servidor **debe validar dependencias** aunque las operaciones radiquen en páginas distintas.
   - La paginación **no modifica las reglas de atomicidad** ni coherencia. Todas las operaciones de un grupo atómico se evalúan juntas.
4. **Respuesta de Endpoints (Ver ADR-0009 y Docs de API)**:
   - `GET /proposals/{proposalId}` devolverá un **resumen** (cantidad total, por estado, batches, grupos atómicos, conflictos) pero no las operaciones embebidas.
   - `GET /proposals/{proposalId}/operations` utilizará **paginación por cursor** y filtros (por status, atomicGroupId, batchId, sceneId, operationType), con límites predeterminados de 50 a 100 operaciones por página.
5. **Configuración de Infraestructura**:
   - La fragmentación de cientos de operaciones elimina la necesidad de respuestas gigantes de IA, dejando los límites de OpenClaw como configuración infraestructural y no como regla de dominio.

## Consecuencias
- El frontend debe diseñar una interfaz que cargue operaciones de manera asíncrona o paginada, probablemente priorizando la navegación por escenas o batches.
- La validación transaccional se mantiene a nivel de backend, ya que tiene acceso a toda la colección de operaciones sin límite de paginación.
