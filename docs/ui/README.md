# Sala de Guionistas: UI/UX Documentation

**Propósito**: Esta documentación centraliza los principios de experiencia de usuario, flujos de trabajo, comportamiento de componentes, lenguaje visual y decisiones de UI de la plataforma.

## Estructura de esta documentación

- **[UI_PRINCIPLES.md](UI_PRINCIPLES.md)**: Reglas transversales de experiencia que rigen la interacción entre el autor, la Sala y el canon.
- **[INFORMATION_ARCHITECTURE.md](INFORMATION_ARCHITECTURE.md)**: Estructura de la información, layout general de tres áreas y navegación.
- **[STORY_PLAN_WORKFLOW.md](STORY_PLAN_WORKFLOW.md)**: Secuencia de estados, entradas y salidas del flujo progresivo del Story Plan (Semilla, Exploración, Direcciones, Base inicial).
- **[WRITERS_ROOM_BEHAVIOR.md](WRITERS_ROOM_BEHAVIOR.md)**: Comportamiento local e interactivo del chat persistente y la invocación de agentes.
- **[UI_STATES_AND_FEEDBACK.md](UI_STATES_AND_FEEDBACK.md)**: Estados visuales (loading, error, reintento, éxito) y su representación semántica.
- **[COPY_AND_STATUS_LANGUAGE.md](COPY_AND_STATUS_LANGUAGE.md)**: Terminología oficial (copy) y lenguaje visible que experimenta el usuario.
- **[VISUAL_FOUNDATIONS.md](VISUAL_FOUNDATIONS.md)**: Lenguaje visual base, tokens existentes y convenciones estéticas.
- **[ACCESSIBILITY_AND_RESPONSIVE.md](ACCESSIBILITY_AND_RESPONSIVE.md)**: Requisitos de accesibilidad y adaptación a diferentes pantallas.
- **[DECISION_LOG.md](DECISION_LOG.md)**: Registro rápido de decisiones locales de UI que no justifican un ADR completo.

## Relación con los ADRs

Existe una separación estricta entre decisiones arquitectónicas e implementación de experiencia:

- **ADR**: Decisión estructural y difícil de revertir (viven en `docs/decisions/`). Ejemplo: [ADR-0019](../decisions/ADR-0019-narrative-governance-and-showrunner-authority.md) (La autoridad la tiene el Showrunner, los demás aíslan perspectivas).
- **Principio de UI**: Regla transversal de experiencia. Ejemplo: "La UI no simula consenso entre agentes" (vive en `UI_PRINCIPLES.md`).
- **Workflow**: Secuencia de estados, entradas y salidas. Ejemplo: Semilla → Exploración (vive en `STORY_PLAN_WORKFLOW.md`).
- **Componente**: Comportamiento local reutilizable. Ejemplo: WritersRoomChat (vive en `WRITERS_ROOM_BEHAVIOR.md`).
- **Design System**: Lenguaje visual y tokens. Ejemplo: colores de agentes (vive en `VISUAL_FOUNDATIONS.md`).
- **Copy**: Terminología visible. (vive en `COPY_AND_STATUS_LANGUAGE.md`).

## Cómo actualizar
Cualquier cambio profundo que altere flujos lógicos o arquitectónicos debe discutirse mediante un ADR primero. Ajustes menores en comportamiento, colores, copy o microinteracciones se documentan aquí y en el `DECISION_LOG.md`.
