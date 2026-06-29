# ADR 0009: Formato de propuestas de IA

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Los modelos de IA generarán propuestas para modificar el guion. Es necesario definir un formato estándar de intercambio entre el orquestador de IA (OpenClaw) y la aplicación. Los reemplazos completos de JSON no escalan para guiones grandes, y el JSON Patch (RFC 6902) carece de semántica de dominio (solo habla de índices y rutas).

## Decisión
Se utilizarán **operaciones parciales de dominio, tipadas y validadas mediante JSON Schema**.

1. **Rechazo a JSON Patch**: No utilizar JSON Patch RFC 6902 como contrato principal.
2. **Rechazo a reemplazos completos**: No reemplazar entidades completas salvo operaciones diseñadas para ello expresamente.
3. **Contrato de Propuesta**: Cada conjunto de propuestas incluirá:
   - `schemaVersion`
   - `proposalSetId`
   - `baseRevisionId`
   - Lista de `operaciones`
4. **Contrato de Operación**: Cada operación incluirá:
   - `operationId`, `operationType`
   - `target.entityType`, `target.entityId`
   - `expectedEntityVersionId`
   - `changes`, `rationale`, `evidence`
   - `confidence` (cuando corresponda)
5. **Operaciones Permitidas (Unión discriminada cerrada)**: Ej. `update_character_fact`, `replace_screenplay_block`, `link_character_to_scene`, `link_fact_to_scene`, `archive_entity`.
6. **Almacenamiento**:
   - La respuesta original (cruda) del modelo se guarda en `agent_runs`.
   - Las propuestas normalizadas se almacenan separadamente en `change_proposals` y `proposal_operations`.
7. **Invariantes transversales**:
   - La respuesta cruda del modelo **nunca** se aplicará directamente.
   - Las propuestas se generan contra una revisión base.
   - Las operaciones pueden aprobarse individualmente y se aplican en una única transacción.
   - **Prevención de conflictos**: Si `baseRevisionId` o `expectedEntityVersionId` ya no coinciden con el estado actual, la operación queda en conflicto y **no se aplica silenciosamente**.
   - JSON Patch puede usarse internamente en la interfaz para visualización (diffs), pero no como contrato de API.

## Consecuencias
- La serialización requerida entre la IA y la BD debe mapearse estrictamente a estos tipos.
- Garantiza que los cambios concurrentes no sobrescriban el trabajo humano mediante validación de `expectedEntityVersionId`.
