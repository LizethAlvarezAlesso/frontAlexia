import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { formatDate } from '@shared/lib';
import { DataTable, ErrorState, type ColumnDef, type DataTableProps } from '@shared/ui';
import type { Client } from '../types';
import { ClientStatusChip } from './ClientStatusChip';

const columns: ColumnDef<Client>[] = [
  { id: 'name', accessorKey: 'name', header: 'Nombre' },
  { id: 'email', accessorKey: 'email', header: 'Correo', hideBelow: 'sm' },
  { id: 'phone', header: 'Teléfono', hideBelow: 'md', accessorFn: (client) => client.phone || '—' },
  { id: 'status', header: 'Estatus', renderCell: ({ row }) => <ClientStatusChip status={row.status} /> },
  { id: 'createdAt', header: 'Alta', hideBelow: 'lg', accessorFn: (client) => formatDate(client.createdAt) },
];

/** El backend pagina y busca; la tabla solo muestra la página recibida. */
type ServerPagination = Required<
  Pick<DataTableProps<Client>, 'page' | 'pageSize' | 'onPageChange' | 'onPageSizeChange'>
>;

interface ClientsTableProps extends ServerPagination {
  clients?: Client[];
  total?: number;
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  onRetry: () => void;
  /** Sin callback, la acción no se ofrece (p. ej. por falta de permiso). */
  onEdit?: (client: Client) => void;
  onDelete?: (client: Client) => void;
}

/** Componente "de presentación": recibe datos y callbacks, no sabe de la API. */
export function ClientsTable({ clients, total, onEdit, onDelete, ...table }: ClientsTableProps) {
  const hasActions = Boolean(onEdit || onDelete);

  return (
    <DataTable<Client>
      {...table}
      ariaLabel="Clientes"
      columns={columns}
      data={clients}
      totalRows={total}
      getRowId={(client) => client.id}
      getRowLabel={(client) => client.name}
      paginationMode="server"
      rowsPerPageOptions={[5, 10, 25, 50]}
      emptyMessage="No se encontraron clientes"
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActions={
        hasActions
          ? ({ row }) => (
              <>
                {onEdit && (
                  <Tooltip title="Editar">
                    <IconButton size="small" onClick={() => onEdit(row)}>
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {onDelete && (
                  <Tooltip title="Eliminar">
                    <IconButton size="small" color="error" onClick={() => onDelete(row)}>
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </>
            )
          : undefined
      }
    />
  );
}
