# UI States and Feedback

Este documento define el lenguaje visual y semántico de los distintos estados de interacción transversales, garantizando predictibilidad y robustez, como lo dicta `UI_PRINCIPLES.md`.

## Estados Transversales Base

- **empty**: No hay datos (ej. primer inicio, listado sin registros).
  - *Visual*: Placeholder amigable, CTA claro para crear, menor contraste.
- **idle**: Reposo normal esperando interacción.
- **hover / focus**: Interacciones transitorias de puntero/teclado.
  - *Accesibilidad*: El foco debe ser inequívoco y tener alto contraste.
- **selected**: Elemento marcado activamente.
  - *Visual*: Borde destacado, icono indicador, color de fondo sutil. *Atributo*: `aria-selected="true"`.
- **disabled**: Acción no disponible momentáneamente.
  - *Visual*: Opacidad reducida, cursor prohibido o default. No debe desaparecer sin razón lógica.
- **validating / saving / saved**: Ciclo de vida de datos asíncronos.
  - *Visual*: Icono rotativo pequeño o marca de verificación (checkmark) verde/cian temporal.
- **processing / streaming**: Tarea pesada de IA o red en progreso.
  - *Visual*: Skeletons, cursores de texto titilantes, ondas o badges de "Trabajando". (No depender únicamente de un spinner global que bloquea toda la pantalla).
- **partially_completed**: Éxito de la tarea principal pero con advertencias (ej. un especialista falló).
  - *Visual*: Indicador de advertencia (amarillo/naranja).
- **completed**: Tarea exitosa.
  - *Visual*: Feedback positivo (verde sutil, transición suave).
- **failed_recoverable**: Error de red o timeout de LLM, pero el estado local se salvó.
  - *Acción*: Botón "Reintentar" claro y accesible.
- **failed_blocking**: Error crítico donde no se puede proceder (ej. servidor caído, sin permisos).
  - *Visual*: Panel completo con descripción y pasos técnicos.
- **stale**: Los datos en pantalla están desactualizados respecto al servidor.
  - *Visual*: Aviso sutil de "Hay una versión más reciente, recarga para verla".
- **restored**: Sesión recuperada tras un F5.
  - *Visual*: (Opcional) Toast sutil indicando recuperación de borrador.
- **archived**: Elemento oculto o desactivado por el usuario de la vista principal.

## Componentes y su Adaptación de Estados

### Selector de origen (Story Plan Semilla)
- **idle**: Borde normal.
- **selected**: Borde cian o púrpura intenso, check icon, cambio de contraste de fondo.
- **disabled**: En caso de no poder cambiar origen después de iniciada la exploración.

### Writers Room Chat
- **streaming**: Aparición progresiva de texto, scroll auto (opcional/interrumpible por usuario).
- **processing**: (Antes del primer token) "VONCLO está pensando..." en lugar de pantalla estática.

### Regla Principal de Feedback Visual
El estado visual **no debe depender sólo del color**. 
Se deben utilizar combinaciones de:
- Texto descriptivo
- Iconografía (check, alert, info, spinner)
- Cambios de Borde o Grosor
- Etiquetas (Badges)
- Atributos ARIA (para accesibilidad)
