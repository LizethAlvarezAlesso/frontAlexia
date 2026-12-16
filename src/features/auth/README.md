# Módulo de autenticación

Login, registro, recuperación de contraseña y verificación de correo de Alexia.

## Rutas

| Ruta | Pantalla |
|---|---|
| `/auth/login` | Iniciar sesión. Acepta `?redirect=/ruta-interna` y `?reason=session-expired \| password-reset \| email-verified` |
| `/auth/register` | Crear cuenta, con confirmación y verificación pendiente |
| `/auth/forgot-password` | Solicitar el enlace de recuperación |
| `/auth/reset-password?token=…` | Crear una contraseña nueva (enlace válido, expirado o no válido) |
| `/auth/verify-email?token=…&email=…` | Sin token: verificación pendiente. Con token: verificar |
| `/login` | Redirige a `/auth/login` (compatibilidad) |

## Arquitectura

```
features/auth/
├── api/          auth.repository (contrato) · auth.http (backend real) · auth.mock (demo) · auth.api (elige uno)
├── hooks/        React Query: useSession, useLogin, useRegister, useForgotPassword, useResetPassword,
│                 useEmailVerification, useResendVerification, useLogout, useAuth, useOAuthSignIn
├── schemas/      Zod: login, register, password (forgot/reset), common (email)
├── utils/        password.utils (fortaleza), redirect.utils (redirecciones seguras), authError.utils (mensajes)
├── components/   Formularios (sin HTTP), panel de marca, transición, fortaleza, feedback, botones sociales
├── layouts/      AuthLayout: layout responsivo que permanece montado entre pantallas
├── pages/        Composición: conectan hooks con formularios y estados de resultado
├── AuthProvider  Conecta la sesión con shared/api (refresh ante 401 y sesión expirada)
├── query-keys.ts Llaves de caché de la sesión
├── constants.ts  Rutas, parámetros, textos del panel de marca y tiempos
├── routes.tsx    Rutas lazy
└── index.ts      API pública: AuthProvider, useAuth, authRoutes, AUTH_ROUTES, buildLoginUrl, tipos
```

Flujo de datos: **página → hook (React Query) → `authApi` (repositorio) → `httpClient`**. Los formularios solo validan y entregan valores; nunca hacen peticiones.

Componentes reutilizables en `shared/ui`: `FormTextField`, `FormPasswordField`, `FormCheckbox`, `LoadingButton`, `ErrorAlert`, `ResultState`, `AlexiaLogo`. Los tokens visuales viven en `shared/theme/tokens.ts` y llegan a los componentes a través del Theme (`palette.*` y `theme.alexia.*`). Están en `shared` y no en `app` porque las reglas de ESLint no permiten que una feature importe de `app`.

## Modo demo (`VITE_USE_MOCKS=true`)

`api/auth.mock.ts` es solo para desarrollo: no hay hashing, cookies ni tokens. Cada pantalla muestra un aviso "Modo demo".

- Cuenta demo: `demo@alexia.dev` / `demo-alexia-2026`.
- Agrega `+offline`, `+error` o `+limit` antes de la @ (p. ej. `ana+offline@alexia.dev`) para ver error de conexión, error de servidor o demasiados intentos.
- Tokens: `demo-valid` (válido), `demo-expired` (expirado); cualquier otro no es válido.
- Sesión expirada: `/auth/login?reason=session-expired`.

## Conectar el backend

Conectado a backAlexia (su ADR-014): correo y contraseña ya funcionan; Microsoft llegará como redirección al backend.

1. En `.env`: `VITE_USE_MOCKS=false` y `VITE_API_BASE_URL=/api/v1` (el proxy de Vite reenvía `/api` al backend).
2. Endpoints usados por `api/auth.http.ts`: `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`. Los tipos salen del OpenAPI (`pnpm api:generate`).
3. Sesión: cookie **HttpOnly + Secure + SameSite=Lax** que emite el backend. No hay token en el navegador ni `/auth/refresh`: el servidor renueva la sesión y un 401 significa que terminó.
4. CSRF: el backend emite `XSRF-TOKEN` y `httpClient` la reenvía en `X-XSRF-TOKEN` en POST/PUT/PATCH/DELETE.
5. Permisos: el backend envía `admin.users.read`; `toPermission` los traduce a `users:read` (se quita `admin.` y la última parte es la acción).
6. Errores: `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED` (se muestra como demasiados intentos) y `ACCOUNT_NOT_ACTIVE`.
7. Registro, recuperación y verificación de correo todavía no tienen endpoint: con el backend real responden "pendiente de integración".
8. La política de contraseñas del backend exige al menos 12 caracteres; `utils/password.utils.ts` pide 15 para las pantallas de alta. El backend es el que manda.
