import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatRelativeTime } from '@shared/lib';
import {
  DataTable,
  ErrorState,
  StatusChip,
  type ColumnDef,
  type DataTableProps,
  type RowAction,
  type TableFilter,
} from '@shared/ui';
import { ROLE_STATUSES } from '../constants';
import type { Role, RoleStatus } from '../types';

const statusOptions = (Object.keys(ROLE_STATUSES) as RoleStatus[]).map((value) => ({
  value,
  label: ROLE_STATUSES[value].label,
}));

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const columns: ColumnDef<Role>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Rol',
    // El backend busca por nombre o código: la página envía este filtro como `search`.
    filter: { type: 'text' },
    renderCell: ({ row }) => (
      <Box sx={{ minWidth: 0, py: 0.5 }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {row.name}
          </Typography>
          {row.isSystem && <Chip size="small" variant="outlined" label="Plataforma" />}
        </Stack>
        <Typography variant="caption" component="div" noWrap sx={{ color: 'text.secondary' }}>
          {row.description ?? row.code}
        </Typography>
      </Box>
    ),
  },
  { id: 'code', accessorKey: 'code', header: 'Código', hideBelow: 'lg' },
  {
    id: 'permissionCount',
    accessorKey: 'permissionCount',
    header: 'Permisos',
    hideBelow: 'sm',
    formatValue: ({ row }) => plural(row.permissionCount, 'permiso', 'permisos'),
  },
  {
    id: 'userCount',
    accessorKey: 'userCount',
    header: 'Personas',
    hideBelow: 'md',
    formatValue: ({ row }) => plural(row.userCount, 'persona', 'personas'),
  },
  {
    id: 'status',
    header: 'Estado',
    filter: { type: 'select', options: statusOptions },
    renderCell: ({ row }) => <StatusChip {...ROLE_STATUSES[row.isActive ? 'active' : 'inactive']} variant="soft" />,
  },
  {
    id: 'updatedAt',
    accessorKey: 'updatedAt',
    header: 'Última modificación',
    hideBelow: 'lg',
    formatValue: ({ row }) => formatRelativeTime(row.updatedAt),
  },
];

type ControlledTableProps = Required<
  Pick<DataTableProps<Role>, 'onPageChange' | 'onPageSizeChange' | 'onFiltersChange'>
>;

interface RolesTableProps extends ControlledTableProps {
  roles?: Role[];
  total?: number;
  page: number;
  pageSize: number;
  filters: TableFilter[];
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  isSearching: boolean;
  onRetry: () => void;
  /** Sin callback, la acción no se ofrece (p. ej. por falta de permiso). */
  onEdit?: (role: Role) => void;
  onDelete?: (role: Role) => void;
  /** Alta de rol; la página lo pasa solo con el permiso. */
  onAdd?: () => void;
}

/** Motivo por el que un rol no se puede eliminar; `undefined` si sí se puede. */
const deleteBlocker = (role: Role) => {
  if (role.isSystem) return 'Los roles de la plataforma no se eliminan';
  if (role.userCount > 0) return 'Hay personas con este rol: desactívalo o quítaselo primero';
  return undefined;
};

/** Presentación: recibe datos y callbacks, no sabe de la API. */
export function RolesTable({ roles, total, isSearching, onEdit, onDelete, onAdd, ...table }: RolesTableProps) {
  const actionsFor = (role: Role): RowAction[] => {
    const blocker = deleteBlocker(role);
    return [
      ...(onEdit ? [{ label: 'Editar', icon: <EditOutlined fontSize="small" />, onClick: () => onEdit(role) }] : []),
      ...(onDelete
        ? [
            {
              label: 'Eliminar',
              icon: <DeleteOutline fontSize="small" />,
              variant: 'destructive' as const,
              disabled: blocker !== undefined,
              tooltip: blocker,
              // La confirmación la muestra la página.
              onClick: () => onDelete(role),
            },
          ]
        : []),
    ];
  };

  return (
    <DataTable<Role>
      {...table}
      ariaLabel="Roles"
      columns={columns}
      data={roles}
      totalRows={total}
      getRowId={(role) => role.id}
      getRowLabel={(role) => role.name}
      paginationMode="server"
      filterMode="server"
      headerMode="smart"
      onAdd={onAdd}
      addLabel="Nuevo rol"
      rowsPerPageOptions={[10, 25, 50]}
      emptyMessage={isSearching ? 'Ningún rol coincide con la búsqueda' : 'Aún no hay roles'}
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActionsHeader="Opciones"
      getRowActions={onEdit || onDelete ? ({ row }) => actionsFor(row) : undefined}
    />
  );
}
