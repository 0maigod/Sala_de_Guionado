# ADR 0004: Monolito modular inicial

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Para el desarrollo inicial y validación del MVP de la "Sala de Guionistas", se requiere agilidad y simplicidad operativa sin sacrificar la calidad estructural del dominio narrativo y del motor de impacto.

## Decisión
Se comenzará la arquitectura con un monolito modular, separando lógicamente los límites del dominio (Auth, NarrativeDomain, ChangeEngine, AIGateway), postergando la extracción a microservicios.

## Consecuencias
- Despliegue y operaciones más simples en etapas iniciales.
- Refactorizaciones cruzadas de dominio son menos dolorosas en la etapa de descubrimiento.
- Exige disciplina del equipo para no acoplar fuertemente los módulos internamente.
