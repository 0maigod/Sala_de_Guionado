# 12 - Esquema de Base de Datos Inicial (MVP)

**Estado**: `[accepted]`

## Estrategia de Revisiones
El modelo separa la *identidad* (id técnico inmutable de la entidad) de su *estado* (las versiones). La tabla principal (ej. `characters`) contiene la clave primaria UUIDv7 y la referencia al proyecto. La tabla de versiones (`character_versions`) contiene los datos mutables y una referencia a la revisión global que la introdujo. No se hace UPDATE a filas antiguas; los cambios insertan una nueva fila en `revisions` y filas nuevas en las tablas de versiones correspondientes.

## Estrategia de Auditoría
Toda aprobación de una solicitud de cambio genera registros en `audit_events`, dejando constancia del usuario, IP, contexto de la operación y el `proposalSetId` exacto que fue aceptado.

## Diagrama ER (Mermaid)

```mermaid
erDiagram
    projects ||--o{ revisions : owns
    projects ||--o{ characters : owns
    projects ||--o{ scenes : owns

    revisions ||--o{ character_versions : introduces
    revisions ||--o{ scene_versions : introduces
    
    characters ||--o{ character_versions : "has states"
    characters ||--o{ character_facts : owns
    character_facts ||--o{ character_fact_versions : "has states"
    
    scenes ||--o{ scene_versions : "has states"
    
    scenes ||--o{ scene_characters : includes
    characters ||--o{ scene_characters : appears_in
    
    scene_characters ||--o{ scene_character_fact_refs : has_references
    character_facts ||--o{ scene_character_fact_refs : referenced_in
    
    revisions ||--o{ change_proposals : based_on
    change_proposals ||--o| change_proposals : supersedes
    change_proposals ||--o{ proposal_batches : groups
    proposal_batches ||--o{ proposal_operations : contains
```

## Definición de Tablas y Campos

### 1. Tablas Base y Revisiones

**`projects`**
- `id` (UUIDv7, PK)
- `name` (VARCHAR)
- `created_at` (TIMESTAMP)

**`revisions`**
- `id` (UUIDv7, PK)
- `project_id` (UUIDv7, FK)
- `revision_number` (INT, Secuencial legible)
- `parent_revision_id` (UUIDv7, FK nulo para la inicial)
- `author_id` (UUID, FK a tabla externa Auth)
- `reason` (VARCHAR)
- `created_at` (TIMESTAMP)

### 2. Identidades Narrativas (Entidades Estables)

**`characters`**
- `id` (UUIDv7, PK)
- `project_id` (UUIDv7, FK)
- `created_at` (TIMESTAMP)

**`character_facts`**
- `id` (UUIDv7, PK)
- `character_id` (UUIDv7, FK)
- `created_at` (TIMESTAMP)

**`scenes`**
- `id` (UUIDv7, PK)
- `project_id` (UUIDv7, FK)
- `scene_code` (VARCHAR, estable, ej: 'ESC-012')
- `created_at` (TIMESTAMP)

### 3. Tablas de Versiones (Estado Mutable)

**`character_versions`**
- `id` (UUIDv7, PK)
- `character_id` (UUIDv7, FK)
- `revision_id` (UUIDv7, FK)
- `name` (VARCHAR)
- `role` (VARCHAR)
- `description` (TEXT)

**`character_fact_versions`**
- `id` (UUIDv7, PK)
- `fact_id` (UUIDv7, FK)
- `revision_id` (UUIDv7, FK)
- `fact_text` (TEXT)

**`scene_versions`**
- `id` (UUIDv7, PK)
- `scene_id` (UUIDv7, FK)
- `revision_id` (UUIDv7, FK)
- `position` (INT, orden narrativo mutable)
- `heading` (VARCHAR)
- `summary` (TEXT)
- `content` (JSONB / TEXT)

### 4. Relaciones Tipadas y de Impacto

