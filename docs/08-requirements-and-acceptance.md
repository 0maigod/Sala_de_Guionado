# Requisitos y Criterios de Aceptación

**Propósito**: Definir requisitos funcionales y no funcionales vinculados con pruebas de aceptación y métricas.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Casos de Prueba Críticos (Test Scenarios)

El sistema debe superar los siguientes escenarios de prueba (regresión y continuidad):

- Cambiar la edad de un personaje.
- Cambiar la profesión de un personaje.
- Eliminar o archivar un personaje.
- Eliminar una escena.
- Mover un acontecimiento en la cronología.
- Adelantar la revelación de un secreto.
- Cambiar una regla del mundo.
- Alterar una relación entre personajes.
- Modificar un objeto narrativo importante.
- Aplicar parcialmente propuestas aprobadas.
- Fallar intencionalmente durante una aplicación y comprobar el rollback.
- Intentar una modificación canónica sin permisos.
- Cambiar de modelo de IA (e.g. de GPT a Claude o Gemini) y comparar resultados.

## Métricas de Éxito Iniciales

| Métrica | Definición | Objetivo Inicial |
|---|---|---|
| `impact_recall_on_curated_cases` | Porcentaje de impactos conocidos detectados en un conjunto de casos de prueba. | `>= 85%` |
| `unauthorized_canon_mutations` | Cantidad de modificaciones canónicas sin aprobación válida. | `0` |
| `revision_recoverability` | Porcentaje de revisiones que pueden reconstruirse o restaurarse. | `100%` |
| `proposal_acceptance_rate` | Porcentaje de propuestas de IA aceptadas con y sin edición. | Medir (no optimizar todavía) |
| `time_to_impact_report` | Tiempo desde una solicitud de cambio hasta obtener el informe de impacto. | Definir tras pruebas reales |

## Preguntas Abiertas

- `[open-question]` **Métricas Adicionales**: ¿Será necesario incluir métricas específicas de coste por inferencia en esta fase?
