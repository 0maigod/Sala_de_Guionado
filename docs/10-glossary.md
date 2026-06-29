# Glosario

**Propósito**: Unificar el vocabulario narrativo, editorial, técnico y de IA usado en el proyecto.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Narrativa y Guion

- **Canon**: El estado aprobado y validado del proyecto. La única fuente oficial de verdad.
- **Beat**: La unidad narrativa más pequeña de acción o cambio de comportamiento dentro de una escena.
- **Secuencia**: Un conjunto de escenas unidas por una misma idea o tensión dramática.
- **Escaleta**: El esqueleto estructural de la historia compuesto por actos y secuencias.
- **Regla del Mundo (WorldRule)**: Condición inmutable del universo donde ocurre la historia (e.g. "La magia agota la energía vital").

## Técnico y Arquitectura

- **Revisión (Revision)**: Un snapshot inmutable del estado completo (canon) del proyecto en un momento dado en el tiempo.
- **Entidad (Entity)**: Representación de un concepto de dominio con un ID único y ciclo de vida propio (e.g. `Character`, `Location`).
- **Motor de Impacto**: Subsistema encargado de calcular qué entidades se ven afectadas por una propuesta de cambio.

## Inteligencia Artificial

- **Propuesta (Proposal)**: Un conjunto de sugerencias generadas por un agente, en formato estructurado, pendiente de aprobación humana.
- **Inferencia (Inference)**: Deducción realizada por el LLM que no es canon hasta ser verificada.
- **Proveniencia (Provenance)**: El registro del origen de un dato (qué usuario o qué modelo de IA lo creó, y cuándo).

## Preguntas Abiertas

- (Ninguna por el momento)
