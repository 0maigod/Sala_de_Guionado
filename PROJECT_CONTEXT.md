# Project Context: Sala de Guionistas

> **REGLA FUNDACIONAL**: La aplicación gobierna el estado; los agentes
> interpretan, analizan y proponen.

Este documento es el punto de entrada normativo del proyecto. Define las
reglas irrompibles y orienta a cada agente o integrante del equipo hacia la
documentación necesaria.

No reemplaza el código, los tests, los documentos de dominio ni los ADR.

---

## Lectura obligatoria inicial

Antes de proponer cambios estructurales, de dominio o de arquitectura, se debe
leer:

1. [`SKILL.md`](SKILL.md)
2. [`docs/memory/index.md`](docs/memory/index.md)
3. [`docs/memory/current-state.md`](docs/memory/current-state.md)
4. [`docs/memory/system-invariants.md`](docs/memory/system-invariants.md)
5. Los documentos de dominio y ADR relacionados con la tarea.

La Memoria Técnica Viva indica qué está vigente, dónde se encuentra
implementado y qué fuentes deben consultarse. No reemplaza las fuentes
normativas.

---

## Documentación fundacional

Para comprender la visión, el dominio y las decisiones técnicas del proyecto:

1. [Visión y Objetivos](docs/00-vision.md)
2. [Principios del Producto](docs/01-product-principles.md)
3. [Alcance y Stakeholders](docs/02-scope-and-stakeholders.md)
4. [Modelo de Dominio](docs/03-domain-model.md)
5. [Arquitectura del Sistema](docs/04-system-architecture.md)
6. [Motor de Impacto de Cambios](docs/05-change-impact-engine.md)
7. [Gobernanza de IA](docs/06-ai-governance.md)
8. [Calidad, Seguridad y Operaciones](docs/07-quality-security-operations.md)
9. [Requisitos y Criterios de Aceptación](docs/08-requirements-and-acceptance.md)
10. [Roadmap del MVP](docs/09-mvp-roadmap.md)
11. [Glosario](docs/10-glossary.md)
12. [Primer corte vertical](docs/11-first-vertical-slice.md)
13. [Modelo inicial de datos](docs/12-initial-data-model.md)
14. [Contratos de API](docs/13-api-contracts.md)
15. [Estrategia de testing](docs/14-testing-strategy.md)

También deben revisarse los
[Architecture Decision Records](docs/decisions/README.md) relacionados con
la tarea.

---

## Autoridad normativa

Para determinar qué comportamiento o arquitectura debe respetarse:

1. ADR aceptado más específico y vigente.
2. Documentación específica de dominio o arquitectura.
3. Reglas fundacionales de este documento.
4. Documentación general y roadmap.

Un ADR marcado como `superseded` no es normativo.

Los planes, roadmaps y documentos con estado `[proposed]` no constituyen una
decisión aceptada.

---

## Verificación del estado implementado

Para determinar qué está efectivamente implementado:

1. Código, esquema y migraciones actuales.
2. Tests ejecutables y resultados verificables.
3. Configuración efectiva del proyecto.
4. Memoria técnica vigente.
5. Documentación y ADR.

El código no puede modificar silenciosamente una decisión normativa.

Si el código contradice un ADR aceptado:

- no se considera que el ADR haya dejado de estar vigente;
- no se corrige la documentación para justificar el código;
- se registra la desviación en `docs/memory/open-questions.md`;
- se etiqueta como `[open-question]` o `needs_review`;
- se informa antes de realizar cambios arquitectónicos relacionados.

---

## Clasificación de decisiones

Toda decisión o información documental debe identificarse como:

- `[accepted]`: decisión formal y vigente.
- `[proposed]`: propuesta en revisión.
- `[experimental]`: prueba o prototipo.
- `[open-question]`: decisión pendiente.
- `[superseded]`: decisión reemplazada, conservada por historia.
- `[historical]`: información relevante únicamente como antecedente.

No debe presentarse un plan como una implementación terminada.

---

## Reglas Inquebrantables para Desarrollo y Agentes

