# ADR 0024: Default Showrunner Routing and Explicit Specialist Invocation

**Fecha**: 2026-07-03
**Estado**: `[accepted]`

## Contexto
El [ADR-0019](ADR-0019-narrative-governance-and-showrunner-authority.md) definió que VONCLO es la autoridad editorial (Showrunner) y los demás agentes generan perspectivas aisladas.
Se requiere definir cómo se traduce esa gobernanza en el comportamiento interactivo del chat (routing por defecto e invocación explícita).

## Decisión
1. **Showrunner Predeterminado**: VONCLO es el interlocutor predeterminado de Writers Room. VONCLO no se representa como un chip seleccionable, sino que es el *fallback* natural.
2. **Ausencia de selección**: Si el usuario no selecciona ni invoca especialistas (chips opcionales):
   - el turno se dirige a VONCLO;
   - no se ejecutan todos los especialistas por descarte;
   - "ninguno seleccionado" significa "VONCLO por defecto".
3. **Invocación explícita**: Los especialistas se convocan explícitamente mediante:
   - selector en UI;
   - menciones con `@`;
   - una acción de workflow claramente identificada.
4. **Roles inmutables**: Seleccionar un especialista no lo convierte en Showrunner.
5. **Selector por Turno**: La selección manual de especialistas es efímera y se aplica a un único turno. Una vez que el mensaje es aceptado por el servidor, el selector vuelve al estado predeterminado, que enruta a VONCLO.
6. **Manejo de Errores y Reintentos**:
   - Si el envío falla antes de que el servidor lo acepte, se conserva la selección para permitir reintentar cómodamente.
   - Si el servidor aceptó el turno pero luego falla el agente en la ejecución, el compositor de la UI ya debe haber vuelto a VONCLO. Sin embargo, el botón "Reintentar" reutiliza el routing original del turno fallido, sin necesidad de reseleccionar.
7. **Aislamiento**: Si se convocan varios especialistas (ver [ADR-0019]):
   - trabajan aislados;
   - no leen respuestas de otros;
   - la UI no debe representar el resultado como consenso.
8. **Resolución dinámica**: VONCLO debe resolverse por rol o asignación canónica de Showrunner, no por un fallback rústico al agente `main`. La lista de agentes de la UI debe provenir de asignaciones reales del proyecto, no harcodeada.
9. **Fallos y Fallbacks**: Si VONCLO no está disponible, se muestra un error recuperable; no se enruta silenciosamente a otro agente ni se simula la respuesta. La aplicación puede incorporar en el futuro un modo de selección persistente de especialistas durante la sesión, pero deberá ser una acción independiente, explícita y muy visible.

## Consecuencias
- **Positivas**: Evita consumo innecesario de tokens disparando especialistas cuando el autor sólo quiere dialogar con el Showrunner. Clarifica expectativas.
- **Negativas / Trade-offs**: La UI (especialmente el selector) necesita estados muy claros para que el usuario no confunda "ninguno seleccionado" con "no hay agentes trabajando".

## Fuera de alcance
- Arquitectura de la base de datos para almacenar el historial de enrutamiento (ya cubierto por los eventos del chat).
- System prompts.

## Relación con otros ADRs
- Complementa y operacionaliza el **[ADR-0019](ADR-0019-narrative-governance-and-showrunner-authority.md)** para la experiencia de usuario.
