# Crear un feature

Ejemplos reales: [`users`](../../src/features/users) (listado con filtros en servidor) y [`clients`](../../src/features/clients) (CRUD completo). Copia el que más se parezca y quita lo que no necesites.

## 1. Antes de escribir código

1. **Identifica el dominio.** ¿Es una capacidad nueva o parte de un módulo existente?
2. **Acuerda el nombre** y agrégalo al [glosario](../architecture/domain-glossary.md).
3. **Define el contrato** con backend siguiendo las [convenciones](../standards/api-contracts.md). Si aún no existe, puedes avanzar con datos de ejemplo.

## 2. Estructura mínima

Crea `src/features/users/` solo con lo que uses. Un listado necesita:

```
users/
├── api/         users.repository.ts · users.mock.ts · users.pending.ts · users.api.ts
├── components/  UsersTable.tsx
├── hooks/       useUsers.ts
├── pages/       UsersPage.tsx
├── constants.ts · query-keys.ts · types.ts
├── routes.tsx
└── index.ts
```

## 3. Datos

**Tipos** (`types.ts`) y, si hay formulario, un esquema Zod en `schemas/` del que se deriven los valores con `z.infer`.

**Contrato del origen de datos:**

```ts
// api/users.repository.ts
export interface UsersRepository {
  list(query: UsersQuery): Promise<Paginated<OrganizationUser>>;
}
```

**Adaptadores.** `users.mock.ts` simula al backend y `users.pending.ts` avisa que falta la integración. Cuando exista el endpoint, crea `users.http.ts`, elimina el pending y cambia la selección:

```ts
// api/users.api.ts
export const usersApi: UsersRepository = env.useMocks ? usersMock : usersPending;
```

**Query keys y consulta:**

```ts
// hooks/useUsers.ts
export const useUsers = (query: UsersQuery) =>
  useQuery({
    queryKey: usersQueryKeys.list(query),
    queryFn: () => usersApi.list(query),
    placeholderData: keepPreviousData,
  });
```

Con un adaptador HTTP, pasa también `signal` (ver `useClients`). Para mutaciones, revisa `useCreateClient` y `useUpdateClient`.

## 4. Interfaz

1. Busca primero en [`@shared/ui`](../standards/component-guidelines.md#qué-usar).
2. Crea los componentes del módulo: reciben datos y callbacks.
3. Compón la página con `ModulePageLayout` y `export default`. Cubre carga, error y vacío.
4. Agrega `DemoDataChip` mientras haya datos simulados.

## 5. Rutas y permisos

```tsx
// routes.tsx
const UsersPage = lazy(() => import('./pages/UsersPage'));

export const usersRoutes: RouteObject[] = [
  {
    path: 'users',
    element: <UsersPage />,
    handle: { title: 'Usuarios', permissions: ['users:read'] } satisfies AppRouteHandle,
  },
];
```

1. Exporta las rutas en `index.ts`. Es la API pública: agrega algo más solo cuando otro módulo lo necesite.
2. Agrégalas en `src/app/router/routes.tsx`, antes de `moduleFallbackRoute`.
3. El menú sale del catálogo de módulos del backend. Da de alta el módulo en **Administración › Módulos** y usa en `path` la **misma ruta** que muestra el catálogo (`configuracion.roles` → `configuracion/roles`). Mientras no exista la pantalla, esa ruta muestra "Pantalla en construcción".
4. Protege las acciones con `CanAccess` o `can()`.
5. Asigna los permisos de ejemplo por rol en `src/features/auth/api/auth.mock.ts`.
6. Si usas `@features/auth`, autoriza la dependencia en `FEATURE_DEPENDENCIES` ([reglas](../architecture/dependency-rules.md)).

## 6. Terminar

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

- [ ] Hay [pruebas](../standards/testing.md) de permisos, error y flujo principal.
- [ ] Se puede usar con teclado y en móvil.
- [ ] El glosario y las dependencias están actualizados.
- [ ] Una decisión de arquitectura nueva tiene su ADR.
