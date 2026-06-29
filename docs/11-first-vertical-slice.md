# 11 - Primer Corte Vertical Funcional

**Estado**: `[accepted]`

## Objetivo
Definir y preparar un primer corte vertical funcional que demuestre el flujo de cambio narrativo controlado, desde la intención del usuario hasta la consolidación atómica del canon histórico.

## Historias de Usuario Principales

1. **Como** guionista, **quiero** crear un proyecto, un personaje con hechos estructurados, y una escena donde aparece dicho personaje, **para** tener una base narrativa en el sistema.
2. **Como** guionista, **quiero** solicitar a la IA que modifique un rasgo vital de un personaje, **para** explorar variaciones narrativas.
3. **Como** sistema, **quiero** detectar en qué escenas interviene dicho rasgo y advertir al usuario mediante un Informe de Impacto.
4. **Como** guionista, **quiero** revisar las propuestas de modificación tanto para el personaje como para la escena, y aprobarlas de forma atómica.
5. **Como** guionista, **quiero** ver la diferencia (diff) entre la revisión anterior y la nueva, y poder restaurar la versión pasada si el cambio no funciona.

## Flujo Principal (Flujo de Cambio Narrativo)

1. **Preparación (Setup)**: El usuario crea Project P1. Crea Character C1 (Ej: "Juan", Fact: "Tiene miedo a las alturas"). Crea Scene S1 donde Juan sube una escalera. Se establece una relación explícita (`scene_character_fact_references`) entre S1 y el Fact de C1. Todo esto bajo `REV-001`.
2. **Solicitud de Cambio (`ChangeRequest`)**: El usuario indica: *"Juan ahora es un alpinista experto"*.
3. **Análisis de Impacto (`ImpactReport`)**: El motor consulta las dependencias directas. Encuentra que S1 depende del Fact afectado. Se advierte al usuario que S1 debe reescribirse o revisarse.
4. **Generación de Propuestas (`ChangeProposal`)**: OpenClaw Gateway es invocado con el `ChangeRequest` y el `ImpactReport`. La IA devuelve una serie de operaciones (JSON validadas contra esquema): `update_character_fact`, `replace_screenplay_block` (para alterar la escalera en S1).
5. **Revisión y Aprobación (`Approval`)**: El usuario revisa en la interfaz (viendo un diff de JSON Patch virtual generado al vuelo). El usuario aprueba el `proposalSetId`.
6. **Aplicación Atómica (`Revision`)**: El backend aplica las operaciones en una única transacción de base de datos. Se inserta una nueva revisión `REV-002` y las nuevas versiones de C1 y S1 vinculadas a `REV-002`.

## Flujos Alternativos

- **Rechazo**: El usuario rechaza la propuesta. El estado queda intacto, la propuesta se marca `rejected`.
- **Aprobación Parcial Válida**: El usuario aprueba solo algunas operaciones que cumplen todos sus requisitos de dependencia (`dependsOn`, `atomicGroupId`). Se genera revisión solo con esas.
- **Aprobación Parcial Inválida (Needs Replan)**: El usuario aprueba operaciones que rompen dependencias o un grupo atómico. La interfaz / backend lo rechaza, marca como `needs_replan` y la IA debe regenerar la porción faltante.
- **Conflicto de Versión**: Mientras la IA pensaba, el usuario alteró C1 manualmente a `REV-002`. La propuesta llega esperando `REV-001`. El sistema detecta que `expectedEntityVersionId` es obsoleto y rechaza silenciosa/explícitamente la aplicación automática.
- **Restauración (Rollback)**: El usuario solicita restaurar `REV-001`. El sistema lee el estado de `REV-001` e inserta una copia de ese estado en una nueva revisión `REV-003`.

## Entidades Involucradas (Recorte MVP)

`Project`, `Character`, `CharacterFact`, `Scene`, `ChangeRequest`, `ImpactReport`, `ChangeProposal`, `ProposalOperation`, `Approval`, `Revision`. 
Adicionalmente las relaciones: `SceneCharacter` y `SceneCharacterFactReference`.

## Comandos y Endpoints Requeridos (Resumen)

- Creación base: `POST /projects`, `POST /projects/{id}/characters`, `POST /projects/{id}/scenes`.
- Vínculos: `POST /projects/{id}/scenes/{id}/characters`.
- Flujo IA: `POST /projects/{id}/change-requests`, `GET /projects/{id}/change-requests/{id}/impact-report`.
- Aprobación: `POST /projects/{id}/proposals/{id}/approve`.
- Restauración: `POST /projects/{id}/revisions/{id}/restore`.

## Eventos
- `ChangeRequestCreated`, `ImpactAnalyzed`, `ProposalGenerated`, `ProposalApproved`, `RevisionCommitted`.

## Invariantes

- Ningún texto propuesto por la IA modifica el estado directo sin validación de dependencias.
- Toda versión creada apunta a una única revisión obligatoria.
- La historia nunca se sobrescribe (append-only).
- Restaurar implica avanzar (crear nueva revisión hacia adelante).
- **Estrictamente Textual**: No se procesa ni almacena binarios/multimedia.
- **Aprobación Parcial Segura**: Un subconjunto de operaciones se aprueba si y solo si es semántica y transaccionalmente válido.

## Riesgos

- El LLM podría proponer operaciones inválidas que el esquema bloquee (se mitigará usando Structured Outputs).
- El usuario podría perder noción de los IDs técnicos (UUIDs vs numéricos legibles).

## Definición de Terminado (DoD) para este Corte
- Existen endpoints funcionales para todo el flujo, incluyendo manejo de `needs_replan` y bloqueos por versión optimista.
- El modelo de datos está migrado en Postgres y las restricciones (FK, UUIDv7, append-only) están probadas mediante integración.
- Se cuenta con test unitarios que comprueban la atómicidad de la aprobación (rollbacks) y el rechazo a cargas multimedia (400 Bad Request).
- El backend cuenta con un endpoint `/validate-selection` (dry-run) que determina la viabilidad de la aprobación antes del commit definitivo.
- Las grandes propuestas están segmentadas usando `proposal_batches` para evitar saturación de memoria.
- Se puede demostrar un end-to-end (por API) del flujo completo, asumiendo e ignorando visualmente los huecos (gaps) en los identificadores humanos.
