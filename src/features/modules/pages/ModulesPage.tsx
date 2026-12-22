import { useState } from 'react';
import { usePermissions } from '@features/auth';
import { useDisclosure } from '@shared/hooks';
import {
  ConfirmDialog,
  DemoDataChip,
  extractSearchFilter,
  ModulePageLayout,
  useNotify,
  type TableFilter,
} from '@shared/ui';
import type { ModuleChanges, ModuleInput } from '../api/modules.repository';
import { ModuleFormDialog } from '../components/ModuleFormDialog';
import { ModulesTable } from '../components/ModulesTable';
import { MODULE_PERMISSIONS } from '../constants';
import { isModuleIcon } from '../icons';
import { useCreateModule, useDeleteModule, useUpdateModule } from '../hooks/useModuleMutations';
import { useModuleParents, useModules } from '../hooks/useModules';
import type { ModuleFormValues } from '../schemas/module.schema';
import type { AppModule } from '../types';
import { moduleErrorMessage } from '../utils/moduleError.utils';

const emptyToNull = (value: string) => (value.trim() === '' ? null : value.trim());

function toInput(values: ModuleFormValues): ModuleInput {
  return {
    name: values.name,
    slug: values.slug,
    type: values.type,
    parentId: values.parentId === '' ? null : Number(values.parentId),
    icon: isModuleIcon(values.icon) ? values.icon : null,
    description: emptyToNull(values.description),
    sortOrder: values.sortOrder === '' ? null : Number(values.sortOrder),
    isVisible: values.isVisible,
    isActive: values.isActive,
  };
}

/** Los módulos de la plataforma solo aceptan estos campos; el resto los protege el backend. */
function toChanges(values: ModuleFormValues, module: AppModule): ModuleChanges {
  const input = toInput(values);
  const common = { name: input.name, icon: input.icon, description: input.description };
  const order = input.sortOrder === null ? {} : { sortOrder: input.sortOrder };
  if (module.isSystem) return { ...common, ...order };
  // El tipo no se envía: no cambia después de crear el módulo.
  return {
    ...common,
    ...order,
    slug: input.slug,
    parentId: input.parentId,
    isVisible: input.isVisible,
    isActive: input.isActive,
  };
}

/** Catálogo de módulos: lo que aparece en el menú y la ruta de cada pantalla. */
export default function ModulesPage() {
  const notify = useNotify();
  const { can } = usePermissions();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [filters, setFilters] = useState<TableFilter[]>([]);
  // El filtro de la columna Módulo busca por nombre o ruta (`search` del API).
  const { search, filters: apiFilters } = extractSearchFilter(filters, 'name');

  const { data, isLoading, isFetching, error, refetch } = useModules({
    page,
    pageSize,
    filters: apiFilters,
    sorting: [],
    search,
  });
  const formDialog = useDisclosure<AppModule>();
  const deleteDialog = useDisclosure<AppModule>();
  const parents = useModuleParents(formDialog.isOpen);
  const createModule = useCreateModule();
  const updateModule = useUpdateModule();
  const deleteModule = useDeleteModule();
  const canManage = can(MODULE_PERMISSIONS.manage);

  const handleSubmit = (values: ModuleFormValues) => {
    const editing = formDialog.data;
    const options = {
      onSuccess: () => {
        notify(editing ? 'Módulo actualizado' : 'Módulo creado');
        formDialog.close();
      },
      onError: (cause: unknown) => notify(moduleErrorMessage(cause, 'save'), 'error'),
    };
    if (editing) updateModule.mutate({ id: editing.id, changes: toChanges(values, editing) }, options);
    else createModule.mutate(toInput(values), options);
  };

  const handleDelete = () => {
    if (!deleteDialog.data) return;
    deleteModule.mutate(deleteDialog.data.id, {
      onSuccess: () => {
        notify('Módulo eliminado');
        deleteDialog.close();
      },
      onError: (cause) => notify(moduleErrorMessage(cause, 'delete'), 'error'),
    });
  };

  return (
    <>
      <ModulePageLayout
        title="Módulos"
        description="Define el menú del sistema: módulos padre, pantallas únicas y pantallas hijas, con su ruta e icono."
        actions={<DemoDataChip />}
      >
        <ModulesTable
          modules={data?.items}
          total={data?.total}
          page={page}
          pageSize={pageSize}
          filters={filters}
          loading={isLoading}
          refreshing={isFetching}
          error={error}
          isSearching={search.trim() !== ''}
          onRetry={() => void refetch()}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onFiltersChange={(next) => {
            setFilters(next);
            setPage(0);
          }}
          onEdit={canManage ? formDialog.open : undefined}
          onDelete={canManage ? deleteDialog.open : undefined}
          // Ocultar el botón no es seguridad: el backend vuelve a autorizar el alta.
          onAdd={canManage ? () => formDialog.open() : undefined}
        />
      </ModulePageLayout>

      <ModuleFormDialog
        open={formDialog.isOpen}
        module={formDialog.data}
        parents={parents.data ?? []}
        parentsLoading={parents.isLoading}
        saving={createModule.isPending || updateModule.isPending}
        onClose={formDialog.close}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        title="Eliminar módulo"
        message={`¿Seguro que quieres eliminar «${deleteDialog.data?.name ?? ''}»? Desaparecerá del menú junto con sus permisos. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        loading={deleteModule.isPending}
        onConfirm={handleDelete}
        onClose={deleteDialog.close}
      />
    </>
  );
}
