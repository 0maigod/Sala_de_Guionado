# Sala de Guionistas — Bootstrap obligatorio

Antes de planificar, editar archivos o ejecutar comandos:

1. Lee `AGENTS.md`.
2. Lee `SKILL.md`.
3. Lee `PROJECT_CONTEXT.md`.
4. Si existe, lee:
   - `docs/memory/index.md`
   - `docs/memory/current-state.md`
   - `docs/memory/system-invariants.md`
5. Consulta los documentos de dominio y ADR relacionados con la tarea.
6. Contrasta toda afirmación con código, migraciones y tests reales.

`AGENTS.md` contiene las reglas operativas del repositorio.

`SKILL.md` contiene las reglas obligatorias de arquitectura y dominio.

`PROJECT_CONTEXT.md` contiene las reglas normativas y fundacionales.

`docs/memory/` contiene el estado operativo verificable, no una fuente
normativa independiente.

No resuelvas silenciosamente contradicciones entre código, ADR y
documentación. Regístralas como `[open-question]` o `needs_review`.

No modifiques el comportamiento funcional de la aplicación durante una tarea
exclusivamente documental sin autorización expresa.

Antes de realizar cambios amplios:

- presenta un plan;
- enumera archivos afectados;
- indica verificaciones previstas;
- espera aprobación.

Después de una implementación:

- ejecuta las verificaciones aplicables;
- actualiza únicamente la memoria afectada;
- agrega una entrada append-only al registro de implementación;
- informa exactamente qué documentación cambió.