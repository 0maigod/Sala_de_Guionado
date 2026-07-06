# Visual Foundations

Este documento audita y consolida los cimientos visuales de Sala de Guionistas a partir de la implementación actual en Tailwind CSS y el `globals.css`.

*(Nota: Este documento refleja la implementación actual y no inventa un design system nuevo basado en referencias de imágenes conceptuales).*

## A. Tokens Confirmados y Existentes

La aplicación utiliza variables CSS (CSS custom properties) montadas en Tailwind:

**Superficies y Fondos:**
- `--bg-primary`: Fondo principal oscuro general.
- `--bg-secondary`: Paneles y áreas de trabajo.
- `--glass-border`: Bordes sutiles para delimitar paneles sin peso excesivo.
- `--glass-shadow`: Sombra suave para elevación ligera (Glassmorphism sutil).

**Texto:**
- `--text-primary`: Texto principal (alto contraste).
- `--text-secondary`: Texto secundario (contraste medio).
- `--text-muted`: Texto mitigado para metadata, aclaraciones, placeholders.

**Colores de Acento (Principalmente usados para Agentes/Roles):**
- `--accent-purple`: Screenwriter, y acciones/links primarios de creación.
- `--accent-cyan`: Continuity Analyst, estados activos o selecciones.
- `--accent-green`: Narrative Architect, estados de éxito, botones de confirmación ("Apply").
- `--accent-red`: Errores, bloqueos (Locked), estados de rechazo ("Reject").

**Dark Theme Base**:
La interfaz nace con un enfoque de Dark Theme predeterminado ("modo escritor oscuro"), para reducir la fatiga visual prolongada.

## B. Patrones Observados

1. **Jerarquía de paneles**:
   El layout utiliza paneles semi-transparentes o con bordes sutiles (`border border-[var(--glass-border)]`, `bg-white/5`) para dar profundidad a la navegación izquierda y al chat de la derecha, dejando el "Workspace" central con mayor respiro visual.
2. **Señalización por color (Color Coding)**:
   Los agentes tienen un color asignado que se refleja en sus avatares, bordes izquierdos de sus tarjetas de chat y menciones. Esto facilita escanear el chat rápidamente.
3. **Botones de acción**:
   Las acciones destructivas o de estado bloqueado utilizan `--accent-red` con baja opacidad de fondo (`bg-[var(--accent-red)]/10 text-[var(--accent-red)]`).

## C. Propuestas Pendientes y Lineamientos Futuros

A medida que se agregue el flujo de Story Plan ("Semilla"):
- **No depender solo del color**: El color púrpura/cian puede identificar actividad de agentes, pero un estado "Seleccionado" en un formulario debe incluir cambios estructurales (borde más grueso, icono de check) para accesibilidad.
- **Ruido visual**: El área creativa central debe tener menor ruido visual que los paneles de diagnóstico. Los paneles técnicos (como visualizadores JSON) deben poder ocultarse.
- **Botón Primario (CTA)**: El CTA principal de un flujo (ej. "Empezar exploración") debe ser inequívoco y destacarse del resto de botones grises/sutiles (ej. un gradiente sutil o color de relleno sólido).
- **Las referencias visuales son intención, no píxeles exactos**: Las imágenes provistas por diseño son guías de concepto; el desarrollo implementará usando los utilitarios de Tailwind actuales para evitar la proliferación de CSS custom.
