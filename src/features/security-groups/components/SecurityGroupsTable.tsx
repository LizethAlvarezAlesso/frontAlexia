import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import BlockOutlined from '@mui/icons-material/BlockOutlined';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import { formatDate } from '@shared/lib';
import {
  DataTable,
  ErrorState,
  StatusChip,
  type ColumnDef,
  type DataTableProps,
  type RowAction,
  type TableFilter,
  type TableSort,
} from '@shared/ui';
import { GROUP_STATUSES } from '../constants';
import type { GroupStatus, SecurityGroup } from '../types';

const statusOptions = (Object.keys(GROUP_STATUSES) as GroupStatus[]).map((value) => ({
  value,
  label: GROUP_STATUSES[value].label,
}));

const columns: ColumnDef<SecurityGroup>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Nombre',
    sortable: true,
    // El backend busca por nombre o código: la página envía este filtro como `search`.
    filter: { type: 'text' },
    renderCell: ({ row }) => (
      <Box sx={{ minWidth: 0, py: 0.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {row.name}
        </Typography>
        {row.administeredByMe && <Chip size="small" variant="outlined" label="Lo administras" sx={{ mt: 0.5 }} />}
      </Box>
    ),
  },
  { id: 'code', accessorKey: 'code', header: 'Código', sortable: true, hideBelow: 'md' },
  {
    id: 'description',
    accessorKey: 'description',
    header: 'Descripción',
    hideBelow: 'lg',
    renderCell: ({ row }) => (
      <Typography variant="body2" noWrap sx={{ color: 'text.secondary', maxWidth: 280 }}>
        {row.description ?? '—'}
      </Typography>
    ),
  },
  { id: 'memberCount', accessorKey: 'memberCount', header: 'Integrantes', sortable: true, align: 'right' },
  {
    id: 'adminCount',
    accessorKey: 'adminCount',
    header: 'Administradores delegados',
    sortable: true,
    align: 'right',
    hideBelow: 'sm',
  },
  {
    id: 'status',
    header: 'Estado',
    sortable: true,
    filter: { type: 'select', options: statusOptions },
    renderCell: ({ row }) => <StatusChip {...GROUP_STATUSES[row.isActive ? 'active' : 'inactive']} variant="soft" />,
  },
  {
    id: 'createdAt',
    accessorKey: 'createdAt',
    header: 'Creación',
    sortable: true,
    hideBelow: 'lg',
    formatValue: ({ row }) => formatDate(row.createdAt),
  },
];

type ControlledTableProps = Required<
  Pick<DataTableProps<SecurityGroup>, 'onPageChange' | 'onPageSizeChange' | 'onFiltersChange' | 'onSortingChange'>
>;

interface SecurityGroupsTableProps extends ControlledTableProps {
  groups?: SecurityGroup[];
  total?: number;
  page: number;
  pageSize: number;
  filters: TableFilter[];
  sorting: TableSort[];
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  isFiltered: boolean;
  onRetry: () => void;
  onOpen: (group: SecurityGroup, tab?: 'members') => void;
  onEdit: (group: SecurityGroup) => void;
  onToggleStatus: (group: SecurityGroup) => void;
  /** Alta de grupo; la página lo pasa solo con el permiso. */
  onAdd?: () => void;
}

/**
 * Presentación: recibe datos y callbacks, no sabe de la API. Cada fila ofrece solo las acciones
 * que el backend reporta en `capabilities`.
 */
export function SecurityGroupsTable({
  groups,
  total,
  isFiltered,
  onOpen,
  onEdit,
  onToggleStatus,
  onAdd,
  ...table
}: SecurityGroupsTableProps) {
  const actionsFor = (group: SecurityGroup): RowAction[] => [
    { label: 'Consultar', icon: <VisibilityOutlined fontSize="small" />, onClick: () => onOpen(group) },
    ...(group.capabilities.canManage
      ? [
          { label: 'Editar', icon: <EditOutlined fontSize="small" />, onClick: () => onEdit(group) },
          {
            label: 'Administrar integrantes',
            icon: <GroupOutlined fontSize="small" />,
            onClick: () => onOpen(group, 'members'),
          },
          group.isActive
            ? {
                label: 'Desactivar',
                icon: <BlockOutlined fontSize="small" />,
                variant: 'destructive' as const,
                onClick: () => onToggleStatus(group),
              }
            : { label: 'Activar', icon: <CheckCircleOutline fontSize="small" />, onClick: () => onToggleStatus(group) },
        ]
      : group.capabilities.canAdminister
        ? [
            {
              label: 'Administrar integrantes',
              icon: <GroupOutlined fontSize="small" />,
              onClick: () => onOpen(group, 'members'),
            },
          ]
        : []),
  ];

  return (
    <DataTable<SecurityGroup>
      {...table}
      ariaLabel="Grupos de seguridad"
      columns={columns}
      data={groups}
      totalRows={total}
      getRowId={(group) => group.id}
      getRowLabel={(group) => group.name}
      paginationMode="server"
      filterMode="server"
      sortingMode="server"
      headerMode="smart"
      onAdd={onAdd}
      addLabel="Nuevo grupo de seguridad"
      rowsPerPageOptions={[10, 25, 50]}
      onRowClick={(group) => onOpen(group)}
      emptyMessage={isFiltered ? 'Ningún grupo coincide con la búsqueda o los filtros' : 'Aún no hay grupos de seguridad'}
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActionsHeader="Opciones"
      getRowActions={({ row }) => actionsFor(row)}
    />
  );
}
