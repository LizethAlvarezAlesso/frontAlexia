import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import Button from '@mui/material/Button';
import { CanAccess, usePermissions } from '@features/auth';
import { useDebounce, useDisclosure } from '@shared/hooks';
import { ConfirmDialog, DemoDataChip, ModulePageLayout, SearchField, useNotify, type TableFilter } from '@shared/ui';
import type { RoleChanges, RoleInput } from '../api/roles.repository';
import { RoleFormDialog } from '../components/RoleFormDialog';
import { RolesTable } from '../components/RolesTable';
import { ROLE_PERMISSIONS } from '../constants';
import { useCreateRole, useDeleteRole, useUpdateRole } from '../hooks/useRoleMutations';
import { usePermissionCatalog, useRole, useRoles } from '../hooks/useRoles';
import type { RoleFormValues } from '../schemas/role.schema';
import type { Role } from '../types';
import { roleErrorMessage } from '../utils/roleError.utils';

const emptyToNull = (value: string) => (value.trim() === '' ? null : value.trim());

const toInput = (values: RoleFormValues): RoleInput => ({
  code: values.code,
  name: values.name,
  description: emptyToNull(values.description),
  isActive: values.isActive,
  permissionIds: values.permissionIds,
});

/** Los roles de la plataforma solo aceptan nombre y descripción; el backend también lo exige. */
function toChanges(values: RoleFormValues, role: Role): RoleChanges {
  const input = toInput(values);
  const text = { name: input.name, description: input.description };
  // El código no se envía: no cambia después de crear el rol.
  return role.isSystem ? text : { ...text, isActive: input.isActive, permissionIds: input.permissionIds };
}

/** Roles: conjuntos de permisos con nombre que luego se asignan a las personas. */
export default function RolesPage() {
  const notify = useNotify();
  const { can } = usePermissions();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<TableFilter[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isFetching, error, refetch } = useRoles({
    page,
    pageSize,
    filters,
    sorting: [],
    search: debouncedSearch,
  });
  const formDialog = useDisclosure<Role>();
  const deleteDialog = useDisclosure<Role>();
  const detail = useRole(formDialog.isOpen ? formDialog.data?.id : undefined);
  const catalog = usePermissionCatalog(formDialog.isOpen);
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();
  const canManage = can(ROLE_PERMISSIONS.manage);

  const handleSubmit = (values: RoleFormValues) => {
    const editing = formDialog.data;
    const options = {
      onSuccess: () => {
        notify(editing ? 'Rol actualizado' : 'Rol creado');
        formDialog.close();
      },
      onError: (cause: unknown) => notify(roleErrorMessage(cause, 'save'), 'error'),
    };
    if (editing) updateRole.mutate({ id: editing.id, changes: toChanges(values, editing) }, options);
    else createRole.mutate(toInput(values), options);
  };

  const handleDelete = () => {
    if (!deleteDialog.data) return;
    deleteRole.mutate(deleteDialog.data.id, {
      onSuccess: () => {
        notify('Rol eliminado');
        deleteDialog.close();
      },
      onError: (cause) => notify(roleErrorMessage(cause, 'delete'), 'error'),
    });
  };

  const loadError = catalog.error ?? (formDialog.data ? detail.error : null);

  return (
    <>
      <ModulePageLayout
        title="Roles"
        description="Agrupa permisos con un nombre para asignarlos a las personas."
        actions={
          <>
            <DemoDataChip />
            <CanAccess permission={ROLE_PERMISSIONS.manage}>
              <Button startIcon={<AddIcon />} onClick={() => formDialog.open()}>
                Nuevo rol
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
            placeholder="Buscar por nombre o código"
          />
        }
      >
        <RolesTable
          roles={data?.items}
          total={data?.total}
          page={page}
          pageSize={pageSize}
          filters={filters}
          loading={isLoading}
          refreshing={isFetching}
          error={error}
          isSearching={debouncedSearch.trim() !== ''}
          onRetry={() => void refetch()}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onFiltersChange={(next) => {
            setFilters(next);
            setPage(0);
          }}
          onEdit={canManage ? formDialog.open : undefined}
          onDelete={canManage ? deleteDialog.open : undefined}
        />
      </ModulePageLayout>

      <RoleFormDialog
        open={formDialog.isOpen}
        role={formDialog.data}
        detail={formDialog.data ? detail.data : undefined}
        catalog={catalog.data ?? []}
        loading={catalog.isLoading || (formDialog.data !== undefined && detail.isLoading)}
        loadError={loadError}
        onRetry={() => {
          void catalog.refetch();
          if (formDialog.data) void detail.refetch();
        }}
        saving={createRole.isPending || updateRole.isPending}
        onClose={formDialog.close}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        title="Eliminar rol"
        message={`¿Seguro que quieres eliminar «${deleteDialog.data?.name ?? ''}»? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        loading={deleteRole.isPending}
        onConfirm={handleDelete}
        onClose={deleteDialog.close}
      />
    </>
  );
}
