# ADR 0011: Rastreo de dependencias directas

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Para que el motor de impacto determine qué escenas se ven afectadas cuando un hecho de un personaje cambia, se requiere rastrear las referencias cruzadas del guion de manera confiable.

## Decisión
Se utilizarán **relaciones explícitas y tipadas con Foreign Keys** (PostgreSQL), postergando explícitamente bases de grafos o tablas polimórficas genéricas.

1. **Tablas Mínimas para el MVP**:
   - `scene_characters` (Personajes presentes en la escena).
   - `scene_character_fact_references` (Hechos específicos referenciados dentro de la escena).
2. **Estructura de las Relaciones**:
   Estas tablas de unión registrarán:
   - Las entidades relacionadas.
   - Revisión de origen.
   - Tipo de referencia (enum).
   - Evidencia (fragmento de texto) cuando corresponda.
   - Proveniencia.
   - Estado de la relación.
3. **Proveniencia y Estado**:
   - Valores de proveniencia: `manual`, `programmatic`, `imported`, `ai`.
   - Estados: `suggested`, `confirmed`, `rejected`, `invalidated`.
4. **Invariantes transversales**:
   - Las referencias detectadas exclusivamente por IA **deberán comenzar como `suggested`**.
   - El informe de impacto diferenciará dependencias directas `confirmed` de referencias semánticas `suggested`.
   - Las relaciones **confirmadas son canónicas**; las sugeridas por IA no lo son (esperan validación humana).
5. **Decisiones explícitamente diferidas**:
   - No implementar una base de grafos ni una tabla polimórfica genérica como fuente canónica en el MVP.
   - Eventual optimización de recorridos (ej. `dependency_edges`) debe derivarse de estas relaciones tipadas y referencias confirmadas, no sustituirlas.

## Consecuencias
- Las queries SQL son simples JOINs estándar sobre tipos definidos.
- Las tablas de unión aumentan en complejidad al agregarles atributos de estado y proveniencia, pero garantizan un historial trazable de quién o qué sugirió la conexión.
