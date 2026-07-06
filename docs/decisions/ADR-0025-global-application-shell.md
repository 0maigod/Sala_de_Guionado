# ADR 0025: Global Application Shell, Project Context and Project Switching

**Fecha**: 2026-07-06
**Estado**: `[proposed]`
**Relacionado a**: ADR-0022, ADR-0024

## Contexto
Actualmente, la aplicación depende del `projectId` extraído de la URL directamente en los componentes de Layout, y la navegación es estática por proyecto. No existe un punto de entrada global claro que permita al usuario autenticado visualizar sus proyectos accesibles, cambiar entre ellos de manera segura, o reanudar su trabajo. 

Además, al ser un Single Page Application (vía Next.js App Router Client Components), el estado local efímero (cachés, tiendas globales de estado como Zustand, y flujos de red como el streaming de la Writers Room) corre el riesgo de filtrarse o reutilizarse erróneamente si un usuario cambia de proyecto sin recargar la página.

## Decisión

1. **Ruta Neutral y Dashboard (`/projects`)**
   - Existirá una ruta `/projects` sin `projectId` que actuará como dashboard.
   - No se cargará un proyecto predeterminado silenciosamente.
   - El dashboard sugerirá "Continuar" basándose en la actividad persistida del usuario, y el selector desplegará únicamente los proyectos accesibles según membresía.

2. **Límites de Layouts de Servidor (Server-Side Authorization)**
   - El shell global (`GlobalShell`) será estrictamente una superficie visual y de navegación.
   - La autorización y autenticación se resuelven en los Server Components y Layouts anidados (`projects/layout.tsx` para 401, `projects/[projectId]/layout.tsx` para 403/404). No se confiará en props o estado del cliente para impedir el acceso.

3. **Particionamiento y Aislamiento de Estado**
   - Las tiendas globales de estado (stores, cachés) deben particionarse o limpiarse explícitamente al cambiar de `projectId`.
   - Como defensa adicional, se utilizará `key={projectId}` en la frontera de ruteo para forzar un remount de la jerarquía React del proyecto, asegurando la destrucción de estados locales. Sin embargo, no se usará como única garantía; las respuestas asíncronas tardías del cliente deben verificar que el `projectId` del contexto no haya mutado.

4. **Flujo de Ejecuciones de IA en Curso**
   - El streaming interactivo actual entre el cliente y el orquestador OpenClaw está acoplado a la conexión HTTP. 
   - Cambiar de proyecto aborta la conexión, y por diseño de OpenClawAgentExecutor (SIGINT en signal abort), cancela la ejecución en el backend.
   - Debido a esto, la UI debe advertir al usuario y pedir confirmación antes de permitir un cambio de proyecto si existe una tarea (`isProcessing`) activa, para evitar cancelaciones silenciosas.

5. **Identidad Visible**
   - El `GlobalShell` contendrá el avatar real del usuario (nombre, correo) proveniente de la autenticación verdadera. Se elimina cualquier fallback silencioso a "usuarios predeterminados" en la base de datos. Si la sesión expira, se requiere un redireccionamiento a login o un error 401.

## Consecuencias

### Positivas
- Aislamiento riguroso del estado del proyecto, previniendo fuga de datos de una sala de escritura a otra.
- Mayor seguridad perimetral implementada nativamente con Server Components, evitando "flashes" de interfaces prohibidas en el cliente.
- Experiencia de usuario coherente y transparente en el cambio de contextos.

### Negativas
- Mayor fricción de navegación cuando hay tareas en curso (se bloquea la navegación con un modal de confirmación).
- La arquitectura de stores (como Zustand) se vuelve ligeramente más compleja al requerir limpieza bajo demanda o diccionarios indexados por proyecto.

## Cumplimiento
- Tests de integración deben validar el error 401 al invocar API sin token.
- Tests E2E deben asegurar que las respuestas del chat no se mezclan tras un ruteo rápido entre proyectos.
