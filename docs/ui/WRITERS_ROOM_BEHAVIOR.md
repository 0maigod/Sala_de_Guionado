# Writers Room Behavior

La Writers Room (Sala de Guionistas) es la interfaz comunicacional principal entre el usuario y los agentes, y está sujeta a las definiciones del [ADR-0024](../decisions/ADR-0024-default-showrunner-routing-explicit-invocation.md).

## 1. Persistencia y Contexto
- **Writers Room es persistente y contextual.** No desaparece al cambiar de pantalla.
- **Target**: Cada vista puede definir un target (Story Plan, personaje, escena, etc.). El target ayuda a construir contexto, pero no modifica canon por sí mismo.

## 2. Invocación de Agentes y Routing
- **VONCLO es el interlocutor predeterminado.**
- El selector de agentes debe:
  - Mostrar agentes *realmente* asignados al proyecto.
  - Diferenciar claramente los estados: disponibles, no disponibles, activos y trabajando.
  - Permitir selección explícita sin insinuar que todos están activos por defecto.
- **Menciones**: Es posible invocar agentes mediante `@vonclo`, `@bartis` (o el nombre real), etc.

### Tabla de Routing

| Selección explícita | Routing |
|---------------------|---------|
| Ninguna | Sólo VONCLO (predeterminado) |
| Un especialista | Especialista solicitado (aislado) |
| Varios especialistas | Perspectivas aisladas (se ejecutan en paralelo y de forma opaca entre sí) |
| VONCLO explícito | Sólo VONCLO |
| Especialistas + síntesis solicitada | Especialistas aislados y luego consolidación por VONCLO |
| Agente no disponible | Error visible, sin fallback silencioso al modelo base |

## 3. Tipos Visuales de Mensajes
La UI debe distinguir mediante diseño los diferentes orígenes de cada bloque:
- Usuario humano
- VONCLO (Decisiones editoriales o respuestas directas)
- Especialista (Perspectivas aisladas)
- Sistema de la Sala (Mensajes de progreso, errores de infraestructura)
- Artefacto (Semilla, resumen vivo)
- Propuesta (Cambios en formato dif-like esperando confirmación)

## 4. Comportamiento del Input
El input de chat debe soportar:
- Envío y cancelación en progreso (abort signal).
- Reintento de mensajes fallidos sin duplicar historial (idempotencia vía `clientMessageId`).
- Guardado de borrador (draft) en local storage si el usuario navega a otra parte antes de enviar.
- Selección explícita de adjuntos y menciones visuales (chips).

## 5. Recuperación (Reload)
- Mensajes persistidos se cargan del backend de forma estructurada.
- Si un turno fue interrumpido, el estado local se hidrata.
- No hay duplicación en reintentos.

## 6. Manejo de Errores
- Un fallo de un agente (timeout, error de LLM) no borra el mensaje humano original.
- Un fallo opcional (ej. un especialista secundario cayó pero VONCLO respondió) no debe presentarse como un fallo total bloqueante.
- Un fallo de VONCLO no se reemplaza silenciosamente por un agente de reserva. Se avisa al humano para reintentar.
- **Información técnica**: Los Run IDs, tiempos de ejecución exactos, o traces del orquestador no deben mostrarse en la vista creativa principal. Permanece un botón/icono sutil o modo "debug" para acceder a ellos si es necesario.
