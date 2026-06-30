# ADR 0007: Estrategia de proveedores, modelos y orquestación de inteligencia artificial

**Fecha**: 2026-06-26
**Estado**: `[accepted]`

## Contexto
El dominio de inteligencia artificial evoluciona rápidamente. Fijar permanentemente un único proveedor o modelo de IA genera un alto riesgo de dependencia (vendor lock-in) y obsolescencia para la plataforma "Sala de Guionistas". Se necesita una capa de abstracción que permita delegar la resolución técnica de los agentes de IA mientras la aplicación mantiene la seguridad y coherencia del dominio.

## Decisión
Se establece que:
1. **Fase 3A (Ollama Directo)**: Para aislar la complejidad técnica de la validación del impacto narrativo y contratos de Zod, la implementación inicial conectará de manera directa a una instancia local de **Ollama**.
2. **Fase 3B (OpenClaw Gateway)**: OpenClaw Gateway será la capa principal de ejecución y orquestación de agentes distribuidos, difiriéndose a la Fase 3B una vez que el motor de validación interno esté estabilizado.
3. **Agnosticismo**: "Sala de Guionistas" mantendrá agnosticismo respecto del proveedor.
4. **Soporte Híbrido**: Deben admitirse tanto proveedores alojados (cloud) como locales (on-premise/local).
5. **Autoridad del Dominio**: La aplicación conservará autoridad absoluta sobre los permisos, privacidad, contexto inyectado, validación estructural (JSON), auditoría (`agent_runs`) y aprobación granular (`proposal_operations`).
6. **Abstracción de Ejecución (AgentExecutor)**: La infraestructura proveerá un puerto abstracto `AgentExecutor` (reemplazando `AiOrchestrator`), que recibirá solicitudes perfiladas (`ModelProfile`) en lugar de strings de modelos libres.
   - `MockAgentExecutor`: Para pruebas automatizadas inyectando errores determinísticos.
   - `OllamaAgentExecutor`: Ejecutor local primario.
   - `OpenClawAgentExecutor`: Ejecutor para interactuar con la futura API del Gateway (contrato pendiente).
7. **Coordinación de Flujos (Workflow)**: El ruteo de modelos, fallbacks, validación, reintentos de JSON, concurrencia (limitada por `AI_MAX_CONCURRENCY`) y agregación determinística será responsabilidad intrínseca del dominio/aplicación (`ApplicationMultiAgentCoordinator`), NUNCA del ejecutor.
8. **Configuración Operativa**: Los modelos concretos se mantendrán en un `ModelProfileRegistry` configurables mediante variables de entorno.
9. **Modo Local Estricto**: El modo "local-only" no podrá degradar silenciosamente a un proveedor alojado bajo ninguna circunstancia.

Se registra como decisión explícitamente aplazada:
- `[open-question]` **Selección de Proveedor/Modelo Definitivo**: No se seleccionarán modelos explícitos en este ADR. Se elegirán luego de exhaustivas evaluaciones con el hardware real.
- `[open-question]` **Contrato OpenClaw**: No se define la interfaz HTTP de OpenClaw, su adaptación queda diferida.

## Consecuencias
- La aplicación principal se desvincula de las APIs específicas (ej. OpenAI, Anthropic), reduciendo la fragilidad técnica.
- El equipo de desarrollo e investigación puede experimentar con nuevos modelos alterando únicamente la configuración de OpenClaw.
- La garantía de modo local estricto asegura privacidad total para guiones confidenciales, bloqueando fugas accidentales hacia la nube.
