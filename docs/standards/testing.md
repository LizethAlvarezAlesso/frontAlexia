# Pruebas

Vitest, React Testing Library y jsdom. `pnpm test` las ejecuta una vez; `pnpm test:watch`, en modo continuo.

## Dónde van

| Qué se prueba | Ubicación |
|---|---|
| Utilidades, hooks y componentes de un módulo | `__tests__/` del módulo |
| Páginas, rutas y layout con el Theme real | `src/app/__tests__/` |

Las páginas se prueban desde `app` porque necesitan el Theme, y un feature no puede importarlo.

## Cómo

- Prueba lo que la persona ve y hace: busca por rol y nombre accesible.
- Usa los adaptadores mock. Para forzar un error, `vi.spyOn(clientsApi, 'list')`.
- Para probar sin mocks, define `VITE_USE_MOCKS` con `vi.hoisted` antes de importar (`integrationPending.test.tsx`).
- Cada corrección de un error lleva una prueba que falle sin ella.

## Cobertura actual

| Escenario | Estado |
|---|---|
| Cliente HTTP: errores, timeout, cancelación, 401 | ✅ |
| Inicio de sesión y limpieza de caché | ✅ hook; falta el formulario |
| Rutas protegidas y permisos por ruta | ✅ |
| Permisos por acción | ✅ en clientes |
| El menú y las rutas exigen lo mismo | ✅ |
| Navegación, buscador y menú móvil | ✅ |
| DataTable | ✅ |
| Formulario de clientes | ✅ alta y descarte; falta edición |
| Reglas de arquitectura | ✅ con `pnpm lint` |
| Cierre de sesión | ❌ pendiente |
| Registro y recuperación de contraseña | ❌ pendiente; ver el [cambio previsto](security.md#sesión) |
| Flujos completos en navegador | ❌ requiere Playwright |
| Accesibilidad automatizada | ❌ requiere axe |

Playwright y axe no están instalados; agregarlos necesita autorización. Conviene empezar por login, permisos y alta de clientes cuando exista el backend.
