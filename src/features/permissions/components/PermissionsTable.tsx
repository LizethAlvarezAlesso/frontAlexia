import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DataTable, ErrorState, StatusChip, type ColumnDef } from '@shared/ui';
import type { PermissionItem } from '../types';

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function buildColumns(items: readonly PermissionItem[]): ColumnDef<PermissionItem>[] {
  const modules = [...new Map(items.map((p) => [p.moduleId, p.moduleName])).entries()].map(([value, label]) => ({
    value,
    label,
  }));
  return [
    {
      id: 'name',
      accessorKey: 'name',
      header: 'Permiso',
      filter: { type: 'text', placeholder: 'Nombre o código' },
      renderCell: ({ row }) => (
        <Box sx={{ minWidth: 0, py: 0.5 }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {row.moduleName} › {row.name}
            </Typography>
            {row.isSystem && <Chip size="small" variant="outlined" label="Plataforma" />}
          </Stack>
          <Typography variant="caption" component="div" noWrap sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
            {row.code}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'module',
      accessorKey: 'moduleId',
      header: 'Módulo',
      hideBelow: 'md',
      filter: { type: 'select', options: modules },
      formatValue: ({ row }) => row.moduleName,
    },
    {
      id: 'roleCount',
      accessorKey: 'roleCount',
      header: 'Roles',
      hideBelow: 'sm',
      formatValue: ({ row }) => plural(row.roleCount, 'rol', 'roles'),
    },
    {
      id: 'exceptionCount',
      accessorKey: 'exceptionCount',
      header: 'Excepciones',
      hideBelow: 'lg',
      formatValue: ({ row }) => plural(row.exceptionCount, 'persona', 'personas'),
    },
    {
      id: 'status',
      header: 'Estado',
      accessorFn: (row) => (row.isActive ? 'active' : 'inactive'),
      filter: {
        type: 'select',
        options: [
          { value: 'active', label: 'Activo' },
          { value: 'inactive', label: 'Inactivo' },
        ],
      },
      renderCell: ({ row }) => (
        <StatusChip label={row.isActive ? 'Activo' : 'Inactivo'} tone={row.isActive ? 'success' : 'neutral'} />
      ),
    },
  ];
}

const deleteHint = (permission: PermissionItem) =>
  permission.isSystem || permission.action === 'access'
    ? 'Los permisos de la plataforma y el acceso al módulo no se eliminan'
    : `Eliminar ${permission.name}`;

interface PermissionsTableProps {
  permissions?: PermissionItem[];
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  onRetry: () => void;
  onEdit?: (permission: PermissionItem) => void;
  onDelete?: (permission: PermissionItem) => void;
}

/** Catálogo de permisos (módulo + acción). Filtra y pagina en el cliente: son pocas decenas. */
export function PermissionsTable({ permissions, onEdit, onDelete, ...table }: PermissionsTableProps) {
  return (
    <DataTable<PermissionItem>
      {...table}
      ariaLabel="Catálogo de permisos"
      columns={buildColumns(permissions ?? [])}
      data={permissions}
      getRowId={(permission) => permission.id}
      getRowLabel={(permission) => `${permission.moduleName} › ${permission.name}`}
      showFilterChips
      defaultFiltersVisible
      pageSize={25}
      rowsPerPageOptions={[25, 50, 100]}
      emptyMessage="Aún no hay permisos"
      noResultsMessage="Ningún permiso coincide con los filtros"
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActionsHeader="Acciones"
      rowActions={
        onEdit || onDelete
          ? ({ row }) => (
              <>
                {onEdit && (
                  <Tooltip title={`Editar ${row.name}`}>
                    <IconButton size="small" aria-label={`Editar ${row.code}`} onClick={() => onEdit(row)}>
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {onDelete && (
                  <Tooltip title={deleteHint(row)}>
                    <span>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label={`Eliminar ${row.code}`}
                        disabled={row.isSystem || row.action === 'access'}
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
