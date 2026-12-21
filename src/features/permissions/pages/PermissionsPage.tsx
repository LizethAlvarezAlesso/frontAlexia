import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useSearchParams } from 'react-router';
import { CanAccess, usePermissions as useSessionPermissions } from '@features/auth';
import { useDisclosure } from '@shared/hooks';
import { ConfirmDialog, DemoDataChip, ModulePageLayout, useNotify } from '@shared/ui';
import { UserPermissionsPanel } from '../components/by-user/UserPermissionsPanel';
import { PermissionFormDialog } from '../components/PermissionFormDialog';
import { PermissionsTable } from '../components/PermissionsTable';
import { RolePermissionsManager } from '../components/role-permissions/RolePermissionsManager';
import { PERMISSION_PERMISSIONS } from '../constants';
import {
  useCreatePermission,
  useDeletePermission,
  usePermissionCatalog,
  useUpdatePermission,
} from '../hooks/usePermissions';
import type { PermissionFormValues } from '../schemas/permission.schema';
import type { PermissionItem } from '../types';
import { permissionErrorMessage } from '../utils/permissionError.utils';

const TABS = [
  { value: 'catalog', label: 'Catálogo' },
  { value: 'roles', label: 'Por rol' },
  { value: 'users', label: 'Por usuario' },
] as const;
type TabValue = (typeof TABS)[number]['value'];

const emptyToNull = (value: string) => (value.trim() === '' ? null : value.trim());

/**
 * Permisos: el catálogo de acciones por módulo (`<módulo>.<acción>`), qué roles las tienen y el
 * acceso de cada persona (sus roles y sus excepciones).
 */
export default function PermissionsPage() {
  const notify = useNotify();
  const { can } = useSessionPermissions();
  const [params, setParams] = useSearchParams();
  const tab: TabValue = TABS.some((t) => t.value === params.get('tab')) ? (params.get('tab') as TabValue) : 'catalog';

  const catalog = usePermissionCatalog();

  const formDialog = useDisclosure<PermissionItem>();
  const deleteDialog = useDisclosure<PermissionItem>();
  const createPermission = useCreatePermission();
  const updatePermission = useUpdatePermission();
  const deletePermission = useDeletePermission();

  const canManage = can(PERMISSION_PERMISSIONS.manage);
  const fail = (cause: unknown) => notify(permissionErrorMessage(cause), 'error');

  const handleSubmit = (values: PermissionFormValues) => {
    const editing = formDialog.data;
    const description = emptyToNull(values.description);
    const done = {
      onSuccess: () => {
        notify(editing ? 'Permiso actualizado' : 'Permiso creado; el rol Administrador ya lo tiene');
        formDialog.close();
      },
      onError: fail,
    };
    if (editing) {
      updatePermission.mutate(
        {
          id: editing.id,
          changes: editing.isSystem
            ? { name: values.name, description }
            : { name: values.name, description, isActive: values.isActive },
        },
        done,
      );
    } else {
      createPermission.mutate({ moduleId: Number(values.moduleId), action: values.action, name: values.name, description }, done);
    }
  };

  return (
    <>
      <ModulePageLayout
        title="Permisos"
        description="Acciones por módulo, qué roles las tienen y excepciones por persona."
        actions={
          <>
            <DemoDataChip />
            {tab === 'catalog' && (
              <CanAccess permission={PERMISSION_PERMISSIONS.manage}>
                <Button startIcon={<AddIcon />} onClick={() => formDialog.open()}>
                  Nuevo permiso
                </Button>
              </CanAccess>
            )}
          </>
        }
      >
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs
            value={tab}
            onChange={(_, value: TabValue) => setParams({ tab: value }, { replace: true })}
            aria-label="Vistas de permisos"
          >
            {TABS.map((t) => (
              <Tab key={t.value} value={t.value} label={t.label} id={`tab-${t.value}`} aria-controls={`panel-${t.value}`} />
            ))}
          </Tabs>
        </Box>

        <Box role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'catalog' && (
            <PermissionsTable
              permissions={catalog.data}
              loading={catalog.isLoading}
              refreshing={catalog.isFetching}
              error={catalog.error}
              onRetry={() => void catalog.refetch()}
              onEdit={canManage ? formDialog.open : undefined}
              onDelete={canManage ? deleteDialog.open : undefined}
            />
          )}

          {tab === 'roles' && <RolePermissionsManager />}

          {tab === 'users' && <UserPermissionsPanel />}
        </Box>
      </ModulePageLayout>

      <PermissionFormDialog
        open={formDialog.isOpen}
        permission={formDialog.data}
        catalog={catalog.data ?? []}
        saving={createPermission.isPending || updatePermission.isPending}
        onClose={formDialog.close}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        title="Eliminar permiso"
        message={`¿Seguro que quieres eliminar «${deleteDialog.data?.code ?? ''}»? Se quitará de todos los roles y excepciones. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        loading={deletePermission.isPending}
        onConfirm={() => {
          if (!deleteDialog.data) return;
          deletePermission.mutate(deleteDialog.data.id, {
            onSuccess: () => {
              notify('Permiso eliminado');
              deleteDialog.close();
            },
            onError: fail,
          });
        }}
        onClose={deleteDialog.close}
      />
    </>
  );
}
