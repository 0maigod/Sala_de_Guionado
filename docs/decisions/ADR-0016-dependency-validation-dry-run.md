# ADR 0016: Visualización y validación de dependencias (Dry-run)

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
El usuario puede decidir aprobar granularmente operaciones. Como estas tienen dependencias cruzadas (ADR-0012), determinar si una selección manual es válida antes de aplicarla requiere comprobaciones complejas de grafos. Hacer esto en el frontend es frágil y costoso.

## Decisión
No se implementará un grafo interactivo como requisito del MVP. El backend será la **autoridad exclusiva** para determinar qué selección es aplicable mediante un endpoint de *dry-run*.

1. **Organización de Interfaz Inicial**:
   - La interfaz organizará las operaciones jerárquicamente: `secuencia -> escena -> batch -> grupo atómico -> operación`.
   - No se incorporará una librería de visualización de grafos en el MVP. Queda aplazada como mejora futura.
2. **Endpoint de Dry-Run y Payload Explícito**:
   - Se agrega `POST /proposals/{proposalId}/validate-selection`.
   - Utilizará selección explícita y *stateless* mediante arreglos de UUID.
   - Si se supera el límite configurable de tamaño, responderá con HTTP 413 `PROPOSAL_SELECTION_TOO_LARGE`.
   - Reglas estrictas: Los UUIDs aprobados y rechazados deben ser disjuntos. No se permiten duplicados. Todo UUID debe existir en la base de datos y pertenecer a la propuesta.
   - El dry-run validará la selección completa: revisión base, dependencias (incluso fuera de la página cargada), conflictos, grupos atómicos, permisos e invariantes.
3. **Flujo Frontend/Backend**:
   - El frontend podrá realizar asistencia visual local basada en la respuesta de este *dry-run* (deshabilitando checkboxes y mostrando motivos).
   - El endpoint de aplicación definitiva **deberá volver a ejecutar todas las validaciones**. Nunca confiará exclusivamente en el dry-run anterior.

## Consecuencias
- Interfaz gráfica simplificada, reduciendo el scope del MVP y el esfuerzo de desarrollo en frontend.
- Carga de validación delegada enteramente a la aplicación (backend), asegurando la coherencia sin importar el cliente (App web, CLI, scripts).
