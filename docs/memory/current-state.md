# Current State

- Estado: `current`
- Ultima actualización: PR 4A

## Arquitectura y Base de Datos
- Las migraciones utilizan el runner oficial de `drizzle-orm/postgres-js/migrator` (`scripts/run-migrations.ts`).
- Se ha deprecado por completo el uso de `db:push` en favor de migraciones versionadas y controladas.
- La migración `0018_pr4a_schema_preflight` contiene la validación y reconciliación obligatoria de esquema heredado.
- La migración `0019_closed_blockbuster` contiene los cambios estructurales correspondientes al Canonical Model (PR 4A), incluyendo triggers de inmutabilidad (append-only) para entidades clave.
- Integridad estructural garantizada para `character_relationships` (`chk_rel_order`, `relationship_kind` retirado, herencia con `narrative_entities`).

## Tests y Validaciones
- Suite de pruebas de triggers en `src/tests/integration/triggers.test.ts` verificada con éxito (PASS). Garantizan que `narrative_statement_versions`, `character_relationship_versions`, `project_principle_versions`, y `open_question_versions` rechazan operaciones `UPDATE` y `DELETE`.
- Script de Backfill y Validaciones (`scripts/test-scenario-b-final.ts`) verificado con éxito en base de datos productiva clonada con control de hash SHA-256 (Escenario B).
