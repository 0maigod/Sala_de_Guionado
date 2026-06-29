# Motor de Impacto de Cambios

**Propósito**: Definir el modelo de dependencias, análisis de impacto, propuestas, aprobación, aplicación y rollback.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Flujo Principal de Cambio (Core Workflow)

El proceso de modificación de una entidad canónica sigue un flujo riguroso para asegurar trazabilidad y coherencia:

1. El usuario solicita o realiza un cambio.
2. El sistema registra la intención como `ChangeRequest`.
3. El motor determinístico encuentra dependencias explícitas (BD, reglas duras).
4. La búsqueda semántica encuentra referencias indirectas (vectores, texto).
5. Los agentes especializados analizan consecuencias narrativas.
6. El sistema crea un `ImpactReport`.
7. Los agentes generan `ChangeProposal` separadas y estructuradas en base al reporte.
8. El usuario aprueba, rechaza o edita cada propuesta de manera granular.
9. El sistema valida invariantes y permisos de las aprobaciones.
10. Los cambios aprobados se aplican atómicamente en una transacción de BD.
11. Se crea una nueva `Revision` global y su respectivo `AuditEvent`.
12. Se ejecutan validaciones de continuidad y regresión.
13. La versión anterior permanece inmutable, disponible y restaurable.

## Diagrama del Flujo de Cambio (Mermaid)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant Core as Core App (Motor)
    participant DB as Base de Datos
    participant IA as Agentes (IA)

    U->>Core: Solicita/Realiza Cambio
    Core->>DB: Registra ChangeRequest
    Core->>DB: Busca Dependencias Explícitas e Indirectas
    Core->>IA: Envía contexto para análisis
    IA-->>Core: Análisis de Consecuencias
    Core->>DB: Crea ImpactReport
    Core->>IA: Solicita Propuestas de Corrección
    IA-->>Core: ChangeProposals estructuradas (JSON)
    Core->>U: Presenta ImpactReport y ChangeProposals
    U->>Core: Aprueba / Edita / Rechaza
    Core->>Core: Valida invariantes y permisos
    Core->>DB: Aplica transacción atómica (Nueva Revision)
    Core->>DB: Registra AuditEvent
    Core-->>U: Confirma nueva revisión canónica
```

## Preguntas Abiertas

- `[open-question]` **Automatización**: ¿Qué nivel de automatización será permitido al aplicar cambios relacionados sin fricción excesiva para el usuario?
