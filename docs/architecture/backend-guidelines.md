# Lineamientos para el backend

La fuente de verdad es la documentación de **backAlexia**: `CLAUDE.md`, `docs/architecture/overview.md`, `docs/architecture/roadmap.md` y `docs/adr/`. Aquí solo se resume lo que el frontend necesita y se señalan las diferencias.

## Acordado en backAlexia

| Tema | Estándar | Referencia |
|---|---|---|
| Arquitectura | Monolito modular con capas hexagonales por módulo | ADR-001, ADR-002 |
| Entre módulos | Solo por el `index.ts` del otro módulo | overview |
| Validación | Esquemas TypeBox en parámetros, consulta, cuerpo y respuesta | ADR-013 |
| Contrato | OpenAPI 3.1 en `/docs/json`, rutas `/api/v1/<kebab-case>` | ADR-013 |
| Errores | RFC 9457 con `code` y `requestId` | D2 |
| Listados | `page` (base 0), `pageSize`, `search` → `{ items, total }` | D3 |
| Autenticación | Microsoft Entra a través del backend, con cookie de sesión HttpOnly | ADR-007 |
| Autorización | Denegar por defecto. PostgreSQL decide; se valida permiso y recurso | ADR-004 |
| Logs | Estructurados, con identificador de petición y sin datos sensibles | CLAUDE.md |
| Integraciones | Detrás de un puerto; nunca dentro de una transacción | CLAUDE.md |

## Diferencias con la propuesta inicial de este proyecto

La propuesta de refactorización del frontend planteaba módulos planos (`users.routes.ts`, `users.service.ts`, `users.repository.ts`). **No se adopta**: backAlexia ya aceptó e implementó capas (`domain`, `application`, `infrastructure`, `presentation`). Cambiarlo exige un ADR en ese repositorio.

Ambos enfoques coinciden en lo esencial: un módulo por dominio, creando solo las capas que tengan código.

## Lo que el frontend espera

- JSON en `camelCase`; el backend traduce desde `snake_case`.
- Fechas en ISO 8601 con zona horaria.
- `code` estable en cada error: el frontend decide con él, no con `detail`.
- `GET /auth/me` con `permissions: string[]`, los permisos efectivos. Sin ese campo, el frontend niega todo.
- Respuestas sin envoltorio genérico.
