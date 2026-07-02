# ADR-0020: OpenClaw como catálogo externo y runtime de agentes

## Contexto

La aplicación de Sala de Guionistas ya implementa:
- gobernanza narrativa;
- especialistas aislados;
- consolidación mecánica;
- VONCLO como autoridad editorial;
- revisión humana;
- dry-run;
- aplicación append-only;
- auditoría y revisiones.

Actualmente parte de la lógica presupone o registra agentes narrativos conocidos por la aplicación (listas fijas o hardcodeadas).

La nueva decisión es que **OpenClaw** sea la fuente de verdad sobre qué agentes existen, sus identidades, workspaces, skills, modelos y configuración operativa. 

Nuestra aplicación no debe crear, modificar ni eliminar agentes en OpenClaw. La aplicación debe:
- descubrir los agentes que OpenClaw ofrece;
- representarlos gráficamente;
- permitir vincularlos a proyectos;
- asignarles un rol operativo local;
- invocarlos por su agentId externo;
- registrar sus ejecuciones;
- mantener la gobernanza del workflow y del canon.

## Decisión

1. OpenClaw es la fuente de verdad para:
   - qué agentes existen;
   - agentId;
   - nombre e identidad;
   - workspace;
   - skills;
   - modelo;
   - tools;
   - sandbox;
   - sesiones operativas.

2. La aplicación es la fuente de verdad para:
   - proyectos;
   - asignación de agentes a proyectos;
   - rol operativo dentro del workflow;
   - si un agente es obligatorio u opcional;
   - contrato de salida esperado;
   - orden de ejecución;
   - aislamiento;
   - contexto entregado;
   - agent_runs;
   - perspectivas;
   - consolidación;
   - VONCLO;
   - aprobaciones humanas;
   - canon y revisiones.

3. La aplicación no puede:
   - crear agentes en OpenClaw;
   - editar sus workspaces;
   - editar IDENTITY.md, SOUL.md o AGENTS.md;
   - modificar skills;
   - cambiar tools;
   - eliminar agentes de OpenClaw.

4. La integración de catálogo será read-only.

5. Ningún agente descubierto se incorpora automáticamente a un proyecto.

6. El usuario debe asignar explícitamente cada agente a:
   - un proyecto;
   - un executionRole;
   - un outputContract;
   - una política required/optional.

7. La lógica de la aplicación no debe depender del nombre de un agente.

8. Un agente retirado de OpenClaw no se elimina de la historia local. Se marca como unavailable para ejecuciones futuras.

9. La gobernanza definida en ADR-0019 no cambia.

10. OpenClaw continúa siendo un ejecutor intercambiable detrás de AgentExecutor.

## Consecuencias

- Los agentes pueden agregarse, quitarse o renombrarse sin modificar el workflow.
- La aplicación necesita sincronización y caché local de metadata.
- La disponibilidad externa debe manejarse explícitamente.
- Las ejecuciones históricas deben conservar snapshots.
- Los roles operativos siguen siendo responsabilidad de la aplicación.

## Alternativas rechazadas

- Codificar una lista fija de agentes.
- Crear agentes desde nuestra aplicación.
- Permitir que OpenClaw controle todo el workflow.
- Usar el nombre visible como identificador técnico.
- Borrar registros locales cuando un agente desaparece de OpenClaw.
