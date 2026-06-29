# 13 - Contratos de API (Primer Corte Vertical)

**Estado**: `[accepted]`

Todos los endpoints asumen una respuesta HTTP estándar. Aquí se documentan los esquemas JSON representativos.

### 1. Proyectos
**`POST /api/projects`**
```json
{ "name": "Mi Primer Guion" }
```
**Respuesta (201)**
```json
{
  "id": "uuid-v7...",
  "name": "Mi Primer Guion",
  "current_revision": { "id": "uuid-v7...", "revision_number": 1 }
}
```

### 2. Personajes
**`POST /api/projects/{projectId}/characters`**
```json
{
  "name": "Juan",
  "role": "PROTAGONISTA",
  "description": "Un hombre con miedo a las alturas."
}
```
**Respuesta (201)**
```json
{
  "entityId": "uuid-v7...",
  "versionId": "uuid-v7...",
  "name": "Juan",
  "human_id": "CHAR-001"
}
```

### 3. Hechos de Personaje
**`POST /api/projects/{projectId}/characters/{charId}/facts`**
```json
{
  "fact_text": "Sufre de vértigo."
}
```

### 4. Escenas
**`POST /api/projects/{projectId}/scenes`**
```json
{
  "heading": "EXT. MONTAÑA - DÍA",
  "content": "Juan se asoma al precipicio y tiembla."
}
```

### 5. Vínculos de Dependencia
**`POST /api/projects/{projectId}/scenes/{sceneId}/characters/{charId}`**
```json
{
  "provenance": "manual",
  "status": "confirmed"
}
```

### 6. Solicitudes de Cambio (Change Request)
**`POST /api/projects/{projectId}/change-requests`**
```json
{
  "user_prompt": "Juan ahora es un alpinista experto que ama las alturas.",
  "base_revision_id": "uuid-v7-rev1..."
}
```
*Este endpoint desencadena el flujo asíncrono.*

### 7. Informes de Impacto
**`GET /api/projects/{projectId}/change-requests/{reqId}/impact-report`**
```json
{
  "request_id": "uuid-v7...",
  "direct_dependencies": {
    "scenes_affected": [
      {
        "scene_id": "uuid-v7...",
        "scene_human_id": "ESC-001",
        "fact_conflict": "Sufre de vértigo.",
        "status": "confirmed"
      }
    ]
  }
}
```

### 8. Propuestas de IA (AI Proposals)
**`GET /api/projects/{projectId}/proposals/{proposalId}`**
```json
{
  "proposalSetId": "uuid-v7...",
  "baseRevisionId": "uuid-v7-rev1...",
  "status": "open",
  "summary": {
    "total_operations": 150,
    "total_batches": 3,
    "total_atomic_groups": 12,
    "conflicts": 0,
    "status_counts": {
      "proposed": 150
    }
  }
}
```

**`GET /api/projects/{projectId}/proposals/{proposalId}/operations?cursor=xxx&limit=50`**
```json
{
  "operations": [
    {
      "operationId": "uuid-v7-op1...",
      "batchId": "uuid-v7-batch1...",
      "atomicGroupId": "group-character-arc",
      "dependsOn": [],
      "conflictsWith": [],
      "required": true,
      "status": "proposed",
      "operationType": "update_character_fact",
      "target": { "entityType": "character_fact", "entityId": "uuid-v7-fact1..." },
      "expectedEntityVersionId": "uuid-v7-fact-ver1...",
      "changes": {
        "fact_text": "Es un alpinista experto que no teme a las alturas."
      }
    }
  ],
  "next_cursor": "base64-cursor-string..."
}
```

### 9. Validación de Selección (Dry-Run)
**`POST /api/projects/{projectId}/proposals/{proposalId}/validate-selection`**
```json
{
  "baseRevisionId": "uuid-v7-rev1...",
  "selection": {
    "schemaVersion": "1.0",
    "mode": "explicit",
    "approvedOperationIds": ["uuid-v7-op1..."],
    "rejectedOperationIds": []
  }
}
```
**Respuesta (200)**
```json
{
  "valid": false,
  "applicableOperationIds": ["uuid-v7-op1..."],
  "blockedOperationIds": ["uuid-v7-op2..."],
  "incompleteAtomicGroups": ["group-scene-fix"],
  "conflicts": [],
  "warnings": ["La operación op2 depende de op1 y pertenece al grupo incompleto."],
  "wouldCreateRevision": false
}
```

### 10. Aprobaciones Definitivas
**`POST /api/projects/{projectId}/proposals/{proposalId}/approve`**
```json
{
  "baseRevisionId": "uuid-v7-rev1...",
  "selection": {
    "schemaVersion": "1.0",
    "mode": "explicit",
    "approvedOperationIds": ["uuid-v7-op1...", "uuid-v7-op2..."],
    "rejectedOperationIds": ["uuid-v7-op3..."]
  }
}
```
**Respuesta (200)**
```json
{
  "new_revision": {
    "id": "uuid-v7-rev2...",
    "revision_number": 2,
    "human_id": "REV-002"
  }
}
```

### 11. Replanificación (Conflictos y Regeneración Parcial)
**`POST /api/projects/{projectId}/proposals/{proposalId}/replan`**
```json
{
  "reason": "La versión de la escena cambió mientras se revisaba la propuesta."
}
```
**Respuesta (202 Accepted)**
*Inicia un nuevo flujo de regeneración conservando las operaciones válidas de esta propuesta.*

### 12. Restauración de Revisiones (Rollback)
**`POST /api/projects/{projectId}/revisions/{revId}/restore`**
```json
{
  "reason": "El cambio de alpinista rompió la tensión de la historia."
}
```
*Genera una `REV-003` idéntica estructuralmente a `REV-001`.*
