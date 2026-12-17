import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router';
import { CanAccess } from '@features/auth';
import { useDebounce, useDisclosure } from '@shared/hooks';
import { ModulePageLayout, SearchField, useNotify, type TableFilter, type TableSort } from '@shared/ui';
import { GroupFormDialog } from '../components/GroupFormDialog';
import { GroupStatusDialog } from '../components/GroupStatusDialog';
import { SecurityGroupsTable } from '../components/SecurityGroupsTable';
import { SECURITY_GROUP_PERMISSIONS, SECURITY_GROUPS_ROUTE } from '../constants';
import { useCreateGroup, useUpdateGroup } from '../hooks/useSecurityGroupMutations';
import { useSecurityGroups } from '../hooks/useSecurityGroups';
import type { GroupFormValues } from '../schemas/securityGroup.schema';
import type { SecurityGroup } from '../types';

/**
 * Grupos de seguridad (ADR-015). TI ve y administra todos; un administrador delegado ve solo los
 * grupos que administra. El backend decide qué grupos llegan y qué acciones ofrece cada uno.
 */
export default function SecurityGroupsPage() {
  const notify = useNotify();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<TableFilter[]>([]);
  const [sorting, setSorting] = useState<TableSort[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const formDialog = useDisclosure<SecurityGroup>();
  const [statusFor, setStatusFor] = useState<SecurityGroup>();

  const groups = useSecurityGroups({ page, pageSize, filters, sorting, search: debouncedSearch });
  const createGroup = useCreateGroup();
  const updateGroup = useUpdateGroup();

  const openGroup = (group: SecurityGroup, tab?: 'members') =>
    void navigate(`${SECURITY_GROUPS_ROUTE}/${group.id}${tab ? `?tab=${tab}` : ''}`);

  const closeForm = () => {
    createGroup.reset();
    updateGroup.reset();
    formDialog.close();
  };

  const handleSave = (values: GroupFormValues) => {
    const editing = formDialog.data;
    const description = values.description.trim() === '' ? null : values.description.trim();
    if (editing) {
      updateGroup.mutate(
        { groupId: editing.id, changes: { name: values.name, description } },
        {
          onSuccess: () => {
            notify('Grupo actualizado');
            closeForm();
          },
        },
      );
      return;
    }
    createGroup.mutate(
      { code: values.code, name: values.name, description },
      {
        onSuccess: (created) => {
          notify('Grupo creado');
          closeForm();
          openGroup(created, 'members');
        },
      },
    );
  };

  const closeStatus = () => {
    updateGroup.reset();
    setStatusFor(undefined);
  };

  const confirmStatus = () => {
    if (!statusFor) return;
    const activating = !statusFor.isActive;
    updateGroup.mutate(
      { groupId: statusFor.id, changes: { isActive: activating } },
      {
        onSuccess: () => {
          notify(activating ? 'Grupo activado' : 'Grupo desactivado');
          closeStatus();
        },
      },
    );
  };

  return (
    <ModulePageLayout
      title="Grupos de seguridad"
      description="Delimitan qué roles y permisos puede asignar un administrador delegado y a quién."
      actions={
        <CanAccess permission={SECURITY_GROUP_PERMISSIONS.manage}>
          <Button startIcon={<AddIcon />} onClick={() => formDialog.open()}>
            Nuevo grupo
          </Button>
        </CanAccess>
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
      <SecurityGroupsTable
        groups={groups.data?.items}
        total={groups.data?.total}
        page={page}
        pageSize={pageSize}
        filters={filters}
        sorting={sorting}
        loading={groups.isLoading}
        refreshing={groups.isFetching}
        error={groups.error}
        isFiltered={debouncedSearch.trim() !== '' || filters.length > 0}
        onRetry={() => void groups.refetch()}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onFiltersChange={(next) => {
          setFilters(next);
          setPage(0);
        }}
        onSortingChange={setSorting}
        onOpen={openGroup}
        onEdit={formDialog.open}
        onToggleStatus={setStatusFor}
      />

      <GroupFormDialog
        open={formDialog.isOpen}
        group={formDialog.data}
        saving={createGroup.isPending || updateGroup.isPending}
        error={formDialog.data ? updateGroup.error : createGroup.error}
        onClose={closeForm}
        onSubmit={handleSave}
      />

      <GroupStatusDialog
        group={statusFor}
        saving={updateGroup.isPending}
        error={statusFor ? updateGroup.error : undefined}
        onConfirm={confirmStatus}
        onClose={closeStatus}
      />
    </ModulePageLayout>
  );
}
