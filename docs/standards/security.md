# Seguridad

**El backend es la autoridad.** Ocultar un botón o una ruta mejora la experiencia, pero no protege nada.

## Sesión

- Cookie HttpOnly emitida por el backend. Los tokens nunca van a `localStorage` ni `sessionStorage`.
- `AuthProvider` conecta la renovación de sesión con `httpClient`. Si no se puede renovar, limpia la caché y lleva al login.
- Las redirecciones después del login pasan por `getSafeRedirect`, que solo acepta rutas internas.

**Cambio previsto.** backAlexia aceptó (ADR-007) el acceso con Microsoft Entra a través del backend. Cuando se implemente, el login será una redirección a `GET /api/v1/auth/login` y dejarán de usarse el registro, la recuperación de contraseña, la verificación de correo y el token en memoria. Evita invertir en esas pantallas sin confirmarlo.

## Permisos

Códigos `recurso:acción`, en minúsculas: `users:read`, `clients:update`, `ai-agents:read`. Acciones habituales: `read`, `create`, `update`, `delete`, `export`, `assign`.

Se usa `:` y no `.` porque es el formato del modelo de datos de backAlexia.

| Dónde | Cómo |
|---|---|
| Ruta | `handle: { permissions: ['users:read'] }` |
| Menú | `permissions` en `navigation.config.tsx`, igual que la ruta |
| Componente | `<CanAccess permission="users:create">` |
| Lógica | `const { can } = usePermissions()` |

Se exigen todos los permisos indicados. Si el backend no los envía, se niega el acceso. Decide con permisos, nunca con `user.role`.

## Respuestas

| Código | Comportamiento |
|---|---|
| 401 | Renueva una vez y repite; si falla, login con aviso de sesión expirada |
| 403 | `ErrorState` de acceso denegado |
| 429 | Error, sin reintentar |

## Datos sensibles

- Todo lo que empieza con `VITE_` es público.
- No registres contraseñas, tokens, cookies ni datos personales.
- No muestres `error.message` ni `detail`. `requestId` sí se puede compartir con soporte.
- Los enlaces que lleguen del backend se validan antes de usarse (`resolveApplicationLink`).

## Modo demo

Con `VITE_USE_MOCKS=true` la autenticación es simulada. **Es también el valor por defecto si falta la variable**, incluso en un build de producción: todo despliegue real debe definir `VITE_USE_MOCKS=false`. El código simulado se incluye en el bundle aunque no se use, así que no debe contener datos reales.
