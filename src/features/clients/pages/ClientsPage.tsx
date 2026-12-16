import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import Button from '@mui/material/Button';
import { CanAccess, usePermissions } from '@features/auth';
import { useDebounce, useDisclosure } from '@shared/hooks';
import { ConfirmDialog, DemoDataChip, ModulePageLayout, SearchField, useNotify } from '@shared/ui';
import { ClientFormDialog } from '../components/ClientFormDialog';
import { ClientsTable } from '../components/ClientsTable';
import { useClients } from '../hooks/useClients';
import { useCreateClient } from '../hooks/useCreateClient';
import { useDeleteClient } from '../hooks/useDeleteClient';
import { useUpdateClient } from '../hooks/useUpdateClient';
import type { ClientFormValues } from '../schemas/client.schema';
import type { Client } from '../types';

/**
 * Página = composición. Conecta hooks de datos con componentes;
 * no tiene estilos ni lógica de negocio propia.
 */
export default function ClientsPage() {
  const notify = useNotify();
  const { can } = usePermissions();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isFetching, error, refetch } = useClients({ page, pageSize, search: debouncedSearch });
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();

  const formDialog = useDisclosure<Client>();
  const deleteDialog = useDisclosure<Client>();

  const handleSubmit = (values: ClientFormValues) => {
    const editing = formDialog.data;
    const options = {
      onSuccess: () => {
        notify(editing ? 'Cliente actualizado' : 'Cliente creado');
        formDialog.close();
      },
      onError: () => notify('No se pudo guardar el cliente. Inténtalo de nuevo.', 'error'),
    };
    if (editing) updateClient.mutate({ id: editing.id, data: values }, options);
    else createClient.mutate(values, options);
  };

  const handleDelete = () => {
    if (!deleteDialog.data) return;
    deleteClient.mutate(deleteDialog.data.id, {
      onSuccess: () => {
        notify('Cliente eliminado');
        deleteDialog.close();
      },
      onError: () => notify('No se pudo eliminar el cliente. Inténtalo de nuevo.', 'error'),
    });
  };

  return (
    <>
      <ModulePageLayout
        title="Clientes"
        description="Administra tu cartera de clientes"
        actions={
          <>
            <DemoDataChip />
            <CanAccess permission="clients:create">
              <Button startIcon={<AddIcon />} onClick={() => formDialog.open()}>
                Nuevo cliente
              </Button>
            </CanAccess>
          </>
        }
        filters={
          <SearchField
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(0);
            }}
            placeholder="Buscar por nombre o correo"
          />
        }
      >
        <ClientsTable
          clients={data?.items}
          total={data?.total}
          page={page}
          pageSize={pageSize}
          loading={isLoading}
          refreshing={isFetching}
          error={error}
          onRetry={() => void refetch()}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onEdit={can('clients:update') ? formDialog.open : undefined}
          onDelete={can('clients:delete') ? deleteDialog.open : undefined}
        />
      </ModulePageLayout>

      <ClientFormDialog
        open={formDialog.isOpen}
        client={formDialog.data}
        saving={createClient.isPending || updateClient.isPending}
        onClose={formDialog.close}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        title="Eliminar cliente"
        message={`¿Seguro que quieres eliminar a ${deleteDialog.data?.name ?? ''}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        loading={deleteClient.isPending}
        onConfirm={handleDelete}
        onClose={deleteDialog.close}
      />
    </>
  );
}
