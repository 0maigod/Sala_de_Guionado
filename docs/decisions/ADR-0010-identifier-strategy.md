# ADR 0010: Estrategia de identificadores

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Es fundamental elegir una clave primaria adecuada para las entidades, que soporte distribución, referencias opacas seguras en la web y ordenamiento temporal. También se requiere un sistema amigable para que el usuario identifique sus recursos narrativos (ej. "Revisión 5", "Escena 2").

## Decisión
Se utilizarán **UUIDv7 como identificador técnico para todas las entidades persistentes**, combinados con **secuencias legibles por proyecto** para uso humano.

1. **Uso de UUIDv7**:
   - Se utilizará para: proyectos, entidades narrativas (identidad), versiones de entidades, revisiones, solicitudes de cambio, propuestas, operaciones, ejecuciones de agentes y eventos de auditoría.
   - Permiten ordenamiento natural en base de datos gracias a su marca de tiempo (timestamp).
   - No se reutilizan y son estables; no dependen del nombre editable de la entidad.
2. **Identificadores Humanos Secuenciales**:
   - Los UUIDs **no serán utilizados como referencias visibles principales** para el usuario final.
   - Se agregarán números secuenciales por proyecto cuando corresponda: `revision_number`, `scene_number`, `proposal_number`.
   - Se representarán visualmente con prefijos, ej: `REV-023`, `ESC-012`, `PROP-018`.
3. **Invariantes transversales**:
   - Los números humanos no reemplazan a los UUID como Primary Keys (PK) ni Foreign Keys (FK). Solo son atributos `UNIQUE` dentro de un contexto de proyecto.

## Consecuencias
- Al crear una nueva entidad, se requiere calcular y asegurar la unicidad del número secuencial humano (generalmente delegando en secuencias SQL o locking).
- Las APIs pueden usar UUIDv7 sin exponer el tamaño o volumen de datos del sistema.
