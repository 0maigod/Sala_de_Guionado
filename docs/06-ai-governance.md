# Gobernanza de Inteligencia Artificial

**Propósito**: Definir roles de agentes, permisos, proveniencia, prompts, evaluaciones y separación entre canon y propuestas.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Roles y Permisos de Agentes Iniciales

| Nombre del Agente | Responsabilidad | Permisos de Escritura |
|---|---|---|
| **NarrativeArchitect** | Estructura, causalidad, actos, secuencias, beats y arcos. | `proposals_only` |
| **Screenwriter** | `[DEPRECATED]` Agente antiguo de generación directa. Reemplazado por VONCLO. | `none` |
| **ContinuityEditor** | Cronología, contradicciones, reglas del mundo, información revelada, objetos y relaciones. | `warnings_and_proposals_only` |
| **ScriptEditor** | Ritmo, claridad, redundancia, tono y consistencia. | `comments_and_proposals_only` |
| **VONCLO (Showrunner)** | Decisión editorial final, síntesis de perspectivas, generación de artefactos narrativos y resolución de tensiones. Es la **única autoridad de IA** para producir salidas narrativas (ver ADR-0019). | `proposals_and_final_artifacts` |

## Gobernanza Narrativa y Aislamiento de Perspectivas

Según el [ADR-0019](../decisions/ADR-0019-narrative-governance-and-showrunner-authority.md), la inteligencia de la sala no es producto de consensos ni promedios entre agentes. La dinámica se basa en perspectivas aisladas consolidadas mecánicamente y resueltas por un *Showrunner*.
- **Agentes en aislamiento**: Los agentes especialistas generan sus perspectivas narrativas sin leerse entre sí. Se favorece la diversidad y no se eliminan posturas minoritarias.
- **Sin consenso artificial**: La aplicación no promedia ni vota mecánicamente las respuestas.
- **Autoridad de VONCLO**: Solo VONCLO evalúa las contradicciones y toma la dirección editorial requerida para generar el borrador o propuesta de salida, basándose en principios narrativos.

## Estrategia de Orquestación

De acuerdo al [ADR-0007](../decisions/ADR-0007-ai-providers-models-orchestration.md) y al [ADR-0019](../decisions/ADR-0019-narrative-governance-and-showrunner-authority.md), la orquestación, evaluación y control de calidad recaen estrictamente en la aplicación (`ApplicationMultiAgentCoordinator`), y no en el ejecutor base ni en gateways externos como OpenClaw (quienes son meros ejecutores intercambiables).

- **Concurrencia y Fallbacks**: El coordinador controla la ejecución paralela (`AI_MAX_CONCURRENCY`), repara respuestas JSON inválidas automáticamente y activa fallbacks mediante el `ModelProfileRegistry` configurado.
- **Abstracción**: La infraestructura provee implementaciones simples del `AgentExecutor` (ej. `OllamaAgentExecutor`), mientras el dominio retiene toda la inteligencia sobre el ruteo de perfiles y políticas de error.

## Separación de Canon y Propuestas

- **El Canon es humano**: Ninguna salida generada por un modelo de IA se convierte en parte del canon estructural o del guion sin aprobación explícita de un usuario humano con los permisos adecuados.
- **Trazabilidad (Proveniencia)**: Todo dato o texto propuesto por la IA debe llevar registrado el modelo que lo generó y el contexto bajo el cual fue inferido.

## Evaluación de Agentes

Los agentes y sus prompts se evaluarán utilizando casos de prueba determinísticos y métricas de calidad. Ver [Plantilla de Evaluación](../templates/agent-evaluation-case.md).

## Preguntas Abiertas

- `[open-question]` **Políticas de Privacidad**: ¿Cuál será la política exacta de retención y uso de datos por parte de los proveedores de IA que usemos?
