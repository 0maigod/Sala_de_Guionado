```markdown
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may
all differ from your training data.

Read the relevant guide in `node_modules/next/dist/docs/` before writing any
Next.js code.

Heed all deprecation notices.

<!-- END:nextjs-agent-rules -->

# Infraestructura y Contenedores

Este proyecto utiliza **OrbStack** como motor de contenedores en lugar de
Docker Desktop para macOS.

Aunque los comandos, por ejemplo `docker compose up -d`, siguen los estándares
de Docker, debes tener en cuenta que el entorno subyacente es OrbStack.

Si existen problemas de red, acceso al daemon, volúmenes o contenedores,
consulta el estado de OrbStack y no asumas que Docker Desktop está instalado
o en ejecución.

# Sala de Guionistas — Required Project Context

Antes de planificar o modificar código de la aplicación, lee:

1. `SKILL.md`
2. `PROJECT_CONTEXT.md`
3. `docs/memory/index.md`
4. `docs/memory/current-state.md`
5. `docs/memory/system-invariants.md`

Luego inspecciona:

- los documentos de dominio relevantes en `docs/`;
- los ADR relacionados en `docs/decisions/`;
- el código real;
- el esquema y las migraciones;
- los tests afectados;
- la configuración efectiva.

`SKILL.md` contiene mandatos obligatorios de dominio y arquitectura.

`PROJECT_CONTEXT.md` contiene el contexto normativo y las reglas
fundacionales.

`docs/memory/` contiene el estado operativo verificado y el mapa de
implementación.

La memoria no reemplaza:

- código;
- migraciones;
- tests;
- ADR;
- documentación normativa.

Si estas fuentes contienen reglas incompatibles, no resuelvas el conflicto
silenciosamente.

Registra la contradicción como `[open-question]` y repórtala antes de ejecutar
un cambio arquitectónico significativo.

# Project Memory Protocol

## Propósito

La memoria técnica viva se encuentra en:

```text
docs/memory/
Su objetivo es permitir que cualquier agente pueda conocer:

el estado real actual del proyecto;
las invariantes vigentes;
las decisiones arquitectónicas;
la ubicación de las implementaciones;
los tests que validan cada comportamiento;
el estado del roadmap;
los incidentes relevantes;
las preguntas todavía abiertas.
La memoria debe ser:

verificable;
incremental;
concisa;
navegable;
versionada con Git;
portable entre agentes y entornos.
Antes de planificar o modificar código

Debes:

Leer docs/memory/index.md.
Leer docs/memory/current-state.md.
Leer docs/memory/system-invariants.md.
Identificar los módulos y dominios afectados.
Leer las páginas de memoria relacionadas.
Leer los ADR y documentos normativos relacionados.
Inspeccionar código, migraciones y tests reales.
Verificar que las rutas mencionadas por la documentación existan.
Identificar contradicciones o información obsoleta.
Informar cualquier contradicción relevante antes de implementar.
No asumas que:

un roadmap representa código implementado;
un plan fue ejecutado;
un resumen histórico refleja el estado actual;
un test nombrado continúa existiendo;
una ruta antigua continúa vigente;
una implementación actual cumple necesariamente el ADR aprobado.
Después de implementar

Debes:

Ejecutar las verificaciones correspondientes.
Actualizar únicamente las páginas de memoria afectadas.
Actualizar docs/memory/current-state.md cuando cambie el estado efectivo.
Actualizar docs/memory/roadmap-status.md cuando cambie el estado de una
etapa.
Agregar una entrada append-only a
docs/memory/implementation-log.md.
Crear o actualizar un incidente cuando el aprendizaje sea reutilizable.
Marcar contenido reemplazado como superseded.
Conservar las decisiones e información históricas.
Agregar referencias verificables a código, migraciones y tests.
Ejecutar npm run docs:lint.
Informar en el reporte final qué páginas fueron actualizadas.
No actualices fechas o archivos no afectados para simular mantenimiento.

Si la tarea no modifica conocimiento estable, declara:

No memory update required.

Explica brevemente por qué.

Jerarquía normativa

Para determinar qué arquitectura o comportamiento debe respetarse:

ADR aceptado, específico y vigente.
Documentación específica de dominio o arquitectura.
PROJECT_CONTEXT.md.
Documentación general.
Roadmap y propuestas.
Un ADR marcado como superseded no es normativo.

Un documento marcado como [proposed] o [experimental] no representa una
decisión aceptada.

Verificación del estado real

Para determinar qué está efectivamente implementado:

Código, esquema y migraciones actuales.
Tests ejecutables y resultados verificables.
Configuración efectiva.
Memoria técnica vigente.
Documentación y ADR.
Si el código contradice un ADR aceptado:

no cambies el ADR para justificar el código;
no declares que el código representa automáticamente la intención correcta;
registra la desviación;
utiliza [open-question] o needs_review;
informa el impacto.
Reglas de mantenimiento

No debes:

copiar grandes fragmentos de código en la memoria;
describir cada archivo o clase;
copiar outputs completos de tests;
guardar logs crudos;
copiar conversaciones enteras;
incluir secretos o credenciales;
crear páginas vacías;
generar documentación ornamental;
actualizar todos los documentos en cada tarea;
convertir una hipótesis en un hecho;
presentar una tarea planificada como implementada;
borrar historia para ocultar una contradicción.
El código explica cómo funciona.

Los ADR explican por qué se decidió.

La memoria explica:

qué está vigente;
dónde encontrarlo;
qué lo verifica;
qué no debe romperse;
qué falta;
qué cambió.
Estados documentales

Los valores permitidos para el estado de páginas de memoria son:

current
planned
experimental
needs_review
superseded
historical
Las rutas incluidas en verified_against deben existir.

Cuando algo no pudo verificarse, debe indicarse explícitamente:

No verificado;
Pendiente de aceptación;
Necesita revisión;
[open-question].
Verificación mínima antes de cerrar una tarea

Según el alcance del cambio, ejecuta:

npm run docs:lint
npm run lint
npm run typecheck
npm test
npm run build
Usa sólo los comandos que realmente existan en package.json.

No inventes scripts.

Si una verificación no puede ejecutarse, informa:

cuál no se ejecutó;
por qué;
qué riesgo permanece.
Regla final

No realices cambios silenciosos sobre:

invariantes;
canon;
revisiones;
permisos;
gobernanza de IA;
autoridad de VONCLO;
aislamiento de especialistas;
persistencia append-only;
resolución de conflictos;
validación autoritativa en backend.