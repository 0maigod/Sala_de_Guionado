# Project Context: Sala de Guionistas

> **REGLA FUNDACIONAL**: La aplicación gobierna el estado; los agentes interpretan, analizan y proponen.

Este documento sirve como mapa de lectura inicial del proyecto y define las reglas irrompibles que todo agente e integrante del equipo debe respetar.

## Orden de Lectura Sugerido

Para comprender la visión, el dominio y las decisiones técnicas de este proyecto, por favor lee los documentos en el siguiente orden:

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

Además, es vital revisar los [Architecture Decision Records (ADRs)](docs/decisions/README.md) aceptados, que ahora cubren stack tecnológico, orquestación IA, revisiones, identificadores, dependencias, dry-runs, resolución estricta de conflictos y gobernanza narrativa (ADR-0019).

## Resolución de Contradicciones

Ante cualquier contradicción en la documentación o entre el código y la documentación, la jerarquía de verdad es la siguiente:
1. **ADRs Aceptados** prevalecen sobre cualquier otro documento.
2. **Documentación específica** (ej. dominio, motor de impacto) prevalece sobre este documento general.

## Clasificación de Decisiones

Toda decisión o información en la documentación debe estar etiquetada claramente como:
- `[accepted]` - Decisiones formales y acordadas.
- `[proposed]` - Propuestas en revisión.
- `[experimental]` - Pruebas o prototipos.
- `[open-question]` - Decisiones pendientes de definición.

## Reglas Inquebrantables para Desarrollo y Agentes

1. **Prohibido hacer cambios silenciosos**: No se pueden modificar silenciosamente las invariantes del sistema, el modelo de permisos, ni la estructura del canon.
2. **ADR para cambios fundacionales**: Se exige la creación y aprobación de un nuevo ADR antes de alterar cualquier decisión fundacional.
3. **Historia Lineal y Transaccional**: La historia es lineal (sin ramas en MVP), restaurar crea nueva revisión, y los conjuntos de propuestas se aplican en una única transacción atómica (ADR-0008, ADR-0009).
4. **No hay Mutación IA Directa**: Las propuestas generadas se validan (ADR-0009) y no alteran directamente el canon (ADR-0001, ADR-0003).
5. **Validación Autoritaria en Backend**: El servidor no confía ciegamente en selecciones o dry-runs del cliente; revalida rigurosamente la coherencia de los grafos operativos (ADR-0016).
6. **Resolución Estricta**: No existen fusiones automáticas (force merges) ante conflictos de versión optimista. Se fuerza siempre a una replanificación formal y aprobación humana (ADR-0017).
7. **Autoridad Editorial Unificada y Aislamiento**: Los agentes analistas operan en aislamiento sin debatir. Toda autoridad editorial recae en VONCLO (Showrunner), quien produce borradores narrativos pero no emite operaciones técnicas de base de datos directas (ADR-0019).

---

*Última actualización: 2026-06-30*
*Estado: `[accepted]`*
