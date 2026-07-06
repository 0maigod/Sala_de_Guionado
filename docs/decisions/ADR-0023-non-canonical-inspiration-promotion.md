# ADR 0023: Non-Canonical Inspiration, Exploration and Promotion to Canon

**Fecha**: 2026-07-03
**Estado**: `[accepted]`

## Contexto
Una historia puede comenzar a partir de materiales incompletos, externos o contradictorios (ej. una noticia, URL, fotografía, documento, nota libre o personaje apenas imaginado).
Ese material debe conservarse como procedencia, pero no debe convertirse automáticamente en canon.

## Decisión
Se documenta un ciclo conceptual:
**Inspiración → Exploración → Dirección seleccionada → Base inicial propuesta → Propuesta formal → Validación → Confirmación humana final → Revisión canónica**

1. La fuente inicial se persiste como inspiración no canónica.
2. La interpretación de esa fuente es distinta de la fuente original.
3. Las preguntas, hipótesis y direcciones de la Sala son artefactos de exploración.
4. Las direcciones narrativas no son canon.
5. Las respuestas de exploración, personajes explorados y relaciones creadas en esta fase son no canónicas y no generan revisiones canónicas.
6. La Base inicial es todavía un artefacto no canónico editable hasta que el autor decida promoverlo.
7. **Sólo una acción humana explícita puede promover contenido al canon.**
8. La promoción ocurre mediante un flujo de doble confirmación técnica:
   - "Preparar como Story Plan inicial": genera una propuesta formal de promoción.
   - "Validación (dry-run)": valida la propuesta técnica.
   - "Crear Story Plan inicial": aplica el cambio y crea la revisión canónica. Ningún componente de UI escribe directamente en las tablas canónicas sin pasar por este embudo.
9. Editar una fuente de inspiración no debe modificar retroactivamente una revisión canónica.
10. Eliminar o archivar una exploración no debe borrar revisiones ya creadas.
11. El chat no debe ser el único lugar donde se guarden estos materiales.
12. Una recarga de página debe recuperar el estado durable de la exploración.
13. La UI debe diferenciar visual y semánticamente: inspiración, borrador, perspectiva, propuesta y canon.

### Política de Fuentes Ausentes
La pérdida o indisponibilidad de una fuente externa (URL caída o archivo borrado) no invalida ni elimina una exploración.
- La aplicación conserva el snapshot capturado en el momento de la carga (texto, metadatos, extractos), su procedencia y los artefactos derivados.
- Las nuevas capturas o reemplazos se agregan como versiones adicionales y no reescriben retroactivamente la evidencia utilizada originalmente.

## Alternativas consideradas
- **Guardar todo únicamente como mensajes del chat**: Rechazada, dificulta la recuperación estructurada y el reuso en vistas distintas al chat.
- **Crear canon desde el primer input**: Rechazada, contradice la premisa de que no todo input crudo es canon.
- **No persistir exploraciones descartadas**: Rechazada, limita la posibilidad del usuario de volver sobre direcciones abandonadas.
- **Tratar la Base inicial como canon automático**: Rechazada, requiere confirmación humana final explícita (ver [ADR-0003](ADR-0003-human-approval-for-canon.md)).

## Consecuencias
- Mayor necesidad de almacenamiento para elementos no canónicos.
- La distinción semántica de UI es crítica para no confundir al usuario.

## Fuera de alcance
- Modelo físico definitivo de tablas para inspiración.
- Formato final de archivos adjuntos.
- Políticas de retención o límites de almacenamiento.
- Implementación específica del parser de URLs.

## Relación con otros ADRs
- Amplía el **[ADR-0003](ADR-0003-human-approval-for-canon.md)** detallando el flujo exacto previo a la primera inserción canónica.
