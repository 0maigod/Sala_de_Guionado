# ADR 0008: Estrategia de versionado y revisiones en base de datos

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
El modelo narrativo estructurado (ADR-0002) y la necesidad de trazabilidad determinística (ADR-0001) obligan a versionar granularmente el guion. Existen múltiples estrategias para esto (Event Sourcing, Temporal Tables, Snapshots, Tablas Históricas). Necesitamos definir cómo persiste PostgreSQL estos estados históricos para el MVP.

## Decisión
Se decide utilizar un **modelo append-only de versiones por entidad**, separando la identidad estable de sus versiones.

1. **Separación Identidad vs Versión**:
   - `characters` contiene la identidad estable.
   - `character_versions` contiene cada estado histórico de esa entidad.
   - Igual para `scenes` y `scene_versions`.
2. **Revisiones Globales**:
   - Las versiones históricas siempre apuntan a una revisión contenida en la tabla `revisions`.
   - Una `revision` agrupa todos los cambios confirmados en una transacción.
3. **Estructura de la Revisión**:
   - `id`: UUIDv7
   - `revision_number`: Secuencial dentro del proyecto
   - `parent_revision_id`: Referencia a la revisión anterior
   - `autor`, `motivo`, `fecha`, `estado`
4. **Restricciones Invariantes transversales**:
   - Las revisiones confirmadas son **inmutables** (no se modifican).
   - No se sobrescriben versiones históricas.
   - **No hay branching ni merge** en el MVP (la historia es estrictamente lineal).
   - Restaurar una revisión anterior no reescribe la historia; **restaurar crea una revisión nueva**.
   - No se crea una revisión por cada pulsación de teclado; las operaciones aprobadas se aplican atómicamente al confirmarse.
5. **Decisiones explícitamente diferidas**:
   - *Event Sourcing* queda explícitamente diferido por su complejidad operativa.
   - Los snapshots JSON completos podrán incorporarse posteriormente como caché o checkpoint de lectura, pero **no serán la fuente canónica de verdad**.

## Consecuencias
- El modelo relacional soporta queries directos contra cualquier punto en el tiempo cruzando por `revision_id`.
- Se requiere insertar en dos tablas para crear una entidad nueva (identidad + primera versión).
- El sistema de rollback (restauración) se modela mediante la inserción de nuevas versiones basadas en datos antiguos.
