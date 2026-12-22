import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { formatRelativeTime } from '@shared/lib';
import {
  DataTable,
  EntityIdentity,
  ErrorState,
  StatusChip,
  TagList,
  type ColumnDef,
  type DataTableProps,
  type DataTableRowState,
  type RowAction,
  type TableFilter,
  type TableSort,
} from '@shared/ui';
import { LISTED_USER_STATUSES, USER_STATUSES } from '../constants';
import type { OrganizationUser, UserStatus } from '../types';

const statusOptions = LISTED_USER_STATUSES.map((value: UserStatus) => ({
  value,
  label: USER_STATUSES[value].label,
}));

const columns: ColumnDef<OrganizationUser>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Usuario',
    sortable: true,
    hideable: false,
    // El backend busca por nombre o correo: este filtro viaja como `search`.
    filter: { type: 'text' },
    renderCell: ({ row, density }) => (
      <EntityIdentity
        title={row.name}
        // En pantallas angostas la columna Correo se oculta: el correo vuelve bajo el nombre.
        subtitle={row.email}
        hideSubtitleFrom="md"
        size={density === 'compact' ? 'small' : 'medium'}
        hideAvatarOnMobile
      />
    ),
  },
  {
    id: 'email',
    accessorKey: 'email',
    header: 'Correo',
    hideBelow: 'md',
    truncate: true,
    maxWidth: 280,
    renderCell: ({ row }) => (
      <Box component="span" sx={{ color: 'text.secondary' }}>
        {row.email}
      </Box>
    ),
  },
  {
    id: 'roles',
    accessorKey: 'roles',
    header: 'Roles',
    hideBelow: 'md',
    formatValue: ({ row }) => (row.roles.length > 0 ? row.roles.join(', ') : 'Sin rol'),
    renderCell: ({ row }) => <TagList items={row.roles} emptyLabel="Sin rol" />,
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Estado',
    filter: { type: 'select', options: statusOptions },
    renderCell: ({ row }) => <StatusChip {...USER_STATUSES[row.status]} variant="soft" />,
  },
  {
    id: 'lastAccessAt',
    accessorKey: 'lastAccessAt',
    header: 'Último acceso',
    sortable: true,
    hideBelow: 'lg',
    formatValue: ({ row }) => (row.lastAccessAt ? formatRelativeTime(row.lastAccessAt) : 'Nunca'),
  },
];

type ControlledTableProps = Required<
  Pick<
    DataTableProps<OrganizationUser>,
    'onPageChange' | 'onPageSizeChange' | 'onFiltersChange' | 'onSortingChange'
  >
>;

interface UsersTableProps extends ControlledTableProps {
  users?: OrganizationUser[];
  total?: number;
  page: number;
  pageSize: number;
  filters: TableFilter[];
  sorting: TableSort[];
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  onRetry: () => void;
  /** Acciones de la fila según los permisos de quien consulta (las decide la página). */
  getRowActions: (user: OrganizationUser) => RowAction[];
  /** Proceso en curso sobre un usuario (cambio de estado, cierre de sesiones…). */
  getRowState?: (user: OrganizationUser) => DataTableRowState | undefined;
  /** Acción del estado vacío; la página decide si el permiso la permite. */
  emptyAction?: ReactNode;
  /** Descarga en Excel con los filtros y el orden actuales. Sin él no aparece el botón. */
  onExportExcel?: () => void;
  /** Alta de usuario; la página lo pasa solo si el permiso lo permite. */
  onAdd?: () => void;
}

const EXCEL_FORMAT = [{ id: 'xlsx', label: 'Excel' }] as const;

/** Presentación: recibe datos y callbacks, no sabe de la API. */
export function UsersTable({
  users,
  total,
  getRowActions,
  getRowState,
  emptyAction,
  onExportExcel,
  onAdd,
  ...table
}: UsersTableProps) {
  const isSearching = table.filters.some(({ columnId }) => columnId === 'name');

  return (
    <DataTable<OrganizationUser>
      {...table}
      tableId="users.list"
      persistPreferences
      ariaLabel="Usuarios de la organización"
      columns={columns}
      data={users}
      totalRows={total}
      paginationMode="server"
      filterMode="server"
      sortingMode="server"
      headerMode="smart"
      onAdd={onAdd}
      addLabel="Nuevo usuario"
      enableDensitySelector
      enableColumnVisibility
      onExport={onExportExcel && (() => onExportExcel())}
      exportFormats={EXCEL_FORMAT}
      getRowLabel={(user) => user.name}
      getRowState={getRowState}
      emptyMessage="Aún no hay usuarios"
      emptyAction={emptyAction}
      noResultsMessage={isSearching ? 'Ningún usuario coincide con la búsqueda' : undefined}
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActionsHeader="Opciones"
      getRowActions={({ row }) => getRowActions(row)}
    />
  );
}
