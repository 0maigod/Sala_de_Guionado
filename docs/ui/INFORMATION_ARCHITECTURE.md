# Information Architecture

La arquitectura de información de Sala de Guionistas sigue el patrón estructural del [ADR-0022](../decisions/ADR-0022-progressive-story-plan-writers-room.md) (Progressive Story Plan and Persistent Writers Room).

## Layout de tres zonas
La plataforma organiza la información espacialmente para mantener el flujo creativo sin perder contexto estructural ni asistencial.

1. **Navegación Izquierda (Structural Navigation)**
   - **Función**: Muestra la estructura y el estado del proyecto. Define "Dónde estoy" y "Qué compone este proyecto".
   - **Componentes típicos**: Rail de iconos globales (Dashboard, Story Plan, Chat global, Settings) y panel colapsable específico de la sección (ej. Acordeones de Story Plan).
2. **Workspace Central (Contextual Workspace)**
   - **Función**: Permite trabajar sobre la etapa o artefacto seleccionado en la navegación. Es el foco principal de atención y acción del usuario.
   - **Componentes típicos**: Editores de texto, selectores de origen de inspiración, visualizadores de escenas, paneles de revisión de cambios.
3. **Writers Room a la Derecha (Persistent Writers Room)**
   - **Función**: Conserva conversación, intervenciones de agentes, perspectivas aisladas y acciones de la Sala para el target actual.
   - **Componentes típicos**: Hilo de mensajes, selector de agentes, tarjetas de propuesta, panel de estados de agentes.

## Diferencia entre Navegación Global y del Proyecto
- **Navegación Global (Rail)**: Permite cambiar entre el Dashboard (múltiples proyectos), configuraciones, o el área de trabajo activa.
- **Navegación de Proyecto (Panel Izquierdo)**: Dependiente de la selección global, detalla la estructura interna de un solo proyecto.

## Target del Chat vs Ubicación Actual
La ubicación actual (Workspace) dicta el contenido principal, pero la Writers Room a la derecha puede establecer un **Target** (contexto) específico para la IA. Por ejemplo, si el usuario navega a la "Semilla" de Story Plan, el Target del chat se establece automáticamente en "Story Plan — Exploración Inicial".

## Estructura del Story Plan
A medida que el usuario avanza, el Story Plan crece. Esta es la propuesta inicial de jerarquía de la información, permitiendo incorporar nuevas secciones sin romper el layout:

```text
Story Plan
├── Inicio del plan (Progresivo)
│   ├── Semilla (Activo / Completado)
│   ├── Exploración (Pendiente / Activo)
│   ├── Direcciones (Pendiente / Activo)
│   └── Base inicial (Pendiente / Activo)
├── Characters
│   ├── (Agregados progresivamente)
├── World Building
│   ├── (Agregados progresivamente)
└── Thematic Questions
    └── (Agregados progresivamente)
```

**Nota**: El Story Plan seguirá creciendo después de la "Base inicial". Las etapas iniciales no reemplazan las secciones de personajes, mundo o temas, sino que estas últimas se alimentarán eventualmente con la información confirmada. No todo dato descubierto en la exploración se promueve automáticamente.
