# ADR-0021: Proyección Operativa para Modelos Locales en OpenClaw

**Fecha:** 2026-07-02
**Estado:** Aceptado
**Relacionado a:** ADR-0020

## Contexto

El piloto de integración del agente BARTIS utilizando OpenClaw con modelos locales (`gemma4:12b` en Ollama) ha demostrado que la orquestación nativa funciona adecuadamente a nivel de transporte y parsing. Sin embargo, se detectó una inestabilidad sistémica (error `incomplete_turn`) cuando la configuración del agente activa la inyección automática del *Workspace* completo (`contextInjection: "always"` o `"auto"`).

La inyección global provoca un aumento desproporcionado del tamaño del *System Prompt* (alcanzando más de 24,000 caracteres debido a documentos fundacionales extensos como `AGENTS.md`, `SOUL.md`, `BOOTSTRAP.md`, etc.). Cuando los modelos locales, que poseen menor capacidad de retención de instrucciones estructurales ("instruction-following" rígido) que los modelos propietarios grandes, se enfrentan a un prompt sistémico tan cargado más las plantillas de control del arnés de OpenClaw, colapsan ignorando el formato JSON esperado.

## Decisión

1. **Desactivar la Inyección Global de OpenClaw para Modelos Locales**: Se configura `contextInjection: "never"` de manera permanente para agentes que operen bajo modelos locales (ej. `bartis`).
2. **Uso de la Proyección Operativa**: La aplicación central (TS/Next.js) asume la responsabilidad de componer una "proyección operativa mínima" (el `AgentExecutionBrief`).
3. **El Brief como Contrato**: La proyección contiene únicamente el `roleSummary`, `responsibilities`, `prohibitions` y el contrato de salida esperado, inyectándolo explícitamente en el `message` o prompt de ejecución.
4. **Solución Provisional**: Esta arquitectura se reconoce como un *workaround* estabilizador para viabilizar el desarrollo del MVP con modelos locales. OpenClaw continúa administrando el agente (transporte, persistencia de llaves de sesión, metadata), pero delega temporalmente el ensambundo semántico del contexto del espacio de trabajo en la aplicación.

## Consecuencias

### Positivas
- Estabilidad inmediata: Los modelos locales pueden producir JSON estricto y útil si el prompt se mantiene conciso y puramente directivo.
- Trazabilidad mejorada: La aplicación ahora domina explícitamente qué instrucciones recibe el agente en cada ejecución (persistido mediante hashes y `executionBriefVersion` en `agent_runs`), mejorando la auditoría de impactos.

### Negativas
- Duplicidad de la Verdad (Riesgo Mitigado): Parte de las responsabilidades del rol que idealmente vivirían en `TOOLS.md` o `IDENTITY.md` dentro de OpenClaw deben ser re-esquematizadas en la base de datos de la aplicación (`agent_execution_briefs`).

## Cumplimiento

Esta estrategia fue probada con éxito a través del protocolo de pruebas A-D de BARTIS (Fase de generalización con el payload JSON `SpecialistPerspectivePayloadSchema`), probando que el aislamiento del payload permite flujos de orquestación estables incluso en modelos como Gemma y Qwen locales.
