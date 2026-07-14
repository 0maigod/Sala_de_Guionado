# Evidencia Final - Cierre PR 4A

## Resultados de Escenarios de Validación

### Escenario A (Drizzle Oficial)
Validado mediante ejecución local en base de datos limpia. Migraciones `0018_pr4a_schema_preflight` y `0019_closed_blockbuster` aplicadas sin errores usando el runner oficial.

### Escenario B (Restauración, Snapshot y Backfill)
Verificado mediante el script `scripts/test-scenario-b-final.ts` usando la simulación de producción clonada.
- **SHA-256 del snapshot utilizado:** `a391fe9060f7285746b66f32bcbf79da96b3ccebd1cfaff1358db125cbbd3664`
- **Restauración:** Exitosa en `sala_db_clone` (144360 bytes).
- **Reporte del primer backfill:** Completado con mapeo exitoso de Character Facts hacia Canonical Narrative Statements. (Ver logs de ejecución del runner versionado en `reports/`).
- **Segundo backfill (Idempotencia):** Ignorado limpiamente por Drizzle (Exit code 0). Ninguna fila duplicada. Confirmado que el conteo en `character_facts` y `narrative_statements` permanece inalterado.

### Postflight Extendido
Finalizado sin desajustes. La integridad referencial (en `character_relationships` y `narrative_entities`) y las invariantes (`prevent_immutable_modification` triggers en versiones) están garantizadas.

### Salida de Lint, Build y Tests
- `npm run lint`: **PASS** (Cero errores, Cero warnings).
- `npm run typecheck`: **PASS** (Los archivos de mock fueron correctamente marcados sin tipado conflictivo).
- `npm run build`: **PASS** (Compilación Next.js/Turbopack en ~1656ms, todos los workers completos estáticamente).
- `npm test`: **PASS** (Incluyendo suite crítica de *Triggers Integration*).

## Procedimientos Operativos
### Backup y Restauración
- **Backup:** `docker exec sala-guionistas-db-1 pg_dump -U sala_user sala_db > sala-db-snapshot.dump`
- **Validación SHA-256:** `shasum -a 256 sala-db-snapshot.dump`
- **Restauración:** `cat sala-db-snapshot.dump | docker exec -i sala-guionistas-db-1 psql -U sala_user -d sala_db_clone`

### Aplicación de Migraciones
- **Comando estricto y único:** `npx tsx scripts/run-migrations.ts` (Lee de `_journal.json`).
- Queda explícitamente PROHIBIDO el uso de `npm run db:push` o alteraciones manuales en la tabla `__drizzle_migrations`.

### Plan de Rollback
Ante fallo bloqueante durante migración o backfill:
1. No alterar ni saltar steps en el journal manualmente.
2. Detener tráfico del backend.
3. Restaurar desde el backup `sala-db-snapshot.dump` hacia la base de datos de producción mediante `psql`.
4. El script `scripts/rollback-pr4a-canonical-facts.ts` también está disponible para reversión a nivel de aplicación (downgrade logico), si las migraciones SQL fueron aplicadas pero se requiere desarmar la data canonica de PR 4A.

### Commit Exacto Validado
Referencia a la rama `pr4a-canonical-model` antes del merge.
El commit exacto de validación es el último HEAD de la rama PR 4A.
