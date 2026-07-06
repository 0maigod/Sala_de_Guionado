# ADR 0022: Progressive Story Plan and Persistent Writers Room

**Fecha**: 2026-07-03
**Estado**: `[accepted]`

## Contexto
Actualmente la interfaz disponible representa una etapa intermedia o avanzada del proceso narrativo.
Se necesita incorporar un recorrido que comience desde una idea, noticia, imagen, personaje o proyecto anterior.
El usuario debe poder desarrollar esa semilla progresivamente sin perder la conversación viva con la Sala.

## Decisión
1. **Story Plan como espacio estructural**: Story Plan será el espacio estructural principal para construir y consultar el proyecto.
2. **Etapas progresivas**: El inicio del Story Plan se organizará inicialmente en etapas progresivas:
   - Semilla
   - Exploración
   - Personajes (Hito de exploración, no reemplaza la sección estructural Characters)
   - Direcciones
   - Base inicial
3. **No son wizards**: Estas etapas no son formularios descartables ni un wizard puramente local. Representan estado persistente y recuperable del proceso de desarrollo.
4. **Writers Room persistente**: La Writers Room permanecerá visible o inmediatamente accesible durante todo el recorrido.
5. **Layout de tres zonas**: El layout de escritorio se organiza conceptualmente en tres zonas:
   - *Navegación*: muestra la estructura y el estado del proyecto.
   - *Workspace*: permite trabajar sobre la etapa o artefacto seleccionado.
   - *Writers Room*: conserva conversación, intervenciones de agentes y acciones de la Sala.
6. **Separación Chat / Canon**: La conversación y el Story Plan no son lo mismo:
   - el chat conserva diálogo y procedencia;
   - el Story Plan conserva estructura narrativa;
   - los mensajes no se convierten automáticamente en campos estructurados;
   - toda promoción debe ser explícita y trazable.
7. **Multiplicidad de Exploraciones**: Un proyecto puede contener múltiples exploraciones no canónicas. Durante el MVP, sólo una puede ocupar el estado "activo" principal por proyecto. Las demás se conservan como pausadas, completadas o archivadas. La multiplicidad de exploraciones no equivale a un *branching* canónico de la historia.
8. **Responsive**: En resoluciones menores:
   - la navegación puede colapsar;
   - Writers Room puede convertirse en drawer;
   - debe existir siempre un control visible para recuperarla sin perder thread ni contexto.
9. **Ruido técnico**: Los estados técnicos detallados (Run IDs, hashes, raw outputs) no deben dominar la experiencia principal; quedarán en vistas técnicas.

## Consecuencias
- **Positivas**:
  - Se necesita persistir el progreso del Story Plan.
  - La URL o el estado recuperable deben permitir volver a una etapa.
  - WritersRoomChat debe ser reutilizable en diferentes contextos.
  - El shell de tres áreas se vuelve un patrón transversal del producto.
- **Negativas / Trade-offs**:
  - La UI necesita distinguir visualmente conversación, perspectiva, propuesta y canon, lo que incrementa la complejidad del diseño.
  - La navegación deja de ser sólo una lista estática, requiriendo manejo de estado activo complejo.

## Fuera de alcance
No se fija en este ADR:
- colores exactos, tipografías concretas o tamaños en píxeles.
- copy final.
- implementación React específica o nombres definitivos de componentes.

## Relación con otros ADRs
- Complementa el **[ADR-0002](ADR-0002-structured-narrative-model.md)** al establecer la progresión de estados previos al canon estructural.
