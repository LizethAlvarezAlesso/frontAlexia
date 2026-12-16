import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { formatRelativeTime } from '@shared/lib';
import {
  DataTable,
  ErrorState,
  StatusChip,
  type ColumnDef,
  type DataTableProps,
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
    renderCell: ({ row }) => <StatusChip {...ROLE_STATUSES[row.isActive ? 'active' : 'inactive']} />,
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
}

const deleteHint = (role: Role) => {
  if (role.isSystem) return 'Los roles de la plataforma no se eliminan';
  if (role.userCount > 0) return 'Hay personas con este rol: desactívalo o quítaselo primero';
  return `Eliminar ${role.name}`;
};

/** Presentación: recibe datos y callbacks, no sabe de la API. */
export function RolesTable({ roles, total, isSearching, onEdit, onDelete, ...table }: RolesTableProps) {
  const hasActions = Boolean(onEdit || onDelete);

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
      showFilterChips
      rowsPerPageOptions={[10, 25, 50]}
      emptyMessage={isSearching ? 'Ningún rol coincide con la búsqueda' : 'Aún no hay roles'}
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActionsHeader="Acciones"
      rowActions={
        hasActions
          ? ({ row }) => (
              <>
                {onEdit && (
                  <Tooltip title={`Editar ${row.name}`}>
                    <IconButton size="small" aria-label={`Editar ${row.name}`} onClick={() => onEdit(row)}>
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {onDelete && (
                  <Tooltip title={deleteHint(row)}>
                    {/* El span mantiene el tooltip cuando el botón está deshabilitado. */}
                    <span>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label={`Eliminar ${row.name}`}
                        disabled={row.isSystem || row.userCount > 0}
                        onClick={() => onDelete(row)}
                      >
                        <DeleteOutline fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                )}
              </>
            )
          : undefined
      }
    />
  );
}
