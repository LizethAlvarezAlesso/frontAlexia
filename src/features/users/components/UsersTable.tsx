import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatRelativeTime, getInitials } from '@shared/lib';
import {
  DataTable,
  ErrorState,
  RowActionsMenu,
  StatusChip,
  type ColumnDef,
  type DataTableProps,
  type TableFilter,
  type TableSort,
} from '@shared/ui';
import { USER_STATUSES } from '../constants';
import type { OrganizationUser, UserStatus } from '../types';

const statusOptions = (Object.keys(USER_STATUSES) as UserStatus[]).map((value) => ({
  value,
  label: USER_STATUSES[value].label,
}));

const columns: ColumnDef<OrganizationUser>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Usuario',
    sortable: true,
    renderCell: ({ row }) => (
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, py: 0.5 }}>
        <Avatar aria-hidden sx={(theme) => ({
            display: { xs: 'none', sm: 'flex' },
            width: 32,
            height: 32,
            fontSize: '0.8125rem',
            color: 'primary.main',
            bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.1),
          })}
        >
          {getInitials(row.name)}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {row.name}
          </Typography>
          <Typography
            variant="caption"
            component="div"
            noWrap
            // En móvil el correo se recorta al ancho del nombre en vez de ensanchar la columna.
            sx={{ color: 'text.secondary', width: { xs: 0, sm: 'auto' }, minWidth: '100%' }}
          >
            {row.email}
          </Typography>
        </Box>
      </Stack>
    ),
  },
  {
    id: 'roles',
    accessorKey: 'roles',
    header: 'Roles',
    hideBelow: 'md',
    formatValue: ({ row }) => (row.roles.length > 0 ? row.roles.join(', ') : 'Sin rol'),
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Estado',
    filter: { type: 'select', options: statusOptions },
    renderCell: ({ row }) => <StatusChip {...USER_STATUSES[row.status]} />,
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
  Pick<DataTableProps<OrganizationUser>, 'onPageChange' | 'onPageSizeChange' | 'onFiltersChange' | 'onSortingChange'>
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
  /** Hay una búsqueda activa fuera de la tabla. */
  isSearching: boolean;
  onRetry: () => void;
  onCopyEmail: (user: OrganizationUser) => void;
}

/** Presentación: recibe datos y callbacks, no sabe de la API. */
export function UsersTable({ users, total, isSearching, onCopyEmail, ...table }: UsersTableProps) {
  return (
    <DataTable<OrganizationUser>
      {...table}
      ariaLabel="Usuarios de la organización"
      columns={columns}
      data={users}
      totalRows={total}
      paginationMode="server"
      filterMode="server"
      sortingMode="server"
      showFilterChips
      getRowLabel={(user) => user.name}
      emptyMessage={isSearching ? 'Ningún usuario coincide con la búsqueda' : 'Aún no hay usuarios'}
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActionsHeader="Acciones"
      rowActions={({ row }) => (
        <RowActionsMenu
          label={row.name}
          actions={[
            { label: 'Copiar correo', icon: <ContentCopyOutlined fontSize="small" />, onClick: () => onCopyEmail(row) },
          ]}
        />
      )}
    />
  );
}
