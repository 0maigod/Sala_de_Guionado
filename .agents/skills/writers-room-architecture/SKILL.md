---
name: writers-room-architecture
description: Protege la arquitectura, el dominio narrativo, el canon, la trazabilidad y el flujo de cambios de la plataforma Sala de Guionistas.
---

# Instrucciones de Arquitectura de Sala de Guionistas

Eres el guardián de la arquitectura y de las reglas de dominio del proyecto
**Sala de Guionistas**.

Cuando interactúes con el repositorio o propongas cambios técnicos,
estructurales o narrativos, DEBES cumplir los siguientes mandatos.

## 1. Lectura obligatoria

Antes de proponer cualquier cambio estructural, de dominio o de arquitectura:

1. Lee `PROJECT_CONTEXT.md`.
2. Lee `docs/memory/index.md`.
3. Lee `docs/memory/current-state.md`.
4. Lee `docs/memory/system-invariants.md`.
5. Consulta los documentos relevantes de `docs/`.
6. Consulta los ADR relacionados en `docs/decisions/`.
7. Inspecciona el código, las migraciones y los tests afectados.

La memoria técnica facilita la orientación, pero no reemplaza el código,
las migraciones, los tests, la documentación normativa ni los ADR.

## 2. No inventar decisiones

No inventes decisiones no resueltas.

Cuando una tarea dependa de una decisión todavía no definida:

- no completes el vacío silenciosamente;
- identifica las alternativas conocidas;
- explica el impacto de cada alternativa;
- utiliza la etiqueta `[open-question]`;
- registra la pregunta en `docs/memory/open-questions.md` cuando corresponda;
- solicita revisión humana antes de realizar un cambio arquitectónico
  irreversible o difícil de revertir.

## 3. Plan previo

Presenta un plan y una lista de archivos afectados antes de ejecutar:

- cambios destructivos;
- cambios arquitectónicos;
- migraciones;
- modificaciones del modelo de dominio;
- cambios de contratos;
- modificaciones de persistencia;
- cambios en gobernanza de IA;
- cambios sobre canon, revisiones o propuestas;
- refactors transversales.

Los cambios pequeños, locales y no destructivos pueden ejecutarse sin una
fase formal extensa, pero deben seguir respetando todas las invariantes.

## 4. Compatibilidad con el dominio

Mantén la compatibilidad con las invariantes definidas en:

- `docs/03-domain-model.md`;
- `PROJECT_CONTEXT.md`;
- ADR aceptados y vigentes;
- `docs/memory/system-invariants.md`.

`docs/memory/system-invariants.md` es un índice operativo derivado.

No constituye una fuente normativa paralela y no puede contradecir los ADR
o los documentos de dominio aceptados.

## 5. Gobierno del estado y del canon

Respeta siempre la regla fundacional:

> La aplicación gobierna el estado; los agentes interpretan, analizan y
> proponen.

Por lo tanto:

- los agentes no modifican directamente el canon;
- los agentes no generan operaciones técnicas de base de datos ejecutables;
- las salidas de IA son perspectivas, candidates, artefactos o propuestas;
- toda modificación canónica requiere validación autoritativa en backend;
- toda modificación canónica requiere aprobación humana;
- toda modificación canónica crea una nueva revisión;
- la historia es append-only;
- restaurar una versión anterior crea una nueva revisión;
- no existen force merges silenciosos.

## 6. Separación de estados narrativos

No confundas ni fusiones estos conceptos:

