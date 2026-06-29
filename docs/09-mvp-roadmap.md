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

### Fase 3: Integración de Motor de Impacto e IA
- **Objetivo**: Conectar los agentes para generar propuestas e informes de impacto de forma controlada.
- **Entregables**: Adaptadores de IA, validación de schemas JSON, generación de `ImpactReport`.

### Fase 4: Experiencia de Usuario (Frontend)
- **Objetivo**: Interfaz para que el guionista interactúe con el canon, previsualice y apruebe cambios.
- **Entregables**: Aplicación web SPA, panel de propuestas, visualizador de revisiones.

## Riesgos Identificados

- **Sobrecosto de LLM**: El análisis profundo de impactos semánticos puede resultar en exceso de consumo de tokens.
- **Alucinaciones estructurales**: Los LLMs pueden proponer cambios que violen invariantes lógicas.
- **Fricción de uso**: Obligar a aprobar cada cambio puede resultar lento para el guionista.

## Preguntas Abiertas

- `[open-question]` **Prioridad de Entrega**: ¿El frontend debe desarrollarse en paralelo con la Fase 2 o secuencialmente en la Fase 4?
