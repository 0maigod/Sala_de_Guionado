# ADR 0013: MVP Estrictamente Textual y Sin Multimedia

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
El dominio audiovisual suele invitar a la integración temprana de multimedia (storyboards generados, fotos de personajes, música, voces). Sin embargo, incorporar manejo de binarios aumenta el alcance, los costos de infraestructura, la latencia y la complejidad de las pruebas.

## Decisión
El MVP será **estrictamente textual**.

1. **Alcance Incluido**:
   - Ideas, premisas, sinopsis, personajes, reglas del mundo.
   - Escaletas, beats, escenas, acciones, diálogos.
   - Comentarios, propuestas, análisis de impacto y revisiones.
   - Exportación de texto.
2. **Alcance Excluido**:
   - Generación de imágenes, almacenamiento administrado de imágenes, storyboards.
   - Audio, video, música.
   - Procesamiento multimedia y pruebas E2E multimedia.
3. **Referencias Externas**:
   - Se podrá permitir en el futuro una URL de referencia externa como metadato opcional (ej. URL a Pinterest o Drive), pero esto **no implica** almacenamiento, generación ni procesamiento binario interno.
4. **Futuro**:
   - La introducción de capacidades multimedia requerirá un ADR posterior que defina: proveedor de objetos (ej. S3), permisos, pipeline de procesamiento, costos y retención.

## Consecuencias
- El modelo de BD no requiere columnas binarias pesadas ni integración inmediata con Amazon S3 o análogos.
- La latencia del MVP se mantiene mínima y los tests E2E son completamente predecibles al basarse solo en cadenas de texto.
