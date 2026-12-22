# frontAlexia

Plataforma administrativa de Alexia: React + Material UI con arquitectura **por features** y límites entre módulos validados por ESLint.

**Documentación:** [ARCHITECTURE.md](ARCHITECTURE.md) es el índice. Para agregar un módulo, sigue la [guía](docs/guides/creating-a-feature.md).

**Stack:** React 19 · TypeScript 6 · Vite 8 · Material UI 9 · React Router 8 · TanStack Query 5 · React Hook Form + Zod 4

## Arranque

```bash
pnpm install
cp .env.example .env     # VITE_USE_MOCKS=true para trabajar sin backend
pnpm dev
```

Login demo en `/auth/login`: `demo@alexia.dev` / `demo-alexia-2026`. Más escenarios en [src/features/auth/README.md](src/features/auth/README.md).

| Script | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Verificación de tipos + build de producción |
| `pnpm lint` | ESLint, incluidas las reglas de arquitectura |
| `pnpm typecheck` | Solo TypeScript |
| `pnpm test` | Pruebas con Vitest y React Testing Library (`pnpm test:watch` para desarrollo) |

## Estructura

```
src/
├── app/            Arranque: providers, router, tema. Se toca poco.
├── layouts/        AdminLayout (menú lateral, encabezado, buscador global y contenido)
├── features/       Un módulo por dominio de negocio
│   ├── auth/       ← login, registro y recuperación (ver su README); incluye su propio AuthLayout
│   ├── dashboard/  ← panel de control
│   ├── applications/ ← catálogo de aplicaciones
│   ├── users/      ← módulo de ejemplo: tabla con filtros en servidor
│   ├── notifications/ ← bandeja del encabezado
│   └── clients/    ← módulo de referencia con CRUD completo
│       ├── api/          repository (contrato) + http + mock + api (elige uno)
│       ├── hooks/        consultas y mutaciones de React Query
│       ├── components/   componentes de presentación de la feature
│       ├── pages/        páginas (solo composición)
│       ├── schemas/      validación con Zod
│       ├── query-keys.ts llaves de caché
│       ├── types.ts
│       ├── routes.tsx    rutas propias (lazy)
│       └── index.ts      API pública de la feature
└── shared/         Reutilizable, sin conocer ninguna feature
    ├── ui/         Design system sobre MUI (DataTable, FormTextField, FormPasswordField, LoadingButton, AlexiaLogo, ModulePageLayout, StatCard, StatusChip, ErrorState…)
    ├── theme/      Tokens visuales de Alexia, keyframes y tipos del Theme
    ├── api/        httpClient (cookies, CSRF, refresh), token en memoria, tipos
    ├── hooks/      useDebounce, useDisclosure
    ├── lib/        formatters y helpers puros
    └── config/     variables de entorno tipadas
```

## Reglas de arquitectura (ESLint las hace cumplir)

1. **Dirección de dependencias:** `app → layouts → features → shared`.
2. **Entre features:** solo dependencias autorizadas y por el `index.ts` ([detalle y ejemplos](docs/architecture/dependency-rules.md)).
3. **Componentes compartidos desde `@shared/ui`.** Para listados usa `DataTable` ([guía](src/shared/ui/DataTable/README.md)).
4. **Estilos globales en `app/theme`**, no con `sx` repetido en cada pantalla.
5. **Estado del servidor en TanStack Query**; `useState` solo para la interfaz.
6. **La interfaz no sabe de dónde vienen los datos:** cada feature define un `Repository` con una implementación real y una simulada.

## Permisos

- Los códigos tienen la forma `recurso:acción` (`users:read`) y llegan en `User.permissions` desde `GET /auth/me`. Si no llegan, se niega el acceso.
- En componentes: `<CanAccess permission="users:create">` o `const { can } = usePermissions()`.
- Solo controlan lo que se muestra. El backend debe autorizar cada petición.

## Módulos sin endpoint

Con `VITE_USE_MOCKS=true` los módulos muestran datos de ejemplo, marcados como "Datos de demostración". Con `false`, el panel, las aplicaciones y los usuarios muestran "Pendiente de integración" hasta que exista su adaptador `*.http.ts`: créalo, implementa el `Repository` de la feature y úsalo en `*.api.ts` en lugar de `*.pending.ts`. Clientes ya tiene adaptador, pero el backend aún no publica `/clients`, así que muestra un error.

> Si falta `VITE_USE_MOCKS`, se usan los datos de ejemplo. Define `VITE_USE_MOCKS=false` en todo despliegue real.

## Conectar el backend real

- Levanta el backend (`backAlexia`, `pnpm dev`, puerto 3000) y pon `VITE_USE_MOCKS=false` en `.env`.
- `VITE_API_BASE_URL=/api/v1` (relativa). En desarrollo el proxy de Vite reenvía `/api` a
  `API_PROXY_TARGET` (por defecto `http://localhost:3000`), así front y API comparten origen y las
  cookies de sesión funcionan sin CORS. En producción ambos se sirven desde el mismo origen.
- Errores: el backend responde RFC 9457 (`application/problem+json`). `ApiError.code` es lo que
  debe usar la UI para decidir qué mostrar; `ApiError.message` trae el `detail` técnico (inglés) y
  `ApiError.requestId` sirve para soporte.
- Contrato: `pnpm api:generate` (con el backend corriendo) regenera
  `src/shared/api/generated/openapi.ts` desde su OpenAPI. Tipa los adaptadores `*.http.ts` con
  `ApiResponseBody` / `ApiRequestBody` de `@shared/api` y commitea el archivo generado.
- Tus endpoints de listado deben responder `{ items: T[], total: number }` y aceptar `page`, `pageSize` y `search`.
- Autenticación: sigue [src/features/auth/README.md](src/features/auth/README.md#conectar-el-backend) (cookies HttpOnly, CSRF, refresh y endpoints `/auth/*`).
