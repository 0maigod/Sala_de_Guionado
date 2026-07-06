# Copy and Status Language

Este documento define la terminología oficial (copy) y el lenguaje visible que experimenta el usuario en Sala de Guionistas.

## Idioma Principal
Actualmente la UI experimenta una inconsistencia histórica donde se mezcla español e inglés (ej. "Writers Room", "Story Plan" conviven con "Nueva historia", "Personajes").
**Estrategia actual**:
- **No realizar una traducción masiva** hasta definir la internacionalización (i18n).
- **Código técnico**: Siempre en inglés (variables, endpoints, estados de DB).
- **Nueva UI creativa**: Textos descriptivos en **Español** para la comodidad del usuario latinoamericano (ej. "Empezar exploración", "La Sala construirá..."), manteniendo términos de dominio propios ("Story Plan", "Showrunner", "Canon").

## Tabla de Lenguaje Visible (Estados Técnicos vs Copy)

| Estado técnico | Copy para usuario |
|----------------|-------------------|
| `pending` | En espera |
| `running` | La Sala está trabajando |
| `processing` | Procesando / VONCLO está pensando |
| `partially_completed` | Completado con observaciones |
| `completed` | Completado |
| `failed` | No se pudo completar |
| `retry` | Reintentar |
| `draft` | Borrador |
| `non-canonical` | Todavía no forma parte de la historia / Inspiración |
| `saved` | Guardado |
| `saving` | Guardando |
| `restored` | Sesión recuperada |
| `stale` | Hay una versión más reciente |

## Reglas de Copy
1. **Evitar lenguaje de infraestructura**:
   - *Incorrecto*: "Ejecución FAILED con código 500".
   - *Correcto*: "No se pudo completar. Intenta nuevamente."
2. **Evitar Run IDs**: Los UUIDs o hashes de ejecución no deben ser la información principal.
3. **No sugerir que la IA aprueba**:
   - *Incorrecto*: "VONCLO actualizó la historia."
   - *Correcto*: "VONCLO preparó una dirección para que la revises."
4. **Respetar la fase de aprobación**:
   - *Incorrecto*: Botón "Aplicar al canon" antes de que la propuesta sea validada.
   - *Correcto*: Botón "Confirmar como base inicial".
5. **Diferenciar estado exploratorio**:
   - *Incorrecto*: "Esta información ya forma parte del proyecto" (al introducir una Semilla).
   - *Correcto*: "Esta información se guarda como inspiración, no es canon."
6. **Agencia de los agentes**:
   - Usar "Sala" para referirse a la experiencia genérica o al conjunto.
   - Usar nombres de agentes específicos cuando la autoría importe (ej. "Según Bartis...").
   - Reservar la palabra "canon" exclusivamente para el contenido confirmado estructuralmente.