**`scene_characters`**
- `scene_id` (UUIDv7, FK)
- `character_id` (UUIDv7, FK)
- `origin_revision_id` (UUIDv7, FK)
- `provenance` (ENUM: `manual`, `programmatic`, `imported`, `ai`)
- `status` (ENUM: `suggested`, `confirmed`, `rejected`, `invalidated`)
- PK = (`scene_id`, `character_id`)

**`scene_character_fact_refs`**
- `scene_id` (UUIDv7, FK)
- `character_id` (UUIDv7, FK)
- `fact_id` (UUIDv7, FK)
- `origin_revision_id` (UUIDv7, FK)
- `reference_type` (VARCHAR)
- `evidence_text` (TEXT)
- `provenance` (ENUM)
- `status` (ENUM)

### 5. Tablas de Orquestación y Aprobación

**`change_requests`**
- `id` (UUIDv7, PK)
- `project_id` (UUIDv7, FK)
- `base_revision_id` (UUIDv7, FK)
- `user_prompt` (TEXT)
- `status` (ENUM: `pending`, `analyzing`, `proposal_ready`, `resolved`)

**`change_proposals`** (Proposal Set)
- `id` (UUIDv7, PK)
- `request_id` (UUIDv7, FK)
- `proposal_lineage_id` (UUID, NOT NULL)
- `proposal_number` (INT, NOT NULL)
- `proposal_version` (INT, DEFAULT 1)
- `supersedes_proposal_id` (UUIDv7, FK NULL)
- `base_revision_id` (UUIDv7, FK)
- `schema_version` (VARCHAR)
- `replan_reason` (TEXT NULL)
- `status` (ENUM: `open`, `partially_approved`, `ready_to_apply`, `needs_replan`, `stale`, `replanning`, `superseded`, `applied`, `closed`)

**`proposal_batches`**
- `id` (UUIDv7, PK)
- `proposal_id` (UUIDv7, FK)
- `sequence_number` (INT)
- `scope_type` (VARCHAR)
- `scope_entity_id` (UUIDv7)
- `operation_count` (INT)
- `agent_run_id` (UUIDv7, FK)
- `status` (VARCHAR)
- `generated_at` (TIMESTAMP)

**`proposal_operations`**
- `id` (UUIDv7, PK)
- `proposal_id` (UUIDv7, FK)
- `batch_id` (UUIDv7, FK)
- `atomic_group_id` (VARCHAR)
- `depends_on` (JSONB, array de UUIDs)
- `conflicts_with` (JSONB, array de UUIDs)
- `is_required` (BOOLEAN)
- `operation_type` (VARCHAR)
- `target_entity_type` (VARCHAR)
- `target_entity_id` (UUIDv7)
- `expected_entity_version_id` (UUIDv7)
- `changes` (JSONB)
- `rationale` (TEXT)
- `evidence` (TEXT)
- `status` (ENUM: `proposed`, `approved`, `rejected`, `blocked`, `conflict`, `applied`, `superseded`)

**`agent_runs`**
- `id` (UUIDv7, PK)
- `request_id` (UUIDv7, FK)
- `raw_prompt_sent` (TEXT)
- `raw_response_received` (TEXT)
- `provider` (VARCHAR)
- `model` (VARCHAR)

### Índices y Restricciones
- `UNIQUE(project_id, revision_number)` para legibilidad.
- `UNIQUE(project_id, proposal_number, proposal_version)` para identificar inequívocamente versiones de una propuesta en la UI.
- `UNIQUE(supersedes_proposal_id)` para garantizar que el linaje no se bifurque en paralelo dentro de la base de datos (linaje estricto 1:1 hacia adelante).
- FK Constraints siempre en `RESTRICT` para prevenir eliminación en cascada accidental de la historia.
- Índices en `revision_id` en las tablas de versiones para facilitar recuperar el estado exacto de una revisión.
- Índices compuestos `(target_entity_type, target_entity_id)` en `proposal_operations`.
