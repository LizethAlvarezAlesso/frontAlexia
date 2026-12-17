import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useSearchParams } from 'react-router';
import { CanAccess, usePermissions as useSessionPermissions } from '@features/auth';
import { useDisclosure } from '@shared/hooks';
import { ConfirmDialog, DemoDataChip, ErrorState, LoadingState, ModulePageLayout, useNotify } from '@shared/ui';
import { ExceptionDialog } from '../components/ExceptionDialog';
import { PermissionFormDialog } from '../components/PermissionFormDialog';
import { PermissionsTable } from '../components/PermissionsTable';
import { RolePermissionsManager } from '../components/role-permissions/RolePermissionsManager';
import { UserAccessPanel } from '../components/UserAccessPanel';
import { UserPicker } from '../components/UserPicker';
import { PERMISSION_PERMISSIONS } from '../constants';
import {
  useCreatePermission,
  useDeletePermission,
  usePermissionCatalog,
  useUpdatePermission,
  useUserAccess,
  useUserAccessMutations,
} from '../hooks/usePermissions';
import { endOfDayIso, type ExceptionFormValues, type PermissionFormValues } from '../schemas/permission.schema';
import type { AccessPermission, ExceptionEffect, PermissionItem, UserOption } from '../types';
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
  const [person, setPerson] = useState<UserOption | null>(null);

  const catalog = usePermissionCatalog();
  const access = useUserAccess(tab === 'users' ? (person?.id ?? null) : null);

  const formDialog = useDisclosure<PermissionItem>();
  const deleteDialog = useDisclosure<PermissionItem>();
  const exceptionDialog = useDisclosure<{ permission: AccessPermission; effect: ExceptionEffect }>();
  const createPermission = useCreatePermission();
  const updatePermission = useUpdatePermission();
  const deletePermission = useDeletePermission();
  const userMutations = useUserAccessMutations(person?.id ?? null);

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

  const handleException = (values: ExceptionFormValues) => {
    const target = exceptionDialog.data;
    if (!target) return;
    userMutations.setException.mutate(
      {
        permissionId: target.permission.id,
        input: { effect: values.effect, reason: values.reason.trim(), validUntil: endOfDayIso(values.validUntil) },
      },
      {
        onSuccess: () => {
          notify('Excepción guardada');
          exceptionDialog.close();
        },
        onError: fail,
      },
    );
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

          {tab === 'users' && (
            <>
              <UserPicker value={person} onChange={setPerson} />
              <Box sx={{ mt: 3 }}>
                {!person ? (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Elige a una persona para ver y cambiar su acceso.
                  </Typography>
                ) : access.error ? (
                  <ErrorState error={access.error} onRetry={() => void access.refetch()} />
                ) : !access.data ? (
                  <LoadingState />
                ) : (
                  <UserAccessPanel
                    access={access.data}
                    canAssignRoles={can(PERMISSION_PERMISSIONS.assignRoles)}
                    canAssignExceptions={can(PERMISSION_PERMISSIONS.assign)}
                    savingRoles={userMutations.setRoles.isPending}
                    removingId={userMutations.removeException.isPending ? userMutations.removeException.variables : undefined}
                    onSaveRoles={(roleIds) =>
                      userMutations.setRoles.mutate(roleIds, { onSuccess: () => notify('Roles actualizados'), onError: fail })
                    }
                    onEditException={(permission, effect) => exceptionDialog.open({ permission, effect })}
                    onRemoveException={(permission) =>
                      userMutations.removeException.mutate(permission.id, {
                        onSuccess: () => notify('Excepción quitada'),
                        onError: fail,
                      })
                    }
                  />
                )}
              </Box>
            </>
          )}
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

      <ExceptionDialog
        open={exceptionDialog.isOpen}
        permission={exceptionDialog.data?.permission}
        effect={exceptionDialog.data?.effect ?? 'ALLOW'}
        personName={access.data?.user.displayName ?? ''}
        saving={userMutations.setException.isPending}
        onClose={exceptionDialog.close}
        onSubmit={handleException}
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