1. **Prohibido hacer cambios silenciosos**

   No se pueden modificar silenciosamente las invariantes del sistema, el
   modelo de permisos ni la estructura del canon.

2. **ADR para cambios fundacionales**

   Se exige la creación y aprobación de un nuevo ADR antes de alterar una
   decisión fundacional vigente.

3. **Historia lineal y transaccional**

   La historia es lineal durante el MVP, sin ramas. Restaurar crea una nueva
   revisión. Los conjuntos de operaciones aprobadas se aplican mediante una
   única transacción atómica.

   Referencias: ADR-0008 y ADR-0009.

4. **No existe mutación directa del canon por IA**

   Las salidas de IA son perspectivas, candidates, artefactos o propuestas.
   Deben validarse y nunca alteran directamente el canon.

   Referencias: ADR-0001, ADR-0003 y ADR-0009.

5. **Validación autoritativa en backend**

   El servidor no confía en selecciones, IDs, operaciones ni resultados de
   dry-run enviados por el cliente. Toda operación se revalida en backend.

   Referencia: ADR-0016.

6. **Resolución estricta de conflictos**

   No existen force merges automáticos ante conflictos de versión optimista.
   Una versión obsoleta exige relectura, replanificación y nueva decisión
   humana.

   Referencia: ADR-0017.

7. **Autoridad editorial unificada y aislamiento**

   Los especialistas trabajan de forma aislada y no debaten ni votan. La
   consolidación es mecánica. VONCLO adopta, rechaza o conserva tensiones y
   produce borradores narrativos, pero no ejecuta operaciones técnicas de
   base de datos ni modifica el canon.

   Referencia: ADR-0019.

8. **La aplicación orquesta**

   La aplicación selecciona participantes, controla contexto, concurrencia,
   permisos, validación, persistencia, propuestas, dry-runs y revisiones.
   OpenClaw ejecuta agentes y Ollama realiza inferencia.

9. **Separación de estados narrativos**

   Conversación, perspectiva, candidate, contenido acordado, propuesta y
   canon son estados diferentes. Un borrador de personaje o relación no es
   una entidad canónica.

10. **Trazabilidad obligatoria**

    Toda salida relevante debe conservar procedencia, versión de contexto,
    agente, ejecución, fuentes y revisión base cuando corresponda.

11. **Pruebas y documentación**

    Todo cambio lógico o estructural debe actualizar o agregar pruebas.
    Cuando cambie conocimiento estable del proyecto, también debe actualizarse
    la Memoria Técnica Viva.

12. **Protección del contenido**

    No deben exponerse secretos, credenciales, guiones ni contenido sensible a
    servicios externos sin autorización explícita y configuración aprobada.

---

## Memoria Técnica Viva

La memoria operativa se encuentra en:

- [Índice](docs/memory/index.md)
- [Estado actual](docs/memory/current-state.md)
- [Invariantes verificadas](docs/memory/system-invariants.md)
- [Mapa de arquitectura](docs/memory/architecture-map.md)
- [Mapa de dominio](docs/memory/domain-map.md)
- [Estado del roadmap](docs/memory/roadmap-status.md)
- [Preguntas abiertas](docs/memory/open-questions.md)
- [Registro de implementación](docs/memory/implementation-log.md)

La memoria:

- debe contrastarse con código, migraciones y tests;
- no modifica decisiones normativas;
- no reemplaza ADR;
- no debe contener secretos;
- debe actualizarse incrementalmente;
- debe conservar la historia;
- debe marcar explícitamente información no verificada.

---

## Estado y objetivo inmediato

El estado detallado y verificado del proyecto se mantiene en:

[`docs/memory/current-state.md`](docs/memory/current-state.md)

El roadmap reconciliado se mantiene en:

[`docs/memory/roadmap-status.md`](docs/memory/roadmap-status.md)

Este documento no debe duplicar esos estados, para evitar que se vuelva
obsoleto.

---

*Última revisión normativa: 2026-07-13*  
*Estado: `[accepted]`*