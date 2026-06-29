# Calidad, Seguridad y Operaciones

**Propósito**: Definir los atributos de calidad, seguridad, fallos, observabilidad, costos, backups y recuperación.
**Estado**: `[accepted]`
**Última actualización**: 2026-06-26

## Baseline de Seguridad

El sistema debe cumplir en todo momento con los siguientes requerimientos de seguridad y privacidad:
- Autenticación segura de usuarios.
- Autorización granular basada en roles a nivel de proyecto.
- Aislamiento lógico estricto entre proyectos (multi-tenancy segura).
- Gestión segura de secretos (no codificados en el repositorio).
- Cifrado de datos en tránsito (TLS).
- Backups regulares y verificables.
- Auditoría exhaustiva (log inmutable) de cambios de estado y revisiones canónicas.
- Política explícita de seguridad antes de enviar contenido inédito a proveedores de IA externos.

## Recuperabilidad y Fallos

- El sistema debe ser tolerante a fallos transitorios en servicios de IA externos (retry con backoff exponencial).
- Todas las operaciones de escritura que modifican el canon deben estar protegidas por transacciones de base de datos.
- Las revisiones anteriores siempre se deben poder recuperar para restaurar estados válidos (Rollback).

## Costos y Observabilidad

- Monitorizar el uso de tokens y latencia de los LLM externos.
- Asegurar trazabilidad de errores (e.g. Sentry) en toda la plataforma.
