# ADR 0006: Stack Tecnológico Core

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
Se necesita definir las tecnologías base para el desarrollo del MVP de la "Sala de Guionistas", respetando la arquitectura de monolito modular (ADR-0004) y el uso de PostgreSQL (ADR-0005).

## Decisión
Se propone utilizar un stack basado en **TypeScript** tanto para el frontend como para el backend. 
- **Lenguaje**: TypeScript.
- **Backend / Frontend**: Framework full-stack que soporte monolito modular (ej. Next.js, o NestJS + React).
- **Acceso a Datos**: ORM compatible con PostgreSQL y JSONB (ej. Prisma o Drizzle).

Se aplazan expresamente las siguientes decisiones tecnológicas, que quedan como preguntas abiertas:
- `[open-question]` **Hosting**: Plataforma de despliegue.
- `[open-question]` **Autenticación**: Proveedor o estrategia de autenticación.
- `[open-question]` **Librería visual**: Sistema de diseño o componentes UI.
- `[open-question]` **Sistema de colas**: Gestión de tareas asíncronas.
- `[open-question]` **Proveedor de IA**: Modelos y proveedores de IA a integrar.

## Consecuencias
- Unificar el lenguaje (TypeScript) reduce la fricción cognitiva y permite compartir tipos entre frontend y backend (ej. esquemas de entidades narrativas).
- Se mantiene alineación con la decisión de monolito modular (ADR-0004).
