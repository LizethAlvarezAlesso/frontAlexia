import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useDebounce, useDisclosure } from '@shared/hooks';
import { ConfirmDialog, PageHeader, SearchField, useNotify } from '@shared/ui';
import { useClientes, useCreateCliente, useDeleteCliente, useUpdateCliente } from '../api/clientes.queries';
import { ClienteFormDialog } from '../components/ClienteFormDialog';
import { ClientesTable } from '../components/ClientesTable';
import type { ClienteFormValues } from '../schemas/cliente.schema';
import type { Cliente } from '../types';

/**
 * Página = composición. Conecta hooks de datos con componentes;
 * no tiene estilos ni lógica de negocio propia.
 */
export default function ClientesListPage() {
  const notify = useNotify();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data, isFetching } = useClientes({ page, pageSize, search: debouncedSearch });
  const createMutation = useCreateCliente();
  const updateMutation = useUpdateCliente();
  const deleteMutation = useDeleteCliente();

  const formDialog = useDisclosure<Cliente>();
  const deleteDialog = useDisclosure<Cliente>();

  const handleSubmit = (values: ClienteFormValues) => {
    const editing = formDialog.data;
    const options = {
      onSuccess: () => {
        notify(editing ? 'Cliente actualizado' : 'Cliente creado');
        formDialog.close();
      },
      onError: (e: Error) => notify(e.message, 'error'),
    };
    if (editing) updateMutation.mutate({ id: editing.id, data: values }, options);
    else createMutation.mutate(values, options);
  };

  const handleDelete = () => {
    if (!deleteDialog.data) return;
    deleteMutation.mutate(deleteDialog.data.id, {
      onSuccess: () => {
        notify('Cliente eliminado');
        deleteDialog.close();
      },
      onError: (e) => notify(e.message, 'error'),
    });
  };

  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle="Administra tu cartera de clientes"
        actions={
          <Button startIcon={<AddIcon />} onClick={() => formDialog.open()}>
            Nuevo cliente
          </Button>
        }
      />

      <Stack sx={{ gap: 2 }}>
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(0);
          }}
          placeholder="Buscar por nombre o correo"
        />
        <ClientesTable
          rows={data?.items ?? []}
          loading={isFetching}
          pagination={{
            page,
            pageSize,
            total: data?.total ?? 0,
            onPageChange: setPage,
            onPageSizeChange: (size) => {
              setPageSize(size);
              setPage(0);
            },
          }}
          onEdit={(c) => formDialog.open(c)}
          onDelete={(c) => deleteDialog.open(c)}
        />
      </Stack>

      <ClienteFormDialog
        open={formDialog.isOpen}
        cliente={formDialog.data}
        saving={createMutation.isPending || updateMutation.isPending}
        onClose={formDialog.close}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        title="Eliminar cliente"
        message={`¿Seguro que quieres eliminar a ${deleteDialog.data?.nombre ?? ''}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onClose={deleteDialog.close}
      />
    </>
  );
}
