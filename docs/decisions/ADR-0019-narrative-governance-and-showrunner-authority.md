# ADR 0019: Gobernanza narrativa, perspectivas aisladas y autoridad del Showrunner

## Contexto

Sala de Guionistas fue concebida bajo el modelo editorial “OpenClaw Narrative Writer’s Room v2”.

La plataforma utiliza múltiples agentes de inteligencia artificial, pero su funcionamiento no debe convertirse en una cadena de producción donde varios agentes colaboran para escribir colectivamente un texto o donde una agregación automática produce una respuesta por consenso.

La inteligencia narrativa de la sala no reside en un promedio de agentes. Reside en el criterio editorial aplicado por un Showrunner explícito, denominado VONCLO.

Los agentes especializados generan perspectivas independientes. VONCLO interpreta esas perspectivas, selecciona, rechaza, conserva tensiones y produce el texto solicitado. El autor humano conserva la última decisión.

La aplicación gobierna el estado, el canon, las revisiones, los permisos y la trazabilidad.

OpenClaw, Ollama u otros sistemas de IA actúan como ejecutores intercambiables. No son la fuente de verdad ni la autoridad editorial del producto.

## Drivers de decisión

La decisión debe priorizar:

- diversidad real de perspectivas;
- aislamiento entre agentes;
- ausencia de consenso automático;
- autoridad editorial explícita;
- control humano final;
- trazabilidad de decisiones;
- separación entre análisis y escritura;
- separación entre IA y canon;
- independencia respecto del ejecutor de agentes;
- memoria estructurada fuera del chat.

## Opciones consideradas

- **Opción A: agentes colaborativos que comparten respuestas**
  Los agentes leen las respuestas de otros y construyen iterativamente un resultado común.
  *Resultado:* rechazada.
  *Motivos:* reduce diversidad; favorece convergencia temprana; produce contaminación entre perspectivas; dificulta atribuir decisiones; puede generar consenso artificial.

- **Opción B: agentes aislados con consolidación por votación o promedio**
  Los agentes trabajan en aislamiento, pero el sistema selecciona resultados por mayoría, puntuación o promedio.
  *Resultado:* rechazada.
  *Motivos:* confunde repetición con calidad; elimina perspectivas minoritarias; no representa criterio editorial; puede borrar contradicciones productivas.

- **Opción C: perspectivas aisladas y decisión explícita del Showrunner**
  Los agentes trabajan en aislamiento y generan perspectivas especializadas.
  Una consolidación mecánica organiza los resultados sin resolverlos.
  VONCLO recibe: solicitud humana; canon relevante; principios narrativos del Showrunner; principios narrativos del proyecto; memoria viva del proyecto; perspectivas independientes; coincidencias; desacuerdos; preguntas abiertas.
  VONCLO selecciona una dirección editorial y produce el formato solicitado.
  *Resultado:* seleccionada.

## Decisión

Registrar las siguientes reglas como decisiones arquitectónicas y narrativas obligatorias.

### 1. Los agentes especializados producen perspectivas

Los agentes especializados:
- analizan desde una disciplina concreta;
- producen diagnósticos, riesgos, preguntas, opciones o advertencias;
- no producen la versión narrativa final;
- no modifican canon;
- no aprueban cambios;
- no escriben directamente en tablas históricas.

Los perfiles concretos podrán incluir dramaturgia, psicología de personajes, continuidad, script doctor y provocación narrativa.
Sus nombres, personalidad detallada, system prompts, herramientas y modelos se definirán en la configuración operativa de OpenClaw u otro ejecutor. El ADR no debe incluir los system prompts completos de los agentes.

### 2. Los agentes trabajan en aislamiento

Durante una misma sesión de perspectivas:
- todos reciben el mismo base_revision_id;
- todos reciben el mismo snapshot lógico del proyecto;
- cada agente recibe únicamente el contexto necesario;
- ningún agente recibe las respuestas de los demás;
- cada perspectiva se persiste individualmente;
- una perspectiva minoritaria no se elimina por falta de coincidencias.

### 3. No existe consenso automático

La plataforma no debe:
- votar;
- promediar;
- seleccionar la opción más mencionada;
- considerar verdadera una perspectiva porque varios agentes coinciden;
- ocultar desacuerdos;
- convertir puntuaciones en decisiones editoriales.

Las coincidencias pueden registrarse, pero no determinan la decisión.

### 4. La consolidación previa es mecánica

El sistema puede:
- validar esquemas;
- normalizar categorías;
- agrupar por entidad;
- detectar duplicados exactos;
- conservar procedencia;
- ordenar;
- mostrar coincidencias;
- mostrar contradicciones;
- mostrar preguntas abiertas.

El sistema no puede resolver cuál perspectiva es narrativamente correcta.

### 5. VONCLO es el Showrunner

VONCLO es el único rol de IA autorizado para producir el artefacto narrativo final solicitado, incluyendo cuando corresponda:
- diagnóstico integrado;
- escaleta;
- tratamiento;
- sinopsis;
- escena;
- diálogo;
- propuesta de reescritura;
- decisión editorial.

VONCLO:
- no busca consenso;
- no promedia;
- no elige por mayoría;
- debe poder adoptar o rechazar perspectivas;
- puede conservar contradicciones productivas;
- debe registrar los criterios aplicados;
- debe distinguir entre decisión editorial y canon;
- no modifica canon;
- no aprueba su propia salida.

