# ADR 0014: Secuencias legibles (humanas) con huecos aceptados

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Se decidió usar UUIDv7 para identificar entidades, apoyado por números secuenciales para legibilidad humana (ADR-0010). Implementar secuencias continuas sin huecos (gapless) en PostgreSQL para sistemas concurrentes es un antipatrón conocido que genera cuellos de botella severos por bloqueos de tabla. Además, en el dominio narrativo, el "código" de una escena no debe confundirse con su posición en la historia.

## Decisión
Los huecos (*gaps*) en identificadores humanos **son aceptables**.

1. **Uso de Etiquetas**: Los números humanos son etiquetas de presentación. Pueden existir huecos (por fallos de transacciones o rechazos).
2. **Inmutabilidad de Códigos**: Los números asignados son inmutables. No se renumeran entidades para rellenar huecos. No se reutilizan. La unicidad se da por proyecto y tipo de entidad.
3. **Separación Código vs Orden**:
   - `scene_code`: Identificador estable inmutable (ej. `ESC-012`).
   - `position`: Orden narrativo mutable y versionado. Mover una escena modifica `position`, no `scene_code`.
4. **Manejo de Contadores**:
   - Puede utilizarse una tabla `project_counters` o secuencias nativas actualizadas transaccionalmente. No habrá garantía contractual de continuidad.
   - Para revisiones (`revision_number`) y propuestas (`proposal_number`), la serie es monotónica e inmutable, con huecos permitidos.
5. **Decisiones Posteriores**:
   - La futura numeración de escenas de producción (que inserta sufijos como `12A`, `12B` entre `12` y `13`) queda explícitamente fuera del MVP y requerirá una decisión posterior.

## Consecuencias
- Rendimiento concurrente óptimo en base de datos.
- El usuario verá huecos, lo cual es normal y esperado. No se consideran errores.
- Los clientes web y APIs deben usar `position` para ordenar las escenas, y `scene_code` solo para visualización de la identidad.
