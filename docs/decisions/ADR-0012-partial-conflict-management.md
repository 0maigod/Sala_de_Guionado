# ADR 0012: Gestión de conflictos parciales y aprobación granular

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Las propuestas generadas por IA pueden contener múltiples operaciones de cambio simultáneas. El usuario puede desear aceptar algunas y rechazar otras. Sin embargo, aprobar arbitrariamente operaciones entrelazadas puede introducir estados inválidos o incoherentes en el canon narrativo (ej. eliminar a un personaje sin eliminar sus diálogos).

## Decisión
Se permite la aprobación granular de operaciones, pero aplicando **únicamente subconjuntos semántica y transaccionalmente válidos**.

1. **Atributos de Resolución en Operaciones**:
   Las operaciones dentro de un `ChangeProposal` deben poder declarar:
   - `atomicGroupId`: Agrupa operaciones que se aplican juntas obligatoriamente.
   - `dependsOn`: Lista de IDs de operaciones previas requeridas.
   - `conflictsWith`: Lista de IDs de operaciones mutuamente excluyentes.
   - `required`: Booleano, si es mandatoria para que el conjunto sea válido.
2. **Reglas de Aprobación Parcial**:
   - Las operaciones de un mismo `atomicGroupId` se aplican todas o ninguna.
   - Una operación no puede aplicarse si alguna de `dependsOn` fue rechazada, quedó en conflicto, o no fue aprobada.
   - El usuario puede aprobar dos operaciones y rechazar una, **siempre que las aprobadas formen un subconjunto válido**.
3. **Flujo de Validación y Aplicación**:
   Antes de aplicar el subconjunto, deben ejecutarse:
   - Validación de revisión base.
   - Control de versión optimista.
   - Validación de dependencias y grupos atómicos.
   - Validación de invariantes y contradicciones bloqueantes.
   - Si es válido, se aplica el subconjunto en una **única transacción**.
4. **Regeneración (Needs Replan)**:
   - Si el subconjunto seleccionado por el humano es inválido, no se aplica parcialmente.
   - El `ChangeProposal` pasa a estado `needs_replan`.
   - Se invoca a la IA para regenerar **únicamente el grupo afectado**, conservando las decisiones humanas para auditoría.
5. **Máquina de Estados Mínima**:
   - `ProposalOperation`: `proposed`, `approved`, `rejected`, `blocked`, `conflict`, `applied`, `superseded`.
   - `ChangeProposal`: `open`, `partially_approved`, `ready_to_apply`, `needs_replan`, `applied`, `closed`.
6. **Invariante**: No utilizar a la IA como autoridad final para decidir si una operación se aplica. La aplicación rígidamente valida dependencias e invariantes.

## Consecuencias
- Interfaz de usuario más robusta pero compleja, con lógica para inhabilitar checkboxes condicionalmente.
- El backend requiere un grafo de dependencias interno de operaciones para validar si un subconjunto es legal antes de abrir la transacción.
