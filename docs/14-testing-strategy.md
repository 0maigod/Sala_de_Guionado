# 14 - Estrategia de Pruebas (MVP)

**Estado**: `[accepted]`

## 1. Pruebas Unitarias
- **Validación de Esquemas (JSON Schema)**: Comprobar que cualquier payload simulado de OpenClaw Gateway es estrictamente rechazado si carece de `expectedEntityVersionId` o envía un `operationType` desconocido.
- **Modelos de Dominio**: Verificar la generación correcta de identificadores UUIDv7 ordenados temporalmente.

## 2. Pruebas de Invariantes
- **Atómicidad**: Comprobar que un conjunto de operaciones en un `proposalSetId` se aplica enteramente.
- **Inmutabilidad**: Comprobar mediante triggers o aserciones que un test falla si intenta ejecutar `UPDATE` sobre las tablas de `_versions` o `revisions`. (Solo se permite `INSERT`).

## 3. Pruebas de Integración y Casos Específicos
- **Conflicto de Versión (Optimistic Locking)**: 
  - *Setup*: Generar un `ChangeProposal` contra `baseRevisionId=REV-1` y `expectedEntityVersionId=V1`.
  - *Acción*: Modificar manualmente la entidad objetivo, avanzando a `V2`.
  - *Prueba*: Intentar aprobar el `ChangeProposal`. El endpoint debe rechazar con `409 Conflict`.
- **Casos de Rollback (Restauración)**:
  - *Prueba*: Restaurar `REV-1` estando en `REV-2` debe generar `REV-3`. El contenido consultado en `REV-3` debe ser exactamente igual al de `REV-1`, pero sus metadata de creación deben indicar `REV-3`.
- **Referencias Sugeridas (AI)**:
  - Al recibir una dependencia sugerida, asegurar que su estado inicial sea `suggested` y no rompa la compilación del renderizado final del guion.
- **Paginación y Batches**:
  - *Prueba*: Generar una propuesta masiva particionada en múltiples batches. Asegurar que las dependencias entre una operación en la página 1 y otra en la página 3 se validen correctamente en el servidor al intentar aprobar.
  - *Prueba*: Fallo y reintento de un batch aislado. El fallo de `Batch 2` no corrompe `Batch 1`, y regenerar `Batch 2` permite completar la propuesta.
- **Validación de Selección (Dry-Run y Aprobación)**:
  - *Prueba*: Ejecutar dry-run con una dependencia faltante. Debe marcar `valid: false` e indicar qué dependencias faltan.
  - *Prueba*: Ejecutar dry-run con un grupo atómico incompleto. Debe bloquear la ejecución.
  - *Prueba*: Cambio entre dry-run y aplicación. Ejecutar dry-run válido, luego alterar el canon (generar versión conflictiva), y finalmente llamar al endpoint de aprobación definitiva. La aplicación debe fallar.
  - *Prueba Validación Payload*: Enviar `approvedOperationIds` con un UUID duplicado; enviar un UUID que esté en ambos arreglos (aprobado y rechazado simultáneamente); enviar un UUID inexistente o de otra propuesta. Todo debe retornar HTTP 400 Bad Request.
  - *Prueba Límite Payload*: Enviar una selección masiva que supere el límite configurado; el backend debe devolver explícitamente HTTP 413 `PROPOSAL_SELECTION_TOO_LARGE`.
- **Conflictos Optimistas y Linaje de Replanificación**:
  - *Prueba*: Rechazo de force merge. Al enviar una propuesta con un `expectedEntityVersionId` obsoleto, se rechaza rígidamente. No existe force-merge.
  - *Prueba*: Propuesta obsoleta (`stale`). Si ocurre un conflicto de versión, el estado de la propuesta transiciona a `stale`.
  - *Prueba Linaje*: Invocar `replan` sobre una propuesta `PROP-014 v1`. Debe crearse `PROP-014 v2` con el mismo `proposal_lineage_id`, apuntando a la `v1` vía `supersedes_proposal_id`.
  - *Prueba Ciclos y Bifurcaciones*: Intentar que dos sucesoras diferentes apunten al mismo `supersedes_proposal_id` (violación de restricción UNIQUE); intentar que una propuesta se reemplace a sí misma. Deben fallar por restricciones SQL.
  - *Prueba Cross-Project*: Intentar que el `supersedes_proposal_id` de un `Project A` apunte a una propuesta del `Project B`. Debe rechazar.
  - *Prueba Rollback Sucesora*: Inducir un error durante la creación de la `v2`. La base de datos no debe dejar a la `v1` en estado `superseded` si la `v2` falla en guardarse.
- **Aprobación Parcial Válida**:
  - *Prueba*: Aprobar un subconjunto de operaciones que satisfaga `dependsOn` y no viole el `atomicGroupId`. Debe generar una nueva revisión solo con las operaciones aprobadas.
- **Aprobación Inválida (Grupo Atómico Incompleto)**:
  - *Prueba*: Intentar aprobar 1 de 2 operaciones que comparten el mismo `atomicGroupId`. Debe rechazar y marcar la propuesta como `needs_replan`.
- **Rechazo de una Operación Requerida**:
  - *Prueba*: Rechazar una operación marcada como `required`. El `ChangeProposal` debe pasar a `needs_replan` y desencadenar regeneración parcial.
- **Rollback Transaccional**:
  - *Prueba*: Inducir un fallo (ej. restricción de base de datos) a mitad de la aplicación de un subconjunto aprobado. Verificar que la base de datos revierte enteramente los cambios parciales (no quedan entidades huérfanas en el `ChangeProposal`).
- **Huecos en Secuencias (Gaps)**:
  - *Prueba*: Abortar una transacción de creación de escena. Crear otra escena. Comprobar que `scene_code` incrementa (ej. ESC-002, saltando ESC-001) y esto se considera válido sin afectar la visualización.
- **Reordenamiento vs Scene Code**:
  - *Prueba*: Cambiar la posición de ESC-005 para que vaya antes de ESC-002. Comprobar que su `position` se actualiza en `scene_versions` pero su identificador estable humano permanece como ESC-005.

## 4. Pruebas End-to-End (E2E)
- Ejecutar un recorrido headless emulando al guionista:
  1. Crear proyecto.
  2. Crear personaje y escena (se generan IDs).
  3. Emitir petición de cambio mockeando la respuesta de la IA.
  4. Revisar impacto.
  5. Aprobar cambios.
  6. Verificar que al consultar la escena y el personaje devuelvan el estado actualizado.
- **Restricción de Multimedia en MVP**:
  - Los E2E validarán *únicamente* la entrada y salida de datos de texto. Cualquier intento de inyección de binarios en el body (simulando, por ejemplo, carga de imágenes de personaje) deberá ser rechazado con 400 Bad Request por el validador del contrato.

## 5. Conjunto Narrativo de Prueba
Se mantendrá un JSON seed determinístico "La Herencia Maldita", con 5 personajes y 10 escenas, diseñado explícitamente para tener dependencias cruzadas (ej. un personaje tiene un secreto que se revela en la escena 8). Esto permitirá ejecutar regresiones sobre el Informe de Impacto.

## 6. Casos de Permisos
- Usuarios externos (Roles de Lector) no deben poder emitir un `POST /proposals/{id}/approve`.
- Debe probarse la separación lógica tenant-based (un usuario no puede consultar `revisions` de un proyecto que no le pertenece).

## 7. Futuras Evaluaciones de IA
- No automatizables por unit tests, se evaluarán con una pipeline de CI/CD que utilice LLM-as-a-Judge para medir si los cambios a `replace_screenplay_block` respetan el tono original y no alucinan detalles estructurales.
