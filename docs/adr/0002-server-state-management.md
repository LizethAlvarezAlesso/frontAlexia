# ADR 0002: TanStack Query para el estado del servidor

- **Estado:** Aceptada
- **Fecha:** 2026-12-15 (documenta una decisión anterior y unifica su organización)

## Contexto

Casi todo el estado de Alexia proviene del servidor: necesita caché, cancelación, invalidación y estados de carga y error. El estado propio de la interfaz es poco y local.

Además, convivían dos organizaciones: `auth` separaba hooks y llaves, mientras los demás módulos reunían selección de adaptador, llaves y hooks en `api/*.queries.ts`.

## Decisión

- TanStack Query administra el estado del servidor. `useState`, React Hook Form y la URL cubren el resto.
- Todos los features siguen el mismo patrón: `api/<modulo>.api.ts` elige el origen de datos, `query-keys.ts` define las llaves y `hooks/` contiene una consulta o mutación por archivo.
- La configuración global está en `app/providers/queryClient.ts`. Los errores 4xx no se reintentan.
- La caché se vacía en cada cambio de sesión.

## Alternativas

- **Redux o Zustand:** obligan a reimplementar caché e invalidación.
- **SWR:** más simple, con menos soporte para mutaciones e invalidación jerárquica.
- **Mantener `*.queries.ts`:** menos archivos, pero mezcla acceso a datos con React.

## Consecuencias

- `api/` no depende de React y se puede probar por separado.
- Hay más archivos pequeños por módulo.
- Las llaves deben incluir todos los parámetros; olvidar uno mezcla resultados.
