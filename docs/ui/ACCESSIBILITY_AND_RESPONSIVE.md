# Accessibility and Responsive Behavior

Para garantizar que Sala de Guionistas sea usable por diversos perfiles y en diferentes dispositivos, se establecen los siguientes requisitos mínimos de implementación.

## Requisitos de Accesibilidad (A11Y)
- **Navegación por teclado**: Todos los botones, enlaces y campos de formulario deben ser accesibles vía `Tab`. El orden del DOM debe seguir un flujo lógico (generalmente de izquierda a derecha, de arriba abajo).
- **Foco visible**: El estado `:focus` o `:focus-visible` debe estar presente y ser claro. No eliminar el anillo de enfoque nativo o, en su defecto, reemplazarlo por uno de alto contraste.
- **Atributos ARIA básicos**:
  - `aria-selected` para indicar opciones escogidas (ej. selector de origen en la Semilla).
  - `aria-current` para indicar la página o sección activa en la navegación.
  - `aria-live` para anunciar actualizaciones de streaming y progreso de manera sutil (ej. "VONCLO ha respondido"). Usar con moderación (`polite`) para no abrumar lectores de pantalla.
- **Asociación de errores**: Los mensajes de error deben estar vinculados a su campo correspondiente (`aria-describedby` u homólogos).
- **Contraste y Color**: El texto debe mantener ratios de contraste aceptables sobre sus fondos (WCAG AA). La interfaz no debe depender exclusivamente del color para comunicar estado (ej. usar un icono de cruz además del color rojo para errores).
- **Reducción de movimiento**: Respetar `prefers-reduced-motion` evitando animaciones innecesarias si el usuario lo solicita a nivel SO.

## Comportamiento Responsive

Sala de Guionistas fue pensada primariamente como herramienta de escritorio complejo, pero debe degradar con gracia.

### Desktop (Anchos grandes)
- **Navegación izquierda**: Expandida.
- **Workspace central**: Ocupa el espacio principal.
- **Writers Room**: Panel fijo a la derecha (persistent).

### Tablet / Anchos medios
- **Navegación izquierda**: Colapsable a un rail de iconos, liberando espacio.
- **Workspace central**: Ocupa casi todo el espacio.
- **Writers Room**: Permanece como panel lateral, pero puede colapsarse u operar como drawer/offcanvas overlay. *Cerrar visualmente la sala no debe destruir su estado ni el chat en curso*.

### Mobile (Anchos pequeños)
- **Vista apilada**: No intentar mostrar tres columnas comprimidas.
- **Superficie activa**: El Workspace es la vista principal obligatoria.
- **Accesos**: La navegación principal pasa a ser un menú hamburguesa o barra inferior (bottom nav). La Writers Room se vuelve accesible con un Floating Action Button (FAB) persistente o pestaña fija superior/inferior, abriendo un Drawer completo.
- **Preservación de estado**: Cambiar entre vistas en Mobile no debe recargar el iframe o perder el estado en memoria de la UI (borradores, selecciones de agentes).
