# ADR 0002: Modelo narrativo estructurado

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
El guion tradicionalmente es tratado como un documento de texto plano formateado. Sin embargo, para permitir que un agente de IA y un usuario colaboren con entendimiento profundo de los arcos, es necesario que las entidades (Personajes, Escenas, Reglas del mundo) sean de primera clase.

## Decisión
El guion y su universo se modelarán mediante entidades fuertemente tipadas y relacionales, y no únicamente como un documento de texto. El "guion" final es una vista renderizada de estas entidades.

## Consecuencias
- El modelo de datos será más complejo desde el día 1.
- Se habilitan análisis de impacto y rastreo de continuidad de alta fidelidad.
- El versionado deberá gestionar entidades granulares y no solo líneas de texto.
