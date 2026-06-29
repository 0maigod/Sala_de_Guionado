# ADR 0007: Estrategia de proveedores, modelos y orquestación de inteligencia artificial

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
El dominio de inteligencia artificial evoluciona rápidamente. Fijar permanentemente un único proveedor o modelo de IA genera un alto riesgo de dependencia (vendor lock-in) y obsolescencia para la plataforma "Sala de Guionistas". Se necesita una capa de abstracción que permita delegar la resolución técnica de los agentes de IA mientras la aplicación mantiene la seguridad y coherencia del dominio.

## Decisión
Se establece que:
1. **OpenClaw Gateway** será la capa principal de ejecución y orquestación de agentes.
2. **Agnosticismo**: "Sala de Guionistas" será agnóstica respecto del proveedor y modelo. La aplicación solicitará *perfiles de capacidad* y no modelos concretos.
3. **Resolución Delegada**: OpenClaw resolverá internamente los agentes, proveedores, modelos primarios y estrategias de fallback.
4. **Soporte Híbrido**: Deben admitirse tanto proveedores alojados (cloud) como locales (on-premise/local).
5. **Aislamiento**: El backend se conectará de manera exclusiva con OpenClaw; el frontend no tendrá acceso directo a los servicios de orquestación de IA.
6. **Autoridad del Dominio**: La aplicación conservará autoridad absoluta sobre los permisos, privacidad, contexto inyectado, validación estructural, auditoría y aprobación.
7. **Interfaz de Integración**: El dominio dependerá de una abstracción denominada `AiOrchestrator`, implementada inicialmente por `OpenClawAiOrchestrator`.
8. **Configuración Operativa**: Los modelos concretos se mantendrán en configuración operativa y se elegirán mediante evaluaciones continuas.
9. **Modo Local Estricto**: El modo "local-only" no podrá degradar silenciosamente a un proveedor alojado bajo ninguna circunstancia.

Se registra como decisión explícitamente aplazada:
- `[open-question]` **Selección de Proveedor/Modelo**: No se seleccionará todavía un proveedor o modelo específico. La selección queda aplazada hasta contar con el primer banco de evaluaciones narrativas.

## Consecuencias
- La aplicación principal se desvincula de las APIs específicas (ej. OpenAI, Anthropic), reduciendo la fragilidad técnica.
- El equipo de desarrollo e investigación puede experimentar con nuevos modelos alterando únicamente la configuración de OpenClaw.
- La garantía de modo local estricto asegura privacidad total para guiones confidenciales, bloqueando fugas accidentales hacia la nube.
