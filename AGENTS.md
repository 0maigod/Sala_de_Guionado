<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Infraestructura y Contenedores

Este proyecto utiliza **Orbstack** como motor de contenedores en lugar de Docker Desktop para macOS. 
Aunque los comandos (ej. `docker-compose up -d`) siguen siendo los estándares de Docker, debes tener en cuenta que el entorno subyacente es Orbstack. Si hay problemas de red o demonios apagados, refiérete a Orbstack y no asumas que Docker Desktop está en uso.
