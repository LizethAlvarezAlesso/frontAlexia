import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { normalizeText } from '@shared/lib';
import { DataTable, ErrorState, StatusChip, type ColumnDef, type RowAction } from '@shared/ui';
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
      filter: {
        type: 'text',
        // Busca en el nombre y en el código técnico (`<módulo>.<acción>`).
        filterFn: ({ row, filter }) => {
          const term = normalizeText(String(filter.value ?? '').trim());
          return normalizeText(`${row.name} ${row.code}`).includes(term);
        },
      },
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
        <StatusChip
          label={row.isActive ? 'Activo' : 'Inactivo'}
          tone={row.isActive ? 'success' : 'neutral'}
          variant="soft"
        />
      ),
    },
  ];
}

/** Motivo por el que un permiso no se puede eliminar; `undefined` si sí se puede. */
const deleteBlocker = (permission: PermissionItem) =>
  permission.isSystem || permission.action === 'access'
    ? 'Los permisos de la plataforma y el acceso al módulo no se eliminan'
    : undefined;

interface PermissionsTableProps {
  permissions?: PermissionItem[];
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  onRetry: () => void;
  onEdit?: (permission: PermissionItem) => void;
  onDelete?: (permission: PermissionItem) => void;
  /** Alta de permiso; la página lo pasa solo con el permiso. */
  onAdd?: () => void;
}

/**
 * Catálogo de permisos (módulo + acción). Filtra y pagina en el cliente: son pocas decenas. El
 * módulo acompaña al nombre y tiene su propio filtro, para no perder el contexto de agrupación.
 */
export function PermissionsTable({ permissions, onEdit, onDelete, onAdd, ...table }: PermissionsTableProps) {
  const actionsFor = (permission: PermissionItem): RowAction[] => {
    const blocker = deleteBlocker(permission);
    return [
      ...(onEdit ? [{ label: 'Editar', icon: <EditOutlined fontSize="small" />, onClick: () => onEdit(permission) }] : []),
      ...(onDelete
        ? [
            {
              label: 'Eliminar',
              icon: <DeleteOutline fontSize="small" />,
              variant: 'destructive' as const,
              disabled: blocker !== undefined,
              tooltip: blocker,
              // La confirmación la muestra la página.
              onClick: () => onDelete(permission),
            },
          ]
        : []),
    ];
  };

  return (
    <DataTable<PermissionItem>
      {...table}
      ariaLabel="Catálogo de permisos"
      columns={buildColumns(permissions ?? [])}
      data={permissions}
      getRowId={(permission) => permission.id}
      getRowLabel={(permission) => `${permission.moduleName} › ${permission.name}`}
      headerMode="smart"
      onAdd={onAdd}
      addLabel="Nuevo permiso"
      rows={25}
      rowsPerPageOptions={[25, 50, 100]}
      emptyMessage="Aún no hay permisos"
      noResultsMessage="Ningún permiso coincide con los filtros"
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActionsHeader="Opciones"
      getRowActions={onEdit || onDelete ? ({ row }) => actionsFor(row) : undefined}
    />
  );
}
