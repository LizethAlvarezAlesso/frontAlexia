# Contratos de API

La fuente de verdad es el **OpenAPI** que publica backAlexia. Hoy solo incluye `/health/live` y `/health/ready`: todos los módulos del frontend esperan su contrato.

## Convenciones vigentes

| Tema | Contrato |
|---|---|
| Rutas | `/api/v1/<recurso-en-plural>`, kebab-case |
| JSON | camelCase, fechas ISO 8601 |
| Listados | `?page=0&pageSize=10&search=` → `{ items: T[], total: number }` (`Paginated<T>`) |
| Errores | RFC 9457, `application/problem+json` |

```ts
interface ApiErrorBody {
  type?: string; title?: string; status?: number; detail?: string; instance?: string;
  code?: string;       // con esto decide la interfaz
  requestId?: string;  // para soporte
  errors?: { field: string; message: string }[]; // validación
}
```

El documento de refactorización proponía `{ data, pagination }` y `{ code, message, details }`. Se conservan los formatos de arriba porque backAlexia ya los adoptó (decisiones D2 y D3).

## Usar un endpoint nuevo

1. Con el backend en marcha, ejecuta `pnpm api:generate` e incluye el archivo generado en el commit.
2. Tipa el adaptador desde el contrato:

   ```ts
   type UserList = ApiResponseBody<'/api/v1/users', 'get'>;
   ```

3. Si la interfaz necesita otra forma, conviértela en el adaptador `*.http.ts`. No crees un mapper que solo copie campos.

Si el contrato cambia, TypeScript señala dónde.

## `httpClient`

- Único lugar que usa `fetch`. Envía cookies, CSRF y JSON o `FormData`.
- Ante un 401 renueva la sesión una sola vez y repite la petición.
- Corta cada intento a los 30 s. Se ajusta con `timeoutMs`.
- Acepta `signal`; pásalo desde `queryFn` para cancelar consultas que ya no importan.
- Lanza `ApiError`. Sin respuesta, `status` es 0 (`isNetworkError`); `code` es `TIMEOUT` si se agotó el tiempo.
- No reintenta: lo decide React Query, solo en consultas y nunca ante un 4xx.

## Pendiente de acordar con backend

| Tema | Por qué |
|---|---|
| `GET /auth/me` con `permissions` | Sin él, el frontend niega todos los accesos |
| Recurso `clients` | El adaptador usa rutas y campos propuestos |
| Recurso `users` | Falta listar, crear y editar |
| Filtros y orden en listados | La interfaz maneja filtros por columna y orden múltiple; no hay formato de URL |
| Errores de validación | `errors[].message` llega en inglés técnico: falta un código por campo |
| Código `ai-agents:read` | Nombre propuesto por el frontend |
