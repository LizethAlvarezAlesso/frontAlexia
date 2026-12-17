# Arquitectura del frontend

## Capas

| Capa | Responsabilidad | No contiene |
|---|---|---|
| `app/` | Arranque, providers, QueryClient, router, Theme y error global | Componentes de un dominio |
| `layouts/` | Estructura persistente: menú, encabezado, migas, buscador global, autorización de rutas | CRUD de ningún módulo |
| `features/` | Un módulo por capacidad de negocio | Código de `app` o `layouts` |
| `shared/` | Design system, cliente HTTP, hooks y utilidades genéricas | Reglas de negocio |

`AuthLayout` vive en `features/auth/layouts` y no en `layouts/`: solo lo usa ese módulo y depende de sus componentes internos. Moverlo obligaría a que un feature importara de `layouts`.

## Anatomía de un feature

```
features/clients/
├── api/
│   ├── clients.repository.ts   contrato (interfaz) del origen de datos
│   ├── clients.http.ts         implementación real
│   ├── clients.mock.ts         implementación en memoria
│   └── clients.api.ts          elige la implementación según el entorno
├── hooks/                      consultas y mutaciones, una por archivo
├── components/                 presentación: reciben datos y callbacks
├── pages/                      composición de la pantalla (export default, carga diferida)
├── schemas/                    validación con Zod
├── constants.ts · types.ts · query-keys.ts
├── routes.tsx                  rutas propias
└── index.ts                    API pública
```

Crea solo las carpetas que necesites. `notifications`, por ejemplo, no tiene páginas ni rutas.

## Flujo de datos

```
página → hook (TanStack Query) → <modulo>.api.ts → http | mock | pending → httpClient → backend
```

El repositorio existe porque hay tres implementaciones reales:

| Adaptador | Cuándo se usa |
|---|---|
| `*.http.ts` | `VITE_USE_MOCKS=false` y el endpoint existe |
| `*.mock.ts` | `VITE_USE_MOCKS=true`. La interfaz lo marca con `DemoDataChip` |
| `*.pending.ts` | `VITE_USE_MOCKS=false` y aún no hay endpoint. Muestra "Pendiente de integración" |

## Rutas

Cada feature exporta sus rutas y `app/router/routes.tsx` las ensambla. Cada ruta declara su `handle`:

```tsx
handle: { title: 'Usuarios', permissions: ['users:read'] } satisfies AppRouteHandle
```

De ahí salen las migas de pan, el título de la pestaña y la autorización. Hay dos niveles de error: uno dentro de `AdminLayout`, que conserva el menú si falla un módulo, y otro en la raíz.

El menú (`layouts/AdminLayout/config/navigation.config.tsx`) declara su propia ruta y permisos. La prueba `app/__tests__/routes.test.tsx` falla si no coinciden con los de la ruta.

`/clientes` redirige a `/clients` y `/login` a `/auth/login` para no romper enlaces guardados.

## Fuentes de datos futuras (Power BI, Fabric, IA)

- El frontend consume contratos de presentación del backend, nunca estructuras de PostgreSQL, Power BI o Fabric.
- Los tokens de inserción los genera el backend, con vida corta. No hay credenciales de Microsoft en el frontend.
- El backend propone un catálogo de recursos con `render_type` (su ADR-011, en estado propuesto). Cuando exista, el frontend necesitará un registro de componentes que ignore los tipos desconocidos.

No hay código preparado para esto a propósito: falta el contrato.

## Theme Preferences

Cada navegador elige modo (`light` | `dark`) y una de cinco paletas: `alexia` (predeterminada), `corporate-blue`, `emerald`, `slate` y `ocean`. Decisión: [ADR 0004](../adr/0004-theme-preferences.md).

