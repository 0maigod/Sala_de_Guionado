# Arquitectura del Sistema

**Propósito**: Describir componentes, límites, flujos, almacenamiento e integraciones.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Principios Arquitectónicos

- **Fuente de Verdad**: Base de datos de la aplicación. El guion renderizado no es la única fuente de verdad, se sincroniza desde entidades narrativas.
- **Punto de Partida Recomendado**: Monolito modular con límites de dominio claros. Postergando microservicios.
- **Base de Datos**: PostgreSQL como opción inicial. No usar grafos hasta demostrar necesidad real.
- **Stack Tecnológico**: [Propuesto en ADR-0006](decisions/ADR-0006-core-technology-stack.md) el uso de TypeScript Full-stack.
- **Integración de IA**: [Propuesto en ADR-0007](decisions/ADR-0007-ai-providers-models-orchestration.md), la aplicación es agnóstica de proveedores; solicita *perfiles de capacidad* mediante la interfaz `AiOrchestrator`. OpenClaw Gateway se encarga de resolver modelos, fallbacks y orquestar agentes.

## Diagrama Lógico de Arquitectura (Mermaid)

```mermaid
flowchart TD
    Client[Cliente Web / Frontend] --> API[API Gateway]
    
    subgraph Monolito Modular
        API --> Auth[Módulo de Seguridad]
        API --> NarrativeDomain[Dominio Narrativo]
        API --> ChangeEngine[Motor de Impacto de Cambios]
        
        NarrativeDomain --> Validation[Validadores de Dominio]
        ChangeEngine --> Validation
        
        ChangeEngine --> AiOrchestrator[Interfaz AiOrchestrator]
    end
    
    AiOrchestrator --> OpenClaw[OpenClaw Gateway]
    OpenClaw --> LLMs[Modelos Locales y en la Nube]
    
    NarrativeDomain --> DB[(PostgreSQL)]
    ChangeEngine --> DB
```

## Dependencias y Estrategia

El sistema utiliza varias estrategias para el rastreo y validación de dependencias:
- Relaciones explícitas persistidas en base de datos.
- Validadores programáticos de reglas narrativas.
- Índice de búsqueda textual.
- Búsqueda semántica para referencias indirectas.
- Análisis de impacto provisto por los Agentes de IA.

## Preguntas Abiertas

- `[open-question]` **Hosting**: ¿Dónde y cómo se desplegará la aplicación (AWS, Vercel, GCP, etc.)?
- `[open-question]` **Autenticación**: ¿Cuál será la estrategia o proveedor de autenticación?
- `[open-question]` **Librería visual**: ¿Qué sistema de diseño o componentes UI se utilizará?
- `[open-question]` **Sistema de colas**: ¿Cómo se gestionarán las tareas asíncronas?
- `[open-question]` **Proveedor de IA**: ¿Cuáles serán los proveedores o modelos iniciales de IA a integrar (decisión aplazada en ADR-0007)?
