# Manejo del estado

| Estado | Herramienta |
|---|---|
| Datos del servidor | TanStack Query |
| Formularios | React Hook Form + Zod |
| Navegación | React Router |
| Interfaz local | `useState`, `useDisclosure` |
| Preferencias visuales | `usePersistentState` (nunca datos sensibles) |
| Transversal de interfaz | Context, solo si hace falta (`NotificationsProvider`) |
| Tema (modo y paleta) | `ThemePreferencesProvider` en `app/theme` (ver Theme Preferences en frontend.md) |

No se usan Redux ni Zustand. No copies datos del servidor a `useState`.

## Query keys

Cada feature define las suyas en `query-keys.ts`, de lo general a lo específico:

```ts
export const clientsQueryKeys = {
  all: ['clients'] as const,
  lists: () => [...clientsQueryKeys.all, 'list'] as const,
  list: (params: PageParams) => [...clientsQueryKeys.lists(), params] as const,
  details: () => [...clientsQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...clientsQueryKeys.details(), id] as const,
};
```

- El primer elemento es el nombre del feature. `useLogin` depende de ello para limpiar la caché.
- Incluye todo lo que cambie el resultado. Si algún día hay varias organizaciones, también la organización.
- Define solo los niveles que uses.

## Valores por defecto

En `app/providers/queryClient.ts`:

| Opción | Valor |
|---|---|
| `staleTime` | 30 s (5 min para la sesión) |
| Reintentos de consultas | 1, solo ante errores de red o 5xx |
| Reintentos de mutaciones | Ninguno |
| `refetchOnWindowFocus` | Desactivado |

## Mutaciones

1. Invalida las listas del módulo: `invalidateQueries({ queryKey: xQueryKeys.lists() })`.
2. Si la respuesta trae el registro completo, guárdalo en su detalle con `setQueryData`.
3. Usa actualización optimista solo si puedes revertirla. Hay un ejemplo en la [guía de DataTable](../../src/shared/ui/DataTable/README.md).

## Cambio de sesión

La caché se vacía al cerrar sesión, al expirar y al iniciar sesión, para que una cuenta nunca vea datos de otra.

## Filtros en la URL

Hoy los filtros y la página viven en `useState`. Llevarlos a la URL es razonable cuando un módulo necesite enlaces compartibles; en ese caso la URL es la única fuente de verdad.