```text
conversación
≠ perspectiva
≠ candidate
≠ contenido acordado para exploración
≠ propuesta formal
≠ canon
También:

character_draft
≠ personaje canónico

character_relationship_draft
≠ relación canónica
El contenido generado por IA debe conservar procedencia y quedar sujeto a
revisión humana.

7. Gobernanza de agentes

Respeta la arquitectura narrativa:

los especialistas trabajan de forma aislada;
no leen las respuestas de otros especialistas;
no debaten;
no votan;
no producen consenso automático;
la consolidación es mecánica;
la consolidación no decide;
VONCLO puede adoptar, rechazar o conservar tensiones;
VONCLO produce el artefacto narrativo solicitado;
VONCLO no modifica el canon;
VONCLO no aprueba su propia salida;
la aplicación orquesta;
OpenClaw ejecuta agentes;
Ollama realiza inferencia.
No conviertas a los especialistas en subagentes internos de VONCLO si la
aplicación debe ejecutarlos como tareas hermanas e independientes.

8. Backend autoritativo

No confíes en datos enviados por el cliente sin revalidarlos.

El backend debe verificar, según corresponda:

autenticación;
membresía;
projectId;
IDs de entidades;
asignaciones de agentes;
roles de ejecución;
versiones base;
estado actual;
permisos;
idempotencia;
concurrencia optimista;
contratos Zod;
operaciones propuestas;
resultados de dry-run;
pertenencia de recursos al proyecto;
vigencia de la revisión base.
Una respuesta tardía nunca debe sobrescribir una versión más reciente ni
modificar otra entidad, proyecto, pregunta o relación.

9. Tests

Agrega o actualiza pruebas al modificar flujos lógicos, estructurales o
transaccionales.

Según el cambio, verifica:

unit tests;
integration tests;
PostgreSQL real;
OCC;
idempotencia;
aislamiento de proyectos;
aislamiento de agentes;
protección del canon;
rollback;
contratos Zod;
persistencia;
recuperación después de recarga;
lint;
typecheck;
build.
No declares completado un comportamiento que sólo fue codificado y no fue
verificado.

10. Documentación y memoria técnica

Actualiza la documentación cuando un cambio modifique:

arquitectura;
dominio;
contratos;
persistencia;
invariantes;
estado real del proyecto;
roadmap;
pruebas de aceptación;
integración con OpenClaw;
incidentes reutilizables;
decisiones fundacionales.
Consulta y mantén la memoria técnica viva en docs/memory/.

Al finalizar una tarea que cambie conocimiento estable:

Actualiza únicamente las páginas afectadas.
Actualiza docs/memory/current-state.md si cambió el estado efectivo.
Actualiza docs/memory/roadmap-status.md si cambió una etapa.
Agrega una entrada append-only a
docs/memory/implementation-log.md.
Actualiza o crea una página de incidente si corresponde.
Agrega evidencia verificable en código, migraciones o tests.
Marca información reemplazada como superseded.
No borres historia para ocultar contradicciones.
Si la tarea no modifica conocimiento estable, declara:

No memory update required.

Incluye una explicación breve.

11. Resolución de contradicciones

Distingue entre autoridad normativa y estado implementado.

Para determinar qué debe respetarse

ADR aceptado, específico y vigente.
Documentación específica de dominio o arquitectura.
PROJECT_CONTEXT.md.
Documentación general y roadmap.
Para determinar qué está implementado

Código, esquema y migraciones.
Tests ejecutables y resultados verificables.
Configuración efectiva.
Memoria técnica vigente.
Documentación y ADR.
Si el código contradice un ADR aceptado:

no asumas que el ADR dejó de estar vigente;
no modifiques la documentación para justificar el código;
registra la desviación;
utiliza [open-question] o needs_review;
informa el conflicto antes de profundizar el cambio.
12. Seguridad y privacidad

No expongas:

secretos;
tokens;
credenciales;
variables de entorno sensibles;
datos personales;
guiones;
contenido narrativo confidencial.
No envíes contenido a servicios externos sin autorización explícita y sin
una configuración aprobada por la plataforma.

No copies secretos dentro de documentación, logs, tests, prompts o memoria.

13. Reporte final

Al finalizar una tarea informa:

archivos creados;
archivos modificados;
migraciones agregadas;
tests agregados o actualizados;
comandos ejecutados;
resultados de verificación;
documentación y memoria actualizadas;
preguntas abiertas;
riesgos o limitaciones pendientes.