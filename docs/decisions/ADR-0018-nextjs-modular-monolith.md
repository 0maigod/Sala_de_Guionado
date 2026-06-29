# ADR 0018: Next.js como Monolito Modular Estricto

**Fecha**: 2026-06-29
**Estado**: `[accepted]`
**Supersedes**: ADR-0006

## Contexto
El ADR-0006 propuso Next.js o NestJS. Para mantener agilidad pero evitar el acoplamiento típico de los frameworks full-stack, necesitamos definir límites claros de arquitectura.

## Decisión
1. Se adopta **Next.js (App Router)** como framework unificado.
2. La arquitectura interna seguirá un patrón de **Monolito Modular** estricto:
   - `src/app`: Exclusivamente adaptadores HTTP (Route Handlers) e interfaces visuales. Prohibida la lógica de negocio aquí.
   - `src/modules/*/domain`: Lógica de dominio pura.
   - `src/modules/*/application`: Casos de uso.
   - `src/modules/*/infrastructure`: Repositorios e integraciones.
3. Se reemplaza Supertest por peticiones `fetch` estándar contra Next.js en ejecución para pruebas de integración HTTP, y se mantiene Vitest para pruebas modulares internas y test de transacciones.
4. Generación de IDs: Se delega enteramente en la base de datos (PostgreSQL 18 `uuidv7()`).
5. Testing E2E: Se usará Playwright.
6. Mock OIDC: Se permite en desarrollo, verificando criptográficamente JWTs, pero queda expresamente prohibido en producción.

## Consecuencias
- Desacoplamiento total de las reglas del canon narrativo respecto a Next.js.
- Garantía de que Server Actions o Route Handlers son meros proxies a los casos de uso.
- Migraciones SQL versionadas manuales (no usar drizzle push en producción).
- Tablas históricas de canon aseguradas como append-only desde la propia base de datos usando triggers.
