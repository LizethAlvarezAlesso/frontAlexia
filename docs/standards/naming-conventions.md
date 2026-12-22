# Nomenclatura

Código en inglés. Interfaz y comentarios en español. Los nombres de negocio salen del [glosario](../architecture/domain-glossary.md).

## Archivos

| Tipo | Formato | Ejemplo |
|---|---|---|
| Componente o página | PascalCase | `UsersTable.tsx`, `UsersPage.tsx` |
| Hook | camelCase con `use` | `useCreateClient.ts` |
| Origen de datos | `<modulo>.<rol>.ts` | `users.api.ts`, `users.mock.ts` |
| Validación | `<entidad>.schema.ts` | `client.schema.ts` |
| Configuración | `<tema>.config.ts` | `navigation.config.tsx` |
| Utilidades | `<tema>.utils.ts` | `href.utils.ts` |
| Pruebas | Igual que el original, en `__tests__/` | `useLogin.test.tsx` |
| Fijos por módulo | — | `types.ts`, `constants.ts`, `query-keys.ts`, `routes.tsx`, `index.ts` |

Los archivos nuevos que no son componentes ni hooks usan kebab-case. Algunos anteriores usan camelCase (`httpClient.ts`, `authError.utils.ts`): se conservan, porque renombrarlos no aporta valor y ensucia el historial.

## Carpetas

kebab-case. La excepción es la carpeta que contiene un solo componente, que toma su nombre: `AdminLayout/`, `DataTable/`.

## Código

| Elemento | Formato | Ejemplo |
|---|---|---|
| Variables y funciones | camelCase | `debouncedSearch` |
| Tipos e interfaces | PascalCase, sin prefijo `I` | `ClientsRepository` |
| Constantes de módulo | UPPER_SNAKE_CASE | `DEFAULT_TIMEOUT_MS` |
| Objetos de configuración y columnas | camelCase | `navigationItems` |
| Variables de entorno | UPPER_SNAKE_CASE | `VITE_API_BASE_URL` |
| Booleanos | `is`, `has`, `can`, `are` | `isLoading` |
| Callbacks | `onX` como prop, `handleX` al implementarla | `onEdit`, `handleDelete` |
| Query keys | `<modulo>QueryKeys` | `usersQueryKeys` |
| Permisos | `recurso:acción` | `clients:update` |

Evita nombres que no dicen qué contienen: `helpers`, `common`, `data`, `manager`, `temp`.
