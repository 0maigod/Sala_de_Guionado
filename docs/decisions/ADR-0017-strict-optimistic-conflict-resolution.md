# ADR 0017: Conflictos optimistas y replanificación estricta

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
En sistemas colaborativos o donde el usuario edita el guion mientras la IA procesa propuestas en background, pueden generarse colisiones. Si el usuario alteró una escena (avanzando a `V2`), la propuesta de la IA basada en `V1` queda desincronizada.

## Decisión
Mantener **rechazo estricto** para conflictos de versión en el MVP. No se intentarán fusiones (merges) automáticas ni asimilaciones forzadas.

1. **Rechazo Estricto**:
   - Si `baseRevisionId` o `expectedEntityVersionId` no coincide (una entidad cambió después de generarse la propuesta), la operación no podrá aplicarse.
   - No implementar: force merge, merge textual automático, interactive rebase, resolución offline-first.
2. **Estados de Obsolescencia**:
   - Una propuesta obsoleta pasará al estado `stale` o `needs_replan`.
3. **Endpoint de Replanificación (`replan`) y Linaje Trazable**:
   - Se agrega el endpoint `POST /proposals/{proposalId}/replan`.
   - Se agrega trazabilidad explícita: `proposal_lineage_id` identifica la cadena de replanificaciones, `proposal_number` es el identificador humano estable, `proposal_version` distingue las replanificaciones, y `supersedes_proposal_id` apunta a la versión inmediatamente anterior (reemplazada).
   - Invariantes de Linaje: Se prohíben ciclos. Una propuesta no puede reemplazarse a sí misma. Deben pertenecer al mismo proyecto (`project_id`). La versión sucesora debe ser mayor.
   - La nueva iteración regenera solo las operaciones afectadas y comienza como `open` o `generating`.
   - Las decisiones humanas anteriores se conservan para auditoría, pero **no se trasladan** como aprobaciones válidas a la nueva versión.
4. **Estados Relacionados**:
   - Propuestas transicionarán a `replanning` mientras OpenClaw regenera, y las versiones antiguas a `superseded`. La propuesta anterior no se sobrescribe.
5. **Diferido**:
   - La futura resolución manual de conflictos offline requerirá un ADR independiente que incluya merge de tres vías y revalidación narrativa.

## Consecuencias
- El sistema protege radicalmente la integridad del trabajo humano; el canon nunca se ensucia con propuestas superpuestas obsoletas.
- Obliga a generar nuevas peticiones a OpenClaw, lo cual puede incrementar costos de inferencia de IA al tener que replanificar.
