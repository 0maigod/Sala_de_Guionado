# Principios de UI/UX

Estos principios rigen la relación entre el autor, la interfaz, los agentes y el canon. Deben ser respetados por cualquier nueva pantalla o componente.

1. **La conversación no reemplaza la estructura**
   *Razón*: El chat es un medio, no el fin.
   *Correcto*: Guardar los descubrimientos en el Story Plan.
   *Anti-patrón*: Esperar que el usuario lea un thread infinito para entender de qué trata su historia.

2. **Story Plan representa el estado organizado de la historia**
   *Razón*: Es el contenedor estructural (ver [ADR-0002](../decisions/ADR-0002-structured-narrative-model.md)).
   *Correcto*: Navegar la jerarquía de Story Plan para ver personajes, lugares y temas.
   *Anti-patrón*: Listas planas sin relación.

3. **Writers Room permanece disponible durante el trabajo creativo**
   *Razón*: El autor siempre debe poder pedir segundas opiniones (ver [ADR-0022](../decisions/ADR-0022-progressive-story-plan-writers-room.md)).
   *Correcto*: Layout de tres columnas donde la Sala es visible a la derecha.
   *Anti-patrón*: Obligar a salir de la pantalla de edición para ir a "chatear".

4. **VONCLO acompaña por defecto**
   *Razón*: Es el Showrunner (ver [ADR-0019](../decisions/ADR-0019-narrative-governance-and-showrunner-authority.md) y [ADR-0024](../decisions/ADR-0024-default-showrunner-routing-explicit-invocation.md)).
   *Correcto*: El usuario presiona enviar y VONCLO responde.
   *Anti-patrón*: Enviar todos los mensajes a todos los agentes para ver qué dicen.

5. **Los especialistas son convocados con intención**
   *Razón*: Para focalizar el costo de inferencia y la atención humana.
   *Correcto*: Seleccionar `Continuity Analyst` para revisar cronología.
   *Anti-patrón*: Un especialista de continuidad respondiendo sin ser llamado.

6. **La UI no simula consenso entre agentes**
   *Razón*: La diversidad es productiva; el promedio es mediocridad.
   *Correcto*: Mostrar perspectivas lado a lado con sus respectivas contradicciones.
   *Anti-patrón*: Mostrar "La Sala opina que..." sumando votos ocultos.

7. **Toda perspectiva conserva autoría y procedencia**
   *Razón*: Confianza y transparencia.
   *Correcto*: Indicar claramente que la observación de personajes vino del `Narrative Architect`.
   *Anti-patrón*: Fusionar textos sin decir qué agente propuso qué.

8. **Inspiración, propuesta y canon deben distinguirse**
   *Razón*: Para no confundir ideas sueltas con material final (ver [ADR-0023](../decisions/ADR-0023-non-canonical-inspiration-promotion.md)).
   *Correcto*: Diseño visual diferenciado (ej. borrador vs texto consolidado).
   *Anti-patrón*: Mostrar material de exploración como si ya fuera parte del guion.

9. **Ninguna sugerencia debe parecer aprobada antes de estarlo**
   *Razón*: Autoridad humana (ver [ADR-0003](../decisions/ADR-0003-human-approval-for-canon.md)).
   *Correcto*: Uso de tarjetas "Propuesta" con acciones explícitas de Aceptar/Rechazar.
   *Anti-patrón*: Actualizar silenciosamente el texto en base a un mensaje de chat.

10. **Las decisiones humanas deben ser explícitas**
    *Razón*: Trazabilidad.
    *Correcto*: Hacer clic en el botón "Crear Story Plan inicial" mostrado únicamente después de revisar y validar la propuesta.
    *Anti-patrón*: Deslizar o inferir aprobación de un comentario vago en el chat, o exponer un botón engañosamente simple de "Aplicar" antes de validar.

11. **El sistema debe preservar el trabajo ante errores de IA**
    *Razón*: Resiliencia.
    *Correcto*: Si el LLM falla, el mensaje del usuario y su semilla siguen guardados y la UI ofrece "Reintentar".
    *Anti-patrón*: Perder todo el input porque la red falló.

12. **Los errores técnicos no deben borrar inputs ni adjuntos**
    *Razón*: Frustración del usuario.
    *Correcto*: Guardar local o en DB antes de invocar a la IA.
    *Anti-patrón*: Resetear el formulario en `catch`.

13. **La UI principal habla en lenguaje narrativo, no de infraestructura**
    *Razón*: Mantener inmersión creativa.
    *Correcto*: "La Sala está trabajando".
    *Anti-patrón*: "Ejecutando OpenClaw AgentExecutor con ID X...".

14. **Los detalles técnicos deben estar disponibles sin invadir el flujo creativo**
    *Razón*: Diagnóstico necesario para desarrolladores y usuarios avanzados.
    *Correcto*: Un panel colapsable o debug view para ver el JSON crudo.
    *Anti-patrón*: Renderizar Run IDs en el hilo de chat principal.

15. **El usuario debe saber dónde está**
    *Razón*: Navegación clara.
    *Correcto*: Breadcrumbs o estados activos muy notorios en la navegación izquierda.
    *Anti-patrón*: Pantallas idénticas sin título o contexto.

16. **El progreso debe ser recuperable después de recargar**
    *Razón*: Confianza en el sistema.
    *Correcto*: F5 hidrata el mismo paso y el mismo estado del chat.
    *Anti-patrón*: F5 vuelve al inicio y se pierde la exploración en curso.

17. **Una acción irreversible debe requerir confirmación adecuada**
    *Razón*: Evitar pérdida de trabajo.
    *Correcto*: Diálogo de confirmación al borrar una escena canónica.
    *Anti-patrón*: Borrado en un solo clic (salvo que haya undo fácil).

18. **Las acciones primarias deben representar el siguiente paso narrativo**
    *Razón*: Fluidez.
    *Correcto*: Botón CTA "Empezar exploración".
    *Anti-patrón*: CTA técnico como "Ejecutar RunUseCase".
