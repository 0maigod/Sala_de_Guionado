# Decision Log de UI

**Propósito**: Registro liviano (ADR "lite") para decisiones de interfaz gráfica y experiencia de usuario que no justifican un Documento de Arquitectura (ADR) completo, pero requieren un registro histórico para no re-discutirlas en el futuro.

## Formato
```markdown
## YYYY-MM-DD — Título
**Estado**: Decidido / Experimental / Pendiente
**Decisión**: ...
**Motivo**: ...
**Impacto**: ...
**Relacionado con**: ...
```

---

## 2026-07-03 — Navegación de Story Plan
**Estado**: Decidido
**Decisión**: Story Plan usa el icono de cuatro rectángulos (`LayoutDashboard`) en el rail global.
**Motivo**: Convención heredada del diseño base. Representa la "estructura" general.

## 2026-07-03 — Ubicación del Writers Room
**Estado**: Decidido
**Decisión**: Writers Room permanece a la derecha en la versión Desktop como panel persistente (`rightPanel`).
**Motivo**: Permite consultar el chat mientras se redacta o configura material en el espacio central.

## 2026-07-03 — VONCLO como Showrunner Predeterminado
**Estado**: Decidido
**Decisión**: VONCLO es el interlocutor por defecto. La selección de cero especialistas significa enrutar a VONCLO.
**Motivo**: Evita costo de inferencia de ejecutar todo el catálogo si el autor solo quiere consejo editorial general.
**Relacionado con**: [ADR-0024](../decisions/ADR-0024-default-showrunner-routing-explicit-invocation.md)

## 2026-07-03 — Selección Explícita de Agentes
**Estado**: Decidido
**Decisión**: La invocación de agentes especializados debe ser explícita (selector o @mención) y temporal.
**Motivo**: El rol de Showrunner (VONCLO) no es reemplazable, los demás son consultores puntuales.

## 2026-07-03 — Etapas Iniciales de Story Plan
**Estado**: Decidido
**Decisión**: La etapa inicial muestra 4 pasos progresivos: Semilla, Exploración, Direcciones, Base inicial.
**Motivo**: Ordenar la fragmentación caótica de ideas iniciales en un funnel claro hacia el canon estructurado.

## 2026-07-03 — Opciones de Semilla
**Estado**: Decidido
**Decisión**: La entrada inicial distingue visual y semánticamente 5 orígenes: idea, noticia, imagen, personaje, proyecto anterior.
**Motivo**: Guía al usuario y establece un metadato útil para los LLMs (el prompt de exploración varía si la semilla es una imagen vs si es una idea textual suelta).

## 2026-07-03 — Aclaración de Inspiración vs Canon
**Estado**: Decidido
**Decisión**: La primera pantalla (Semilla) aclarará de forma explícita que el contenido vertido es "inspiración" y "no es canon".
**Motivo**: Gestionar expectativas y proteger la integridad de las revisiones históricas.

## 2026-07-03 — Ocultamiento de Detalles Técnicos
**Estado**: Decidido
**Decisión**: Los detalles técnicos (Run IDs, trazas de errores, logs de OpenClaw) no aparecerán como contenido principal en la vista de edición.
**Motivo**: Rompen la inmersión narrativa del guionista.

## 2026-07-03 — Referencias Visuales como Concepto
**Estado**: Decidido
**Decisión**: La referencia visual (mockup) provista es una guía de intención, no un contrato pixel-perfect.
**Motivo**: El desarrollo utilizará los tokens existentes de Tailwind (`--accent-purple`, `--glass-border`, etc.) para mantener consistencia.

## 2026-07-07 — Refactor UX de Exploración Estructurada
**Estado**: Decidido
**Decisión**: El workspace central es la superficie de edición estructurada de la exploración del Story Plan, operando con auto-guardado local/remoto. Writers Room es la superficie conversacional y de asistencia contextual (no es el lugar primario de respuesta). Las respuestas no ingresan al Canon.
**Motivo**: Evitar confusión entre conversaciones libres, propuestas de LLM, borradores del usuario y acuerdos para la exploración. Reubica al usuario en control del texto final.
**Relacionado con**: [ADR-0022](../decisions/ADR-0022-progressive-story-plan-writers-room.md)