La personalidad, el system prompt y las herramientas concretas de VONCLO se definirán en OpenClaw o en el ejecutor seleccionado.

### 6. El autor humano conserva la autoridad final

Todo output de VONCLO se almacena como:
- artefacto editorial;
- propuesta;
- borrador;
- diagnóstico;
- o resultado pendiente de revisión.

Nunca se convierte automáticamente en canon.
El autor humano puede: aceptar; editar; rechazar; solicitar una nueva sesión; iniciar un ChangeRequest; aprobar operaciones mediante el flujo existente.

### 7. La aplicación conserva la gobernanza

La aplicación debe controlar:
- selección de agentes;
- contratos de salida;
- aislamiento;
- revisión base;
- contexto autorizado;
- workflow;
- persistencia;
- trazabilidad;
- permisos;
- memoria;
- aprobación;
- aplicación de cambios.

OpenClaw, Ollama u otro ejecutor no puede reemplazar estas responsabilidades.

### 8. OpenClaw será un ejecutor intercambiable

Cuando se incorpore OpenClaw, podrá encargarse de:
- ejecutar agentes;
- cargar skills;
- seleccionar modelos;
- administrar herramientas;
- mantener sesiones;
- aplicar fallbacks;
- ejecutar tareas concurrentes.

La aplicación seguirá siendo responsable de definir:
- qué agentes participan;
- qué puede producir cada rol;
- cómo se organiza la sesión;
- quién puede escribir;
- qué resultado puede convertirse en propuesta;
- qué requiere aprobación.

### 9. La memoria vive fuera del chat

Deben distinguirse:
- principios narrativos generales del Showrunner;
- memoria viva del sistema;
- principios narrativos del proyecto;
- memoria viva del proyecto.

La conversación no es fuente de verdad.
La memoria:
- se almacena de forma estructurada;
- se modifica por entidades o campos;
- tiene versión y procedencia;
- no se reescribe completamente por una salida de IA;
- no se promueve automáticamente de proyecto a sistema.

## Consecuencias positivas

- preservación de diversidad;
- decisiones narrativas auditables;
- separación clara entre análisis y escritura;
- menor riesgo de consenso artificial;
- independencia respecto del proveedor o ejecutor;
- autoridad humana explícita;
- compatibilidad con Ollama y OpenClaw;
- posibilidad de evaluar cada perspectiva por separado.

## Consecuencias negativas

- mayor cantidad de ejecuciones;
- mayor latencia;
- mayor consumo de contexto y cómputo;
- necesidad de persistir perspectivas;
- necesidad de diseñar un Showrunner robusto;
- workflow más complejo;
- posibilidad de desacuerdos sin resolución automática;
- necesidad de interfaces para inspeccionar perspectivas.

## Restricciones

- Ningún agente especializado escribe la escena final.
- Sólo VONCLO produce el artefacto narrativo final.
- VONCLO tampoco modifica canon.
- Ningún agente lee las perspectivas de otro antes de finalizar la suya.
- No existe votación ni promedio.
- La consolidación mecánica no toma decisiones narrativas.
- Toda perspectiva conserva procedencia.
- Toda sesión utiliza una revisión base identificable.
- El output final requiere revisión humana.
- OpenClaw no se convierte en fuente de verdad.
- Los system prompts detallados no forman parte de este ADR.
- La configuración operativa de agentes deberá cumplir este ADR.

## Criterios de aceptación

El ADR se considerará correctamente reflejado en el sistema cuando pueda demostrarse que:
- existe una sesión de perspectivas;
- dos o más agentes trabajan en aislamiento;
- sus resultados se persisten por separado;
- los desacuerdos permanecen visibles;
- una perspectiva minoritaria no se elimina;
- VONCLO recibe las perspectivas solamente después de finalizadas;
- VONCLO registra qué adoptó y qué rechazó;
- únicamente VONCLO genera el artefacto narrativo final;
- el artefacto no modifica canon;
- el humano puede rechazarlo;
- cambiar de Ollama a OpenClaw no modifica estas reglas.

## Decisiones aplazadas

- texto exacto de los system prompts;
- personalidad estilística detallada de cada agente;
- modelos utilizados;
- temperaturas;
- herramientas concretas;
- estructura definitiva de skills;
- workspaces de OpenClaw;
- proveedor de inferencia;
- interfaz visual final;
- estrategia de promoción de memoria;
- cantidad máxima de agentes concurrentes.

Estas decisiones se resolverán mediante configuración operativa, documentación de perfiles, skills o ADR posteriores.

## Triggers de revisión

Revisar este ADR si:
- se decide permitir que otro agente escriba el resultado final;
- se introduce colaboración directa entre agentes;
- se incorpora votación o consenso;
- VONCLO deja de ser el único Showrunner;
- se permite que una IA aplique cambios canónicos;
- OpenClaw asume responsabilidades de gobernanza actualmente pertenecientes a la aplicación;
- se modifica la separación entre memoria del sistema y memoria del proyecto.

## Resultado

Los agentes especializados trabajan en aislamiento y producen perspectivas independientes. Una consolidación mecánica organiza esas perspectivas sin resolverlas. VONCLO, como Showrunner explícito, aplica los principios narrativos, selecciona una dirección y produce el artefacto solicitado. El autor humano conserva la decisión final y la aplicación conserva el gobierno del canon, la memoria y el workflow.
