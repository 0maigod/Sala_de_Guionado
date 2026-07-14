# Implementation Log

- [2026-07-14] **PR 4A**: Se eliminó `db:push` del código y de los reportes. Se estandarizó el uso del runner de Drizzle oficial (`scripts/run-migrations.ts`) garantizando la idempotencia, uso correcto del journal, y terminación `EXIT_CODE 1` ante errores SQL.
- [2026-07-14] **PR 4A**: Migración base simulada en entorno aislado, backfill idempotente verificado, tests de triggers regenerados y aprobados (100% PASS).
