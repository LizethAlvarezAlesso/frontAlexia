import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { formatDate } from '@shared/lib';
import { DataTable, type DataTableColumn, type DataTableProps } from '@shared/ui';
import type { Cliente } from '../types';
import { ClienteEstatusChip } from './ClienteEstatusChip';

const columns: DataTableColumn<Cliente>[] = [
  { id: 'nombre', header: 'Nombre' },
  { id: 'email', header: 'Correo' },
  { id: 'telefono', header: 'Teléfono', render: (c) => c.telefono || '—' },
  { id: 'estatus', header: 'Estatus', render: (c) => <ClienteEstatusChip estatus={c.estatus} /> },
  { id: 'creadoEn', header: 'Alta', render: (c) => formatDate(c.creadoEn) },
];

interface ClientesTableProps extends Pick<DataTableProps<Cliente>, 'rows' | 'loading' | 'pagination'> {
  onEdit: (cliente: Cliente) => void;
  onDelete: (cliente: Cliente) => void;
}

/** Componente "de presentación": recibe datos y callbacks, no sabe de la API. */
export function ClientesTable({ onEdit, onDelete, ...tableProps }: ClientesTableProps) {
  return (
    <DataTable
      {...tableProps}
      columns={columns}
      getRowId={(c) => c.id}
      emptyMessage="No se encontraron clientes"
      rowActions={(c) => (
        <>
          <Tooltip title="Editar">
            <IconButton size="small" onClick={() => onEdit(c)}>
              <EditOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton size="small" color="error" onClick={() => onDelete(c)}>
              <DeleteOutline fontSize="small" />
            </IconButton>
          </Tooltip>
        </>
      )}
    />
  );
}
