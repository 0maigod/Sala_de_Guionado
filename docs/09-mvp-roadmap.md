# Roadmap del MVP

**Propósito**: Definir las fases, entregables, riesgos, criterios de salida y backlog inicial.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Fases del MVP

### Fase 1: Fundaciones y Documentación (Actual)
- **Objetivo**: Establecer la arquitectura documental, el canon conceptual, los esquemas de datos y los contratos de IA.
- **Entregables**: Estructura de documentos markdown, diagramas Mermaid, ADRs iniciales, definición de invariantes.

### Fase 2: Motor de Dominio Core
- **Objetivo**: Implementar la base de datos (PostgreSQL), entidades estructurales (Personaje, Escena, Regla) y versionado sin IA.
- **Entregables**: API REST/GraphQL de dominio, esquema de BD, tests de transacciones atómicas.

### Fase 3A: Motor de Impacto e Integración Local (Ollama)
- **Objetivo**: Validar el motor determinístico, contratos estructurados (Zod), auditoría (AgentRuns) y gobernanza conectando directamente a una instancia local de Ollama.
- **Entregables**: Esquema de BD para impactos y propuestas operacionales, adaptadores `AiOrchestrator` (Mock y Ollama), validación de transacciones y Dry-Runs.

### Fase 3B: Orquestación Distribuida (OpenClaw Gateway)
- **Objetivo**: Delegar el enrutamiento de modelos, fallback y agentes autónomos concurrentes al Gateway.
- **Entregables**: Adaptador `OpenClawAiOrchestrator`, roles independientes, evaluación de métricas de calidad.

### Fase 4: Experiencia de Usuario (Frontend)
- **Objetivo**: Interfaz para que el guionista interactúe con el canon, previsualice y apruebe cambios.
- **Entregables**: Aplicación web SPA, panel de propuestas, visualizador de revisiones.

## Riesgos Identificados

- **Sobrecosto de LLM**: El análisis profundo de impactos semánticos puede resultar en exceso de consumo de tokens.
- **Alucinaciones estructurales**: Los LLMs pueden proponer cambios que violen invariantes lógicas.
- **Fricción de uso**: Obligar a aprobar cada cambio puede resultar lento para el guionista.

## Preguntas Abiertas

- `[open-question]` **Prioridad de Entrega**: ¿El frontend debe desarrollarse en paralelo con la Fase 2 o secuencialmente en la Fase 4?
