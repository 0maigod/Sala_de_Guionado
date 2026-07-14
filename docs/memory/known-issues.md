# Known Issues

### Falsos Negativos en Vitest con Inferencia Local Prolongada
- **Descripción:** Vitest puede terminar silenciosamente procesos prolongados de OpenClaw (ejecución de binarios locales `gemma4:12b` u otros modelos pesados a través de `spawn`) devolviendo un `exit code 0` pero con `stdout` vacío.
- **Validación:** El comportamiento **no se reproduce en shell** ni en la ejecución directa fuera de Vitest (por ejemplo, al ejecutar scripts independientes). Los modelos locales no están agotando el contexto ni incurriendo en OOM, sino que es un artefacto de los worker threads o timers internos de Vitest.
- **Acción a tomar:** Las pruebas pesadas (E2E) con modelos locales (como la prueba de OpenClaw de Direcciones Narrativas) deben ejecutarse mediante un **acceptance runner separado** (p.ej. usando `tsx` y un script directo como `test:directions-openclaw-real`) y no como un gate bloqueante de la suite unitaria/integración.
- **Impacto:** Las pruebas normales (lógica de dominio y arquitectura) continúan usando mocks o ejecutores controlados para Vitest sin inconvenientes.

*Estado:* `[accepted]`
