# DataTable

Tabla genérica de Alexia sobre los componentes nativos de Material UI. Cada módulo describe sus columnas, filtros y acciones; la tabla se ocupa de filtrar, ordenar, paginar, seleccionar y mostrar los estados de carga, vacío y error.

No conoce entidades de negocio, no hace peticiones HTTP y no depende de React Query.

```ts
import { DataTable, applyRowChange, type ColumnDef, type DataTableRef } from '@shared/ui';
```

- [Ejemplo básico](#ejemplo-básico)
- [Columnas](#columnas) · [Filtros](#filtros) · [Paginación](#paginación) · [Propiedades](#propiedades)
- [Ejemplo avanzado](#ejemplo-avanzado)
- [Modo servidor](#modo-servidor)
- [Actualizar filas](#actualizar-filas) · [React Query](#react-query)
- [Toolbar, búsqueda y preferencias](#toolbar-búsqueda-y-preferencias) · [Encabezado inteligente y acciones fijas](#encabezado-inteligente-y-acciones-fijas)
- [Rendimiento](#rendimiento) · [Limitaciones](#limitaciones-conocidas) · [Arquitectura](#arquitectura)

## Ejemplo básico

Cada módulo construye su propia tabla por composición. Así se extiende DataTable: no se hereda ni se modifica.

```tsx
// features/users/components/UsersTable.tsx
import Chip from '@mui/material/Chip';
import { DataTable, type ColumnDef } from '@shared/ui';
import type { User } from '../types';

const userColumns: ColumnDef<User>[] = [
  { id: 'name', accessorKey: 'name', header: 'Nombre', sortable: true, filter: { type: 'text' } },
  { id: 'email', accessorKey: 'email', header: 'Correo electrónico', sortable: true, filter: { type: 'text' } },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Estado',
    align: 'center',
    filter: {
      type: 'select',
      options: [
        { label: 'Activo', value: 'active' },
        { label: 'Inactivo', value: 'inactive' },
      ],
    },
    renderCell: ({ row }) => (
      <Chip
        size="small"
        label={row.status === 'active' ? 'Activo' : 'Inactivo'}
        color={row.status === 'active' ? 'success' : 'default'}
      />
    ),
  },
];

interface UsersTableProps {
  users?: User[];
  loading?: boolean;
}

export function UsersTable({ users, loading }: UsersTableProps) {
  return (
    <DataTable<User> columns={userColumns} data={users} rows={25} getRowId={(row) => row.id} loading={loading} />
  );
}
```

Declara `columns` fuera del componente (o con `useMemo`): si cambia en cada render, la tabla vuelve a filtrar y ordenar.

## Columnas

| Propiedad | Descripción |
|---|---|
| `id` | Identificador único. Es el `columnId` de filtros y orden. |
| `header` | Título. También nombra la columna en chips, menú y etiquetas ARIA. |
| `accessorKey` | Propiedad de la fila, validada por TypeScript. |
| `accessorFn` | Valor calculado: `(row) => row.price * row.quantity`. Excluyente con `accessorKey`. |
| `width`, `minWidth`, `maxWidth`, `align` | Dimensiones y alineación. |
| `visible`, `hideable` | Visibilidad inicial y si aparece en el menú de columnas. |
| `hideBelow` | `'sm'`, `'md'` o `'lg'`: oculta la columna en pantallas menores, para priorizar en móvil. |
| `pinned` | `'left'` o `'right'`: fija la columna durante el scroll horizontal. |
| `sortable` | Activa el orden. Por defecto, `false`. |
| `sortType` | `'auto'`, `'text'`, `'number'` o `'date'`. Úsalo si los números o fechas llegan como texto. |
| `sortComparator` | Comparador ascendente `(a, b) => number` sobre filas completas. |
| `filter` | Configuración del filtro, o `false`. |
| `formatValue` | `({ value, row }) => string`. Cambia el texto visible, no el valor que se filtra u ordena. |
| `renderCell` | Contenido propio: `({ row, rowId, rowIndex, value, formattedValue })`. |
| `renderHeader`, `headerTooltip` | Título propio y ayuda. |
| `truncate`, `tooltip` | Corta el texto en una línea. El tooltip aparece solo si se cortó, salvo que lo configures. |

Una columna sin accessor (por ejemplo, acciones) solo necesita `renderCell`. Para acciones por fila también existe la prop `rowActions`.

Los valores vacíos quedan al final tanto en orden ascendente como descendente. El encabezado alterna ascendente → descendente → sin orden.

## Filtros

| `type` | Operadores (el primero es el predeterminado) | Valor |
|---|---|---|
| `text` | `contains`, `equals`, `startsWith`, `endsWith` | `string` |
| `number` | `equals`, `greaterThan`, `greaterThanOrEqual`, `lessThan`, `lessThanOrEqual` | `number` |
| `numberRange` | `between` (inclusivo) | `{ from, to }`, con `null` = sin límite |
| `select` | `equals` | valor de la opción |
| `multiSelect` | `in` | arreglo de valores |
| `boolean` | `equals` | `true` / `false` |
| `date` | los mismos que `number` | `YYYY-MM-DD` |
| `dateRange` | `between` (inclusivo) | `{ from, to }` con `YYYY-MM-DD` |
| `custom` | el que indiques, o se deduce del valor | cualquier `FilterValue` |

- El texto ignora mayúsculas y acentos; se cambia con `caseSensitive` y `accentSensitive`.
- Los filtros que se escriben esperan 350 ms (`debounceMs`). Enter los aplica al instante.
- Las celdas vacías nunca coinciden con un filtro activo.
- Las fechas se comparan por **día local**: un registro de las 23:59 pertenece a ese día.
- `filterFn` reemplaza la comparación local de cualquier tipo.
- Cambiar un filtro o el orden vuelve a la primera página. Ocultar los filtros, o una columna filtrada, no elimina sus valores.

```tsx
import Rating from '@mui/material/Rating';
import type { ColumnDef } from '@shared/ui';

interface Review {
  id: number;
  score: number;
}

export const scoreColumn: ColumnDef<Review> = {
  id: 'score',
  accessorKey: 'score',
  header: 'Calificación',
  filter: {
    type: 'custom',
    operator: 'greaterThanOrEqual',
    formatValue: (value) => `${String(value)} o más`,
    render: ({ value, onChange, onClear }) => (
      <Rating
        size="small"
        value={typeof value === 'number' ? value : null}
        onChange={(_, score) => (score === null ? onClear() : onChange(score))}
      />
    ),
  },
};
```

## Paginación

- **`rows` es el tamaño inicial de página**; la tabla administra los cambios.
- **`pageSize` es el valor controlado**: exige `onPageSizeChange` y tiene prioridad sobre `rows`.
- `page` empieza en **0**, igual que en Material UI.
- Si los registros disminuyen y la página deja de existir, la tabla retrocede a la última válida.

## Controlado y no controlado

Cada parte del estado se puede controlar por separado. Sin la prop, la tabla la administra; con ella, solo notifica.

| Estado | Controlado | Inicial | Notificación |
|---|---|---|---|
| Datos | `data` | `defaultData` | `onDataChange(data, change)` |
| Página | `page` | `defaultPage` | `onPageChange` |
| Tamaño de página | `pageSize` | `rows` | `onPageSizeChange` |
| Filtros | `filters` | `defaultFilters` | `onFiltersChange` |
| Panel de filtros | `filtersVisible` | `defaultFiltersVisible` | `onFiltersVisibleChange` |
| Orden | `sorting` | `defaultSorting` | `onSortingChange` |
| Selección | `selectedRowIds` | `defaultSelectedRowIds` | `onSelectionChange(ids, rows)` |
| Filas expandidas | `expandedRowIds` | `defaultExpandedRowIds` | `onExpandedRowsChange` |
| Columnas visibles | `columnVisibility` | `defaultColumnVisibility` | `onColumnVisibilityChange` |

## Propiedades

Solo `columns` es obligatoria. Además de las de la tabla anterior:

| Propiedad | Predeterminado | Descripción |
|---|---|---|
| `getRowId` | `row.id` | Identificador de la fila. Nunca se usa el índice; sin `id` ni `getRowId`, la tabla lanza un error. |
| `enablePagination`, `enableFilters`, `enableSorting` | `true` | Activan cada función. |
| `paginationMode`, `filterMode`, `sortingMode` | `'client'` | `'server'` delega el trabajo y solo notifica. |
| `totalRows` | — | Total en el servidor. Si se omite, se muestra "de más de N". |
| `rows` | `25` | Tamaño inicial de página. |
| `rowsPerPageOptions` | `[10, 25, 50, 100]` | Admite `{ label: 'Todos', value: -1 }`. |
| `showFilterChips` | `false` | Un chip por filtro aplicado. |
| `enableSelection` | `false` | Casillas de selección. |
| `selectionMode` | `'multiple'` | O `'single'`. |
| `isRowSelectable` | — | Excluye filas de la selección. |
| `keepSelection` | `false` | Conserva la selección al cambiar de página, filtros u orden. |
| `enableColumnVisibility` | `false` | Menú de columnas. |
| `renderExpandedRow` | — | Detalle de la fila; al definirlo se activan las filas expandibles. |
| `enableExpandableRows`, `isRowExpandable` | — | Desactivan la expansión por completo o por fila. |
| `onRowClick` | — | Ignora los clics en botones, enlaces y controles. Responde a Enter y Espacio. |
| `isRowDisabled` | — | Fila atenuada, sin clic ni selección. |
| `getRowProps` | — | Props y `sx` de cada `TableRow`. |
| `getRowLabel` | id | Nombre de la fila para lectores de pantalla. |
| `rowActions`, `rowActionsHeader` | —, `'Acciones'` | Última columna con acciones. |
| `loading` | `false` | Sin filas: skeleton. Con filas: barra de progreso. |
| `refreshing` | `false` | Solo barra de progreso. Pensada para `isFetching`. |
| `error`, `errorMessage`, `onRetry` | — | Un `Error` muestra `errorMessage`, nunca su texto técnico; un `string` se muestra tal cual. |
| `emptyMessage`, `noResultsMessage` | en español | Sin registros / sin coincidencias. |
| `title`, `toolbarActions`, `enableToolbar` | — | El toolbar aparece solo si tiene contenido. |
| `stickyHeader`, `maxHeight` | `false`, — | El encabezado fijo necesita un alto máximo; por defecto `70vh`. |
| `ariaLabel`, `sx` | — | Nombre accesible y estilos del contenedor. |

**Slots:** `renderToolbar`, `renderBulkActions`, `renderHeader`, `renderRow`, `renderPagination`, `renderEmptyState`, `renderErrorState`, `renderLoadingState`. Cada uno recibe un contexto tipado con lo necesario para reemplazar esa sección.

## Ejemplo avanzado

```tsx
// features/users/components/UsersAdminTable.tsx
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { DataTable, type ColumnDef } from '@shared/ui';
import type { User } from '../types';

interface UsersAdminTableProps {
  columns: ColumnDef<User>[];
  users: User[];
  error: Error | null;
  refreshing: boolean;
  onRetry: () => void;
  onOpen: (user: User) => void;
  onDeactivate: (users: User[]) => void;
}

export function UsersAdminTable({
  columns,
  users,
  error,
  refreshing,
  onRetry,
  onOpen,
  onDeactivate,
}: UsersAdminTableProps) {
  return (
    <DataTable<User>
      title="Usuarios"
      columns={columns}
      data={users}
      rows={50}
      density="compact"
      stickyHeader
      showFilterChips
      enableSelection
      keepSelection
      enableColumnVisibility
      defaultSorting={[{ columnId: 'name', direction: 'asc' }]}
      refreshing={refreshing}
      error={error}
      errorMessage="No pudimos cargar los usuarios."
      onRetry={onRetry}
      onRowClick={onOpen}
      getRowLabel={(user) => user.name}
      getRowProps={({ row }) => ({ sx: { opacity: row.status === 'inactive' ? 0.6 : 1 } })}
      renderExpandedRow={({ row }) => <Typography variant="body2">{row.email}</Typography>}
      renderBulkActions={({ selectedRows, clearSelection }) => (
        <Button
          size="small"
          onClick={() => {
            onDeactivate(selectedRows);
            clearSelection();
          }}
        >
          Desactivar
        </Button>
      )}
    />
  );
}
```

## Modo servidor

La tabla recibe solo la página actual y no vuelve a filtrar, ordenar ni paginar. `TableQueryParams` es serializable: sirve como llave de React Query y como cuerpo de la petición.

```ts
// features/users/types.ts
export interface User {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
}
```

El adaptador traduce entre la tabla y el origen de datos (REST, PostgreSQL, Power BI, Fabric…). Aquí se resuelve la diferencia de base: **la tabla y Material UI cuentan las páginas desde 0**. Si tu backend cuenta desde 1, suma 1 en este único lugar.

```ts
// features/users/api/users.http.ts
import { httpClient, type Paginated } from '@shared/api';
import type { TableQueryParams } from '@shared/ui';
import type { User } from '../types';

interface UserDto {
  user_id: string;
  full_name: string;
  email: string;
  is_active: boolean;
}

const toUser = (dto: UserDto): User => ({
  id: dto.user_id,
  name: dto.full_name,
  email: dto.email,
  status: dto.is_active ? 'active' : 'inactive',
});

export const usersHttp = {
  async list({ page, pageSize, filters, sorting }: TableQueryParams): Promise<Paginated<User>> {
    const response = await httpClient.get<Paginated<UserDto>>('/users', {
      page: page + 1, // base 0 → base 1
      pageSize,
      filters: filters.length > 0 ? JSON.stringify(filters) : undefined,
      sorting: sorting.length > 0 ? JSON.stringify(sorting) : undefined,
    });
    return { items: response.items.map(toUser), total: response.total };
  },
  update: (id: string, changes: Partial<User>) => httpClient.patch<UserDto>(`/users/${id}`, changes).then(toUser),
};
```

```ts
// features/users/query-keys.ts
import type { TableQueryParams } from '@shared/ui';

export const usersQueryKeys = {
  all: ['users'] as const,
  lists: () => [...usersQueryKeys.all, 'list'] as const,
  list: (params: TableQueryParams) => [...usersQueryKeys.lists(), params] as const,
};
```

```ts
// features/users/hooks/useUsers.ts
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { TableQueryParams } from '@shared/ui';
import { usersHttp } from '../api/users.http';
import { usersQueryKeys } from '../query-keys';

export function useUsers(params: TableQueryParams) {
  return useQuery({
    queryKey: usersQueryKeys.list(params),
    queryFn: () => usersHttp.list(params),
    placeholderData: keepPreviousData, // conserva las filas mientras llega la siguiente página
  });
}
```

```tsx
// features/users/pages/UsersPage.tsx
import { useState } from 'react';
import { DataTable, type ColumnDef, type TableFilter, type TableSort } from '@shared/ui';
import { useUsers } from '../hooks/useUsers';
import type { User } from '../types';

const columns: ColumnDef<User>[] = [
  { id: 'name', accessorKey: 'name', header: 'Nombre', sortable: true, filter: { type: 'text' } },
  { id: 'email', accessorKey: 'email', header: 'Correo', sortable: true, filter: { type: 'text' } },
];

export default function UsersPage() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [filters, setFilters] = useState<TableFilter[]>([]);
  const [sorting, setSorting] = useState<TableSort[]>([]);

  const { data, isLoading, isFetching, error, refetch } = useUsers({ page, pageSize, filters, sorting });

  return (
    <DataTable<User>
      columns={columns}
      data={data?.items}
      totalRows={data?.total}
      paginationMode="server"
      filterMode="server"
      sortingMode="server"
      page={page}
      pageSize={pageSize}
      filters={filters}
      sorting={sorting}
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
      onFiltersChange={setFilters}
      onSortingChange={setSorting}
      loading={isLoading}
      refreshing={isFetching}
      error={error}
      onRetry={() => void refetch()}
    />
  );
}
```

Al filtrar u ordenar, la tabla llama a `onFiltersChange` (u `onSortingChange`) y a `onPageChange(0)` en el mismo evento, así que React los agrupa y sale una sola petición.

Usa el mismo modo en las tres opciones. Con `paginationMode="server"` y `filterMode="client"` solo se filtraría la página visible.

## Actualizar filas

Lo recomendado es declarativo: cambia `data` y la tabla se actualiza. La referencia es una alternativa cómoda para operaciones puntuales.

```tsx
import { useRef } from 'react';
import Button from '@mui/material/Button';
import { DataTable, type ColumnDef, type DataTableRef } from '@shared/ui';
import type { User } from '../types';

export function EditableUsers({ columns, initialUsers }: { columns: ColumnDef<User>[]; initialUsers: User[] }) {
  const tableRef = useRef<DataTableRef<User>>(null);

  const replace = (user: User) => tableRef.current?.replaceRowTable(user.id, user);
  const deactivate = (id: string) => tableRef.current?.updateRowTable(id, { status: 'inactive' });

  return (
    <DataTable<User>
      ref={tableRef}
      columns={columns}
      defaultData={initialUsers}
      rowActions={({ row }) => (
        <>
          <Button size="small" onClick={() => replace({ ...row, name: row.name.toUpperCase() })}>
            Mayúsculas
          </Button>
          <Button size="small" onClick={() => deactivate(row.id)}>
            Desactivar
          </Button>
        </>
      )}
    />
  );
}
```

| Método | Comportamiento |
|---|---|
| `replaceRowTable(id, row)` | Reemplaza la fila. Puede cambiar el id (temporal → definitivo) si no pertenece a otra fila. |
| `updateRowTable(id, changes)` | Mezcla los cambios. Las claves que alterarían el identificador se ignoran. |
| `removeRowTable(id)` | Elimina la fila y la quita de la selección. |
| `insertRowTable(row)` | Inserta al inicio. Si el id ya existe, reemplaza esa fila. |
| `clearFilters()`, `clearFilter(columnId)` | Quitan filtros, incluido el texto aún sin aplicar. |
| `resetPagination()`, `resetSorting()` | Vuelven a los valores iniciales. |
| `resetTable()` | Restablece todo el estado de la tabla, menos los datos. |
| `getSelectedRows()` | Filas seleccionadas. |

Ninguna operación hace peticiones ni muta los datos. Filtros, orden, página y selección se conservan, y el resultado se recalcula. Un id inexistente no hace nada (con un aviso en desarrollo).

Con `data` controlado, la operación **solo notifica** mediante `onDataChange(data, change)` y el padre decide. Sin `onDataChange`, se ignora con un aviso. `change` describe la operación y `applyRowChange` la aplica sobre cualquier arreglo.

## React Query

Con datos remotos, React Query es la fuente de verdad: actualiza su caché, no la tabla.

```ts
// features/users/hooks/useUpdateUser.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Paginated } from '@shared/api';
import { applyRowChange, type RowChange } from '@shared/ui';
import type { User } from '../types';
import { usersHttp } from '../api/users.http';
import { usersQueryKeys } from '../query-keys';

type UsersPage = Paginated<User>;

export function useUpdateUser() {
  const queryClient = useQueryClient();

  /** Actualiza la fila en todas las páginas en caché sin volver a pedirlas. */
  const patchLists = (change: RowChange<User>) =>
    queryClient.setQueriesData<UsersPage>(
      { queryKey: usersQueryKeys.lists() },
      (page) => page && { ...page, items: applyRowChange(page.items, change) },
    );

  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: Partial<User> }) => usersHttp.update(id, changes),

    // 1. Actualización optimista.
    onMutate: async ({ id, changes }) => {
      await queryClient.cancelQueries({ queryKey: usersQueryKeys.lists() });
      const previous = queryClient.getQueriesData<UsersPage>({ queryKey: usersQueryKeys.lists() });
      patchLists({ type: 'update', id, changes });
      return { previous };
    },

    // 2. Rollback.
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, page]) => queryClient.setQueryData(key, page));
    },

    // 3. La respuesta del servidor es la versión definitiva de la fila.
    onSuccess: (user) => patchLists({ type: 'replace', id: user.id, row: user }),

    // 4. El cambio puede mover la fila de página, sacarla del filtro o alterar el total.
    onSettled: () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() }),
  });
}
```

Para actualizar una sola consulta, con la llave exacta:

```ts
import type { QueryClient } from '@tanstack/react-query';
import type { Paginated } from '@shared/api';
import { applyRowChange, type TableQueryParams } from '@shared/ui';
import type { User } from '../types';
import { usersQueryKeys } from '../query-keys';

export function setUserInPage(queryClient: QueryClient, params: TableQueryParams, user: User) {
  queryClient.setQueryData<Paginated<User>>(
    usersQueryKeys.list(params),
    (page) => page && { ...page, items: applyRowChange(page.items, { type: 'replace', id: user.id, row: user }) },
  );
}
```

**¿Cuándo invalidar?** En modo servidor, siempre que el cambio pueda afectar un filtro, el orden o el total; crear y eliminar siempre lo hacen. Si el campo editado no participa en nada de eso, basta con el paso 3. Invalida `usersQueryKeys.lists()`, no `usersQueryKeys.all`, para no recargar los detalles.

## Toolbar, búsqueda y preferencias

Todo es opcional: una tabla con solo `columns` y `data` se ve igual que antes. La toolbar no ocupa espacio si nada la necesita.

| Propiedad | Predeterminado | Descripción |
|---|---|---|
| `description` | — | Texto de apoyo bajo `title`. |
| `enableSearch` | si hay `search` u `onSearchChange` | Buscador integrado. En móvil ocupa todo el ancho. |
| `search`, `defaultSearch`, `onSearchChange` | `''` | Texto aplicado (tras el debounce). Cambiarlo vuelve a la primera página. |
| `searchMode` | `filterMode` | `client` busca en el texto formateado de las columnas `searchable` (por defecto, las que tienen accessor) sin distinguir mayúsculas ni acentos. `server` solo notifica. |
| `searchPlaceholder`, `searchDebounceMs` | `'Buscar'`, `350` | |
| `filterPlacement` | `'header'` | Ubicación por defecto de los filtros: `header`, `toolbar` (rápidos) o `panel` (avanzados). Cada columna lo sobrescribe con `filterPlacement`. Un filtro aparece en un solo lugar. Debajo de `md`, los de `toolbar` y `panel` pasan a un cajón «Filtros». |
| `showFilterChips` | `false` | Chips «Campo: valor» por filtro y por búsqueda, con «Limpiar todos». |
| `density`, `defaultDensity`, `onDensityChange` | `'normal'` | Filas de 44 (`compact`), 52 (`normal`, «Estándar») o 64 px (`comfortable`) como mínimo. |
| `enableDensitySelector` | `false` | El usuario elige la densidad desde la toolbar. Con `density` controlada, acompáñala de `onDensityChange`. |
| `tableId`, `persistPreferences` | —, `false` | Guarda en `localStorage` (`alexia:data-table:<tableId>`) solo la densidad y las columnas visibles. `{ density: false }` o `{ columns: false }` limitan qué se guarda. Lo guardado se valida al leerlo. |
| `enableColumnVisibility` | `false` | Menú de columnas con «Restablecer columnas». `hideable: false` impide ocultar una. |
| `onExport`, `exportFormats` | — | Botón «Exportar». La tabla no genera archivos: entrega filas, columnas visibles y la consulta aplicada (`scope: 'page'` en modo servidor: exporta desde el backend). |
| `getRowActions` | — | Menú de tres puntos por fila a partir de `RowAction[]`. `rowActions` sigue disponible para contenido propio. |
| `getRowState` | — | Progreso por fila (`DataTableRowState`): barra en el borde inferior, `aria-busy` y, con `disabled`, selección, clic y menú bloqueados en esa fila. |
| `emptyDescription`, `emptyAction` | — | Texto y acción del estado sin registros. |

`renderCell` recibe además `density` y `rowState`. `RowAction` admite `id`, `visible`, `tooltip`, `variant: 'destructive'` (se separa y se pinta como error) y `confirm` (diálogo antes de ejecutar). Componentes de apoyo: `StatusChip` (estados, delineado, con icono), `TagChip`/`TagList` (categorías y roles, rellenos, sin icono) y `EntityIdentity` (avatar o iniciales, título y subtítulo).

### Ejemplo básico (lo mínimo)

```tsx
<DataTable columns={columns} data={rows} />
```

### Ejemplo avanzado (cliente)

```tsx
const columns: ColumnDef<Product>[] = [
  { id: 'name', accessorKey: 'name', header: 'Producto', sortable: true, hideable: false,
    renderCell: ({ row, density }) => (
      <EntityIdentity title={row.name} subtitle={row.sku} size={density === 'compact' ? 'small' : 'medium'} />
    ) },
  { id: 'category', accessorKey: 'category', header: 'Categoría', filterPlacement: 'toolbar',
    filter: { type: 'select', options: categoryOptions } },
  { id: 'price', accessorKey: 'price', header: 'Precio', align: 'right', filterPlacement: 'panel',
    filter: { type: 'numberRange' } },
  { id: 'createdAt', accessorKey: 'createdAt', header: 'Alta', filterPlacement: 'panel',
    filter: { type: 'dateRange' } },
];

<DataTable
  columns={columns}
  data={products}
  title="Productos"
  description="Catálogo vigente"
  enableSearch
  showFilterChips
  enableDensitySelector
  enableColumnVisibility
  tableId="catalog.products"
  persistPreferences
  onExport={({ rows, columns }) => downloadCsv(rows, columns)}
  getRowLabel={(row) => row.name}
  getRowActions={({ row }) => [
    { id: 'edit', label: 'Editar', icon: <EditOutlined fontSize="small" />, visible: can('products:update'), onClick: () => edit(row) },
    { id: 'delete', label: 'Eliminar', variant: 'destructive', visible: can('products:delete'),
      confirm: { title: 'Eliminar producto', message: `${row.name} dejará de estar disponible.` },
      onClick: () => remove(row.id) },
  ]}
/>
```

### Ejemplo remoto (servidor, React Query)

El estado de la consulta vive en la página; la tabla solo notifica. No hay estado duplicado.

```tsx
const [query, setQuery] = useState<TableQueryParams & { search: string }>({
  page: 0, pageSize: 25, filters: [], sorting: [], search: '',
});
const { data, isLoading, isFetching, error, refetch } = useProducts(query); // placeholderData: keepPreviousData

<DataTable
  columns={columns}
  data={data?.items}
  totalRows={data?.total}
  paginationMode="server" filterMode="server" sortingMode="server"
  page={query.page} onPageChange={(page) => setQuery((q) => ({ ...q, page }))}
  pageSize={query.pageSize} onPageSizeChange={(pageSize) => setQuery((q) => ({ ...q, pageSize }))}
  filters={query.filters} onFiltersChange={(filters) => setQuery((q) => ({ ...q, filters }))}
  sorting={query.sorting} onSortingChange={(sorting) => setQuery((q) => ({ ...q, sorting }))}
  search={query.search} onSearchChange={(search) => setQuery((q) => ({ ...q, search }))}
  loading={isLoading} refreshing={isFetching} error={error} onRetry={() => void refetch()}
/>
```

Al cambiar filtros, búsqueda u orden la tabla llama a `onPageChange(0)`. En modo servidor nunca filtra ni busca sobre la página recibida.

### Ejemplo de progreso por fila

La fuente puede ser cualquiera (estado local, React Query, Zustand): la tabla no importa stores, solo llama a `getRowState`.

```tsx
const sync = useSyncProduct(); // useMutation
const progress = useUploadProgress(); // p. ej. Record<RowId, number> en un store del módulo

<DataTable
  columns={columns}
  data={products}
  getRowState={(row, rowId) => {
    if (sync.isPending && sync.variables === rowId) return { pending: true, label: 'Sincronizando', disabled: true };
    const value = progress[rowId];
    return value === undefined ? undefined : { pending: true, progress: value, label: 'Subiendo imagen' };
  }}
/>
```

Solo esa fila muestra la barra (`role="progressbar"` con `aria-valuenow` si hay porcentaje); el resto de la tabla sigue usable. Con `renderRow` propio, agrega `position: 'relative'` al `TableRow` para que la barra quede en su borde.

## Encabezado inteligente y acciones fijas

Siempre hay **una sola fila de encabezado**.

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `headerMode` | `'default'` | `'default'`: títulos con orden; los filtros de encabezado van al panel que abre la toolbar. `'smart'`: el título de cada columna con filtro **es** el filtro (el nombre funciona como placeholder y sigue siendo el nombre accesible). Texto, número, select, booleano y multiselección se editan en la celda; rangos, fechas y filtros propios, en una ventana anclada. Con valor: velo del primario y botón × para quitarlo. El orden aparece como botón discreto. Con `renderHeader` se usa `'default'`. |
| `onAdd` / `addLabel` | — / «Agregar» | Botón «+» a la izquierda de la toolbar. Pásalo solo si hay permiso. |
| `addActions` | — | Varias formas de crear (p. ej. «Agregar integrante» y «Nueva persona»): el «+» abre un menú. Cada acción admite `disabled` y `disabledReason`. Tiene prioridad sobre `onAdd`. |
| `stickyRowActions` | `true` | La columna de acciones queda fija a la derecha (`position: sticky`), con sombra lateral solo cuando hay contenido oculto detrás. |

La toolbar muestra además:

- **Limpiar filtros** (papelera), con una insignia que cuenta las columnas filtradas. Se deshabilita si no hay filtros. Borra solo los filtros de columna y vuelve a la página 1; conserva búsqueda, orden y columnas.
- **Exportar** con el icono de Excel cuando los formatos son `xlsx`. El icono es `ExcelIcon`, exportado por `@shared/ui`.
- **Configurar columnas**: un solo menú con columnas y, si `enableDensitySelector`, la densidad.

Cuando el API recibe una búsqueda general (`search`) por varios campos, pon un filtro `text` en la columna principal y sepáralo en la página con `extractSearchFilter(filters, columnId)`: la búsqueda conserva su alcance y vive en el encabezado.

Con `getRowActions`, el menú de cada fila usa un botón delineado con icono de lista (`RowActionsMenu trigger="list"`).

El pie muestra «Mostrando a – b de N registros», «Filas por página» y la navegación por número, con la página actual resaltada.

```tsx
<DataTable
  headerMode="smart"
  onAdd={can('users:create') ? openCreate : undefined}
  addLabel="Nuevo usuario"
  rowActionsHeader="Opciones"
  getRowActions={({ row }) => actionsFor(row)}
  {...rest}
/>
```

## Rendimiento

- Declara `columns` fuera del componente y mantén estable la referencia de `data`.
- Al seleccionar o expandir solo se repinta la fila afectada. `onRowClick` puede ser una función en línea; `getRowProps`, `renderRow`, `renderExpandedRow`, `rowActions` y `columns` necesitan identidad estable para conservar esa ventaja.
- Con miles de registros, usa el modo servidor. En cliente, filtrar y ordenar recorre todos los datos en cada cambio.
- Evita `enablePagination={false}` y la opción "Todos" con muchos registros: no hay virtualización.

## Limitaciones conocidas

- Sin virtualización, edición en celda, agrupación, ni redimensionar o reordenar columnas arrastrando.
- El encabezado ordena por una columna a la vez. `sorting` sí admite varios criterios cuando lo defines desde fuera.
- Si ninguna columna visible tiene filtro, el botón para mostrarlos desaparece; los filtros aplicados se siguen viendo con `showFilterChips`.
- Las columnas fijas ocupan ancho permanente: en móvil, fija como máximo una columna angosta.
- Los campos de fecha son nativos: su formato depende del idioma del navegador.
- Sin vista de tarjetas en móvil: la tabla se desplaza en horizontal dentro de su contenedor y las columnas con `hideBelow` se ocultan.
- La búsqueda local recorre todas las filas en cada cambio; con muchos registros usa modo servidor.
- `getRowState` se evalúa en cada render: devuelve `undefined` para las filas sin proceso.
- Los textos están en español. Se personalizan los mensajes de estado; el resto, con los slots.

## Arquitectura

```
DataTable/
├── DataTable.tsx     Composición: une estado y secciones visuales
├── components/       Toolbar, encabezado, filtros, filas, paginación y estados
├── filters/          Un control por tipo de filtro; FilterControl elige cuál
├── hooks/            useDataTable coordina un hook por responsabilidad
├── utils/            Funciones puras: filtrar, ordenar, paginar, operar filas
├── types/            Contratos públicos
└── __tests__/
```

En modo cliente el orden es siempre: datos → filtrado → ordenamiento → paginación → render.

`useControllableState` resuelve controlado/no controlado para todo el estado, sin copiar props en estados internos.

**Agregar un tipo de filtro:** añade su configuración a la unión `ColumnFilterConfig`, crea su control en `filters/`. TypeScript señalará los `switch` que faltan (`FilterControl`, operador predeterminado y evaluación).
