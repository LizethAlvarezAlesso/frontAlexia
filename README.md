# MUI Scalable Starter

Base para aplicaciones React + Material UI con arquitectura **por features**, componentes reutilizables y reglas de dependencias validadas por ESLint.

**Stack:** React 19 · TypeScript 6 · Vite 8 · Material UI 9 · React Router 8 · TanStack Query 5 · React Hook Form + Zod 4

## Arranque

```bash
npm install
cp .env.example .env     # VITE_USE_MOCKS=true para trabajar sin backend
npm run dev
```

Login demo en `/auth/login`: `demo@alexia.dev` / `demo-alexia-2026`. Más escenarios en [src/features/auth/README.md](src/features/auth/README.md).

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Verificación de tipos + build de producción |
| `npm run lint` | ESLint, incluidas las reglas de arquitectura |
| `npm run typecheck` | Solo TypeScript |

## Estructura

```
src/
├── app/            Arranque: providers, router, tema. Se toca poco.
├── layouts/        DashboardLayout (sidebar + topbar)
├── features/       Un módulo por dominio de negocio
│   ├── auth/       ← login, registro y recuperación (ver su README); incluye su propio AuthLayout
│   ├── dashboard/
│   └── clientes/   ← módulo de referencia con CRUD completo
│       ├── api/          repository (contrato) + http + mock + queries
│       ├── components/   componentes de presentación de la feature
│       ├── pages/        páginas (solo composición)
│       ├── schemas/      validación con Zod
│       ├── types.ts
│       ├── routes.tsx    rutas propias (lazy)
│       └── index.ts      API pública de la feature
└── shared/         Reutilizable, sin conocer ninguna feature
    ├── ui/         Design system sobre MUI (DataTable, FormTextField, FormPasswordField, LoadingButton, AlexiaLogo…)
    ├── theme/      Tokens visuales de Alexia, keyframes y tipos del Theme
    ├── api/        httpClient (cookies, CSRF, refresh), token en memoria, tipos
    ├── hooks/      useDebounce, useDisclosure
    ├── lib/        formatters y helpers puros
    └── config/     variables de entorno tipadas
```

## Reglas de arquitectura (ESLint las hace cumplir)

1. **Dirección de dependencias:** `app → layouts → features → shared`. `shared` nunca importa de una feature.
2. **Entre features, solo por el `index.ts`:** `import { useClientes } from '@features/clientes'` ✅ · `'@features/clientes/api/…'` ❌
3. **Componentes compartidos desde `@shared/ui`**, nunca desde sus carpetas internas.
4. **Estilos globales en `app/theme`** (`components.ts`), no con `sx` repetido en cada pantalla.
5. **Estado del servidor en TanStack Query**; `useState` solo para la UI (filtros, modales).
6. **La UI no sabe de dónde vienen los datos:** cada feature define un `Repository` (interfaz) con una implementación `http` y una `mock`.

## Cómo agregar un módulo nuevo

1. Copia `src/features/clientes` como `src/features/<modulo>` y renombra tipos, schema y rutas.
2. Ajusta `api/<modulo>.http.ts` a los endpoints de tu backend.
3. Exporta las rutas en `index.ts` y agrégalas en `src/app/router/AppRouter.tsx`.
4. Agrega la entrada del menú en `src/layouts/DashboardLayout/navigation.tsx`.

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
