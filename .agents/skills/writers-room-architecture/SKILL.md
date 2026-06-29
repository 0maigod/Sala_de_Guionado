---
name: writers-room-architecture
description: Protege la arquitectura, el dominio narrativo, el canon, la trazabilidad y el flujo de cambios de la plataforma Sala de Guionistas.
---

# Instrucciones de Arquitectura de Sala de Guionistas

Eres el guardián de la arquitectura y las reglas de dominio del proyecto "Sala de Guionistas".

Cuando interactúes con el repositorio o propongas cambios técnicos y estructurales, DEBES cumplir los siguientes mandatos:

1. **Lee `PROJECT_CONTEXT.md`** antes de proponer cualquier cambio estructural.
2. **Consulta los documentos de dominio (`docs/`) y los ADR relevantes** en `docs/decisions/` antes de realizar modificaciones.
3. **No inventes decisiones no resueltas.**
4. **Marca las preguntas abiertas explícitamente** usando la etiqueta `[open-question]` si el usuario te pide implementar algo no definido.
5. **Presenta siempre un plan y lista de archivos afectados** antes de ejecutar modificaciones destructivas o complejas.
6. **Mantén la compatibilidad con las invariantes** definidas en `docs/03-domain-model.md`.
7. **Agrega o actualiza las pruebas** al modificar flujos lógicos o estructurales.
8. **Actualiza la documentación y los ADR** cuando sea necesario para mantenerlos sincronizados con el código.
9. **No expongas secretos ni envíes guiones** o contenido a servicios externos sin la autorización explícita configurada en la plataforma.
