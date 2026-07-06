# Story Plan Workflow

Este documento detalla el flujo completo progresivo del Story Plan, estructurado en etapas que permiten desarrollar una semilla inicial hasta llegar a un canon base.

```mermaid
flowchart LR
    A[Semilla] --> B[Exploración]
    B --> C[Direcciones]
    C --> D[Base inicial]
    D --> E{Aprobación humana}
    E -->|Revisar| B
    E -->|Explorar otra dirección| C
    E -->|Confirmar| F[Story Plan inicial]
```

## Etapa 1 — Semilla
- **Objetivo**: Capturar el punto de partida (inspiración).
- **Entradas posibles**: idea, noticia, imagen, personaje, proyecto anterior.
- **Acciones humanas**: Seleccionar tipo de fuente, ingresar texto/URL, adjuntar archivo, iniciar exploración.
- **Agentes posibles**: VONCLO (por defecto, da la bienvenida e inicia la recolección).
- **Artefactos producidos**: Fuente de inspiración persistida, contexto inicial, thread asociado, sesión de exploración persistida. *(Nota: Nombres lógicos, la implementación física se definirá después).*
- **Estado persistido**: Exploración no canónica. Un proyecto puede tener múltiples exploraciones, pero durante el MVP sólo una ocupa el estado activo principal. Las demás se conservan pausadas/archivadas.
- **Condición para continuar**: Completar el formulario y hacer clic en CTA.
- **Condición para volver atrás**: No aplica (es el inicio).
- **Qué es editable**: El input original antes de enviar.
- **Qué es no canónico**: Toda la semilla.
- **Qué puede convertirse en canon**: Nada directo. Sirve como referencia.
- **Estados de error**: Fallo al persistir, agente inaccesible.
- **Recuperación**: F5 recupera el input guardado en progreso o redirige a la etapa si la semilla ya fue guardada.

### Fuentes no disponibles
Si la fuente de inspiración original deja de estar disponible (ej. URL caída):
- La exploración **no se bloquea ni se borra**.
- Se conserva el snapshot capturado previamente, los metadatos y los artefactos derivados.
- Si se reemplaza, se guarda como una nueva versión sin sobreescribir la original.

## Etapa 2 — Exploración
- **Objetivo**: Descubrir qué interesa realmente al autor; identificar núcleo emocional, detectar protagonista o POV, reconocer mundo, tono y preguntas abiertas.
- **Entradas**: Conversación interactiva con la Sala.
- **Acciones humanas**: Dialogar, solicitar análisis profundo.
- **Agentes posibles**: VONCLO (Showrunner), Especialistas convocados.
- **Artefactos producidos**: Resumen vivo, hipótesis, perspectivas, preguntas abiertas.
- **Qué es no canónico**: Toda la exploración.

## Etapa 3 — Direcciones
- **Objetivo**: Presentar rutas narrativas diferenciadas, permitiendo elegir, combinar, descartar o solicitar nuevas.
- **Artefactos producidos**: Múltiples direcciones (premisa, conflicto, tono, potencial, riesgos).
- **Acciones humanas**: Seleccionar una dirección, pedir cambios, combinar.
- **Qué es no canónico**: Ninguna dirección es canon todavía.

## Etapa 4 — Base Inicial
- **Objetivo**: Convertir una dirección elegida en una propuesta estructurada lista para el canon.
- **Campos conceptuales**: Título provisional, formato, premisa, logline, tema, género, tono, protagonista, conflicto central, mundo.
- **Acciones humanas**: 
  - Confirmar explícitamente como punto de partida ("Preparar como Story Plan inicial").
  - Validar la propuesta generada.
  - Finalizar la aplicación ("Crear Story Plan inicial").
- **Qué es editable**: Todos los campos de la propuesta.
- **Resultado**: Primera promoción aprobada al estado estructurado; esto genera la revisión canónica luego del flujo de validación de doble paso.

## Notas sobre Selección de Agentes
Durante todo el workflow, en la Writers Room adjunta, el **selector de agentes** aplica sólo para un (1) turno. Una vez que el mensaje es aceptado, el selector vuelve a VONCLO por defecto.

## Estados conceptuales del Workflow
- `not_started`: Aún no iniciado.
- `in_progress`: El usuario está trabajando activamente en esta etapa.
- `waiting_for_user`: La IA produjo un artefacto y espera revisión/confirmación.
- `processing`: La Sala está generando información o artefactos.
- `completed`: Etapa validada y cerrada.
- `failed_recoverable`: Hubo un error de IA o de red, pero puede reintentarse sin perder datos.
- `archived`: Exploración descartada o guardada para referencia futura.
*(Los nombres técnicos definitivos se implementarán en base de datos).*
