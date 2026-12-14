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

1. En `.env`: `VITE_USE_MOCKS=false` y `VITE_API_BASE_URL=https://api.alexia.dev`.
2. Implementa los endpoints que documenta `api/auth.http.ts`. Errores con el cuerpo `{ code, message }` y los códigos de `AuthErrorCode` (`types.ts`).
3. Sesión: cookie **HttpOnly + Secure + SameSite** emitida en `/auth/login` y renovada en `/auth/refresh`. Si además devuelves `accessToken`, se guarda solo en memoria.
4. CORS con credenciales (`Access-Control-Allow-Credentials: true` y origen explícito), porque `httpClient` usa `credentials: 'include'`.
5. CSRF: si el backend emite la cookie `XSRF-TOKEN`, `httpClient` la reenvía en la cabecera `X-XSRF-TOKEN` en POST/PUT/PATCH/DELETE.
6. `/auth/forgot-password` debe responder igual exista o no el correo. `/auth/login` debe responder 401 genérico.
7. OAuth/OIDC: implementa `GET /auth/oauth/:provider?redirect_to=…` en el backend y habilítalo con `VITE_OAUTH_PROVIDERS=google,microsoft`. Hasta entonces los botones aparecen deshabilitados.
8. La política de contraseñas (`utils/password.utils.ts`: mínimo 15 caracteres, sin reglas de composición, bloqueo de contraseñas comunes) debe coincidir con la del backend, que es la que manda. Rate limiting, hashing y validación de sesión son responsabilidad del backend.
