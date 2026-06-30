# Modelo de Dominio

**Propósito**: Definir las entidades, relaciones, estados e invariantes narrativas del sistema.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Diagrama de Dominio Simplificado (Primer Corte Vertical)

```mermaid
erDiagram
    Project ||--o{ Revision : contains
    Project ||--o{ Character : has
    Project ||--o{ Scene : has
    Character ||--o{ CharacterFact : described_by
    Scene }|--|{ Character : includes
    Scene }|--|{ CharacterFact : references
    Project ||--o{ ChangeRequest : tracks
    ChangeRequest ||--o{ ImpactReport : generates
    ChangeRequest ||--o{ ChangeProposal : produces
    ChangeProposal ||--|| Approval : requires
```

## Entidades de Dominio (Corte Vertical MVP)

- `Project`, `Character`, `CharacterFact`, `Scene`
- `Revision`, `ChangeRequest`, `ImpactReport`, `ChangeProposal`, `Approval`
- `AgentRun`, `AuditEvent`

## Estados de Contenido

- `draft`, `proposal`, `inference`, `warning`, `canon`, `deprecated`, `rejected`, `archived`

## Invariantes Críticas

1. Toda escena pertenece a una revisión.
2. Toda entidad narrativa tiene un ID estable.
3. Ninguna propuesta de agente se convierte en canon sin una aprobación autorizada.
4. Toda aplicación de cambios genera una revisión nueva y un evento de auditoría.
5. Una revisión publicada es inmutable.
6. Todo cambio global debe presentar previamente un informe de impacto.
7. No se eliminan físicamente entidades con historia; se archivan o deprecian.
8. Un usuario sólo puede acceder a proyectos y acciones autorizadas por su rol.
9. Los resultados de IA deben validarse contra un esquema antes de persistirse.
10. La aplicación de un conjunto de cambios debe ser atómica: se aplica completo o no se aplica.
11. Ningún agente especializado escribe la escena final, solo VONCLO consolida y produce las versiones narrativas bajo aislamiento (ver ADR-0019).

## Preguntas Abiertas

- *Resuelto:* La unidad mínima de versionado es la **Entidad** (con un modelo *append-only* que referencia a una Revisión global), tal como se decidió en [ADR-0008](decisions/ADR-0008-database-revision-strategy.md).
