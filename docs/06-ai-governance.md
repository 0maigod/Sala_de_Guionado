# Gobernanza de Inteligencia Artificial

**Propósito**: Definir roles de agentes, permisos, proveniencia, prompts, evaluaciones y separación entre canon y propuestas.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Roles y Permisos de Agentes Iniciales

| Nombre del Agente | Responsabilidad | Permisos de Escritura |
|---|---|---|
| **NarrativeArchitect** | Estructura, causalidad, actos, secuencias, beats y arcos. | `proposals_only` |
| **Screenwriter** | Escenas, acciones, diálogos y alternativas narrativas. | `proposals_only` |
| **ContinuityEditor** | Cronología, contradicciones, reglas del mundo, información revelada, objetos y relaciones. | `warnings_and_proposals_only` |
| **ScriptEditor** | Ritmo, claridad, redundancia, tono y consistencia. | `comments_and_proposals_only` |

## Estrategia de Orquestación

De acuerdo al [ADR-0007](../decisions/ADR-0007-ai-providers-models-orchestration.md), la orquestación y selección de modelos es responsabilidad de OpenClaw Gateway. La aplicación solicitará *perfiles de capacidad* mediante la interfaz `AiOrchestrator` y OpenClaw resolverá los proveedores primarios o fallbacks (alojados o locales).

## Separación de Canon y Propuestas

- **El Canon es humano**: Ninguna salida generada por un modelo de IA se convierte en parte del canon estructural o del guion sin aprobación explícita de un usuario humano con los permisos adecuados.
- **Trazabilidad (Proveniencia)**: Todo dato o texto propuesto por la IA debe llevar registrado el modelo que lo generó y el contexto bajo el cual fue inferido.

## Evaluación de Agentes

Los agentes y sus prompts se evaluarán utilizando casos de prueba determinísticos y métricas de calidad. Ver [Plantilla de Evaluación](../templates/agent-evaluation-case.md).

## Preguntas Abiertas

- `[open-question]` **Políticas de Privacidad**: ¿Cuál será la política exacta de retención y uso de datos por parte de los proveedores de IA que usemos?
