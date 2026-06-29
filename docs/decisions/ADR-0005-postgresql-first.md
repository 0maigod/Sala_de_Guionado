# ADR 0005: PostgreSQL inicial

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
El dominio modela entidades y sus relaciones. Aunque una base de datos de grafos (e.g. Neo4j) es tentadora para relaciones altamente conectadas, introduce complejidad cognitiva y operacional inmediata.

## Decisión
Se utilizará PostgreSQL como opción inicial para modelar las entidades relacionales y JSONB para campos dinámicos. No se introducirá una base de datos de grafos hasta que haya métricas reales que demuestren una necesidad de rendimiento ineludible en el recorrido del modelo narrativo.

## Consecuencias
- Uso de tecnología conocida y ampliamente soportada.
- Las consultas recursivas o profundas requerirán CTEs (Common Table Expressions) y deben ser monitorizadas en cuanto a rendimiento.
