# ADR 0001: La aplicación gobierna el estado

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Los LLM son inherentemente probabilísticos y no mantienen un estado consistente por sí mismos, lo cual no es apto para un sistema que requiere trazabilidad determinística y versionado rígido de un guion y sus metadatos.

## Decisión
La aplicación (el sistema de backend y la base de datos) es la única fuente de verdad y quien gobierna el estado. Los agentes de IA únicamente interpretan, analizan y proponen. No pueden mutar el estado sin pasar por la capa de autorización y validación de la aplicación.

## Consecuencias
- Mayor predictibilidad del sistema.
- Es posible auditar cada cambio a una entidad.
- Las interacciones con IA se limitan a "generar JSON de propuestas" en lugar de "actualizar directamente la historia".