| Archivo (`src/app/theme`) | Responsabilidad |
| --- | --- |
| `types.ts` | `ThemeMode`, `ThemePaletteId`, `ThemePreferences` y acciones |
| `palettes.ts` | Ids y colores de cada paleta por modo: única fuente de verdad |
| `palette.ts` | Convierte una paleta y un modo en la paleta de MUI (estado, texto, menú lateral) |
| `create-app-theme.ts` | `createAppTheme({ palette })`: tema memoizado; tipografía, sombras y overrides comunes |
| `theme-preferences.storage.ts` | Leer, validar (Zod), guardar y borrar; almacén en memoria y `storageManager` de MUI |
| `ThemePreferencesProvider.tsx` | Provider del tema y `BrandThemeScope` para las rutas de autenticación |
| `theme-preferences.context.ts` | Contexto y `useThemePreferences` (solo dentro de `app`) |

El panel vive en `layouts/AdminLayout/components/appearance` y recibe todo por props (`AppearanceSettings`) desde `app/router/AdminShell.tsx`. El layout nunca importa `app/theme`.

**Almacenamiento.** Solo localStorage, clave `alexia:theme-preferences`, por ejemplo `{ "version": 1, "mode": "dark", "palette": "corporate-blue" }`. Lo predeterminado es `{ "version": 1, "mode": "light", "palette": "alexia" }`. Se lee una vez antes del primer render y MUI aplica el modo antes de pintar (`noSsr`). Cada cambio se guarda al momento; «Restablecer» borra la clave. JSON inválido, versión desconocida, paleta o modo inexistente (incluido el antiguo `system`) → valores predeterminados. Si localStorage falla, la app sigue con la preferencia en memoria. No se guardan datos de la sesión, ni el Theme, ni nada en cookies o en el servidor: las preferencias son del navegador, sobreviven al cierre de sesión y no se sincronizan.

**Agregar una paleta.** Agrega su id a `THEME_PALETTE_IDS` y su definición a `THEME_PALETTES` (claro y oscuro). Comprueba un contraste ≥ 4.5:1: primario con blanco y sobre el fondo claro, primario oscuro sobre el `paper` oscuro y con su `contrastText`. Los colores de estado (success, warning, error, info) no cambian por paleta.

**Componentes compatibles con ambos modos.** Usa tokens del tema: `background.default`, `background.paper`, `text.primary`, `text.secondary`, `divider`, `primary.*` y `action.*`; para el menú lateral, `palette.sidebar.*`; para superficies de marca oscuras con fondo tecnológico (bienvenida, login, `TechBackdrop`), `palette.brandSurface.*`. En Alexia, `brandSurface` repite exactamente los valores originales de marca. El header lleva un brillo del primario y una estela animada en su borde inferior. En callbacks de `sx`, usa `(theme.vars ?? theme).palette…` y `theme.alpha(...)` para transparencias, solo sobre colores nativos de MUI (`primary`, `secondary`, estados): los tokens propios como `palette.sidebar` no tienen variable `…Channel` y la declaración queda inválida. Si un token propio necesita transparencia, defínela ya resuelta en `app/theme/palette.ts`. Un color fijo solo se justifica en marcas externas, logotipos o miniaturas que representan una opción. Las transiciones de color duran 200 ms, nunca usan `all` y respetan `prefers-reduced-motion` (regla global en `components.ts`).

**Login.** `BrandThemeScope` mantiene la paleta Alexia en `/auth/*` con variables propias (`--alexia-brand-*`). `AuthLayout` fija además el esquema claro.

## Rendimiento

- Las páginas se cargan de forma diferida.
- `"sideEffects"` en `package.json` permite que cada página descargue solo los componentes de `@shared/ui` que usa. Medido en diciembre de 2026 (gzip, total por página): panel de 282 a 248 kB, login de 303 a 284, usuarios de 277 a 262 y clientes sin cambio apreciable. Si agregas un módulo que deba ejecutarse solo por importarlo (un CSS global, un polyfill), inclúyelo en esa lista o se eliminará del build.
- Usa `useMemo` y `useCallback` solo ante un problema medido o cuando una dependencia lo exija.
