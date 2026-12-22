import { useMemo, useState } from 'react';
import LockOutlined from '@mui/icons-material/LockOutlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { usePermissions as useSessionPermissions } from '@features/auth';
import { ModuleIconGlyph, useNavigation } from '@features/modules';
import { useIdSetDraft, useUnsavedChangesGuard } from '@shared/hooks';
import {
  ChangeReviewDialog,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  ModuleSelectionWorkspace,
  PendingChangesBar,
  SelectionSummary,
  useNotify,
  type SelectionController,
  type SelectionModule,
  type SelectionTerminology,
} from '@shared/ui';
import { PERMISSION_PERMISSIONS } from '../../constants';
import { useGrantablePermissions, usePermissionCatalog, useRoleMatrix, useSetRolePermissions } from '../../hooks/usePermissions';
import type { MatrixRole, PermissionItem } from '../../types';
import { isEditablePermission } from '../../utils/permission-diff';
import { groupByModule } from '../../utils/permission.utils';
import { permissionErrorMessage } from '../../utils/permissionError.utils';
import { RoleSelector } from './RoleSelector';

/** Sin rol pendiente de confirmar: `undefined`; `null` = quitar la selección. */
type PendingRole = MatrixRole | null | undefined;

const TERMINOLOGY: SelectionTerminology = {
  selected: 'Asignados',
  unselected: 'Sin asignar',
  selectedAdjective: 'asignados',
  itemPlural: 'permisos',
  searchPlaceholder: 'Buscar permiso',
};

const count = (n: number, verb: string) => `Se ${n === 1 ? verb : `${verb}n`} ${n} ${n === 1 ? 'permiso' : 'permisos'}.`;
const toEntry = (permission: PermissionItem) => ({
  id: permission.id,
  label: `${permission.moduleName} › ${permission.name}`,
  code: permission.code,
});

/**
 * Permisos de un rol a la vez: selector de rol, módulos a la izquierda y sus permisos a la derecha
 * (acordeones en pantallas pequeñas). Los cambios se acumulan en un borrador y se guardan juntos,
 * con el conjunto completo, en una sola operación del backend (`PATCH /roles/{id}`).
 */
export function RolePermissionsManager() {
  const notify = useNotify();
  const { can } = useSessionPermissions();
  const canEdit = can(PERMISSION_PERMISSIONS.manageRoles) && can(PERMISSION_PERMISSIONS.readRoles);

  const catalog = usePermissionCatalog();
  const matrix = useRoleMatrix(true);
  const grantableQuery = useGrantablePermissions(canEdit);
  const save = useSetRolePermissions();
  // El menú ya está en caché (lo usa la barra lateral): de ahí sale el ícono de cada módulo.
  const navigation = useNavigation();
  const icons = useMemo(
    () => new Map((navigation.data ?? []).map((entry) => [entry.code, entry.icon])),
    [navigation.data],
  );

  const [roleId, setRoleId] = useState<number | null>(null);
  const [pendingRole, setPendingRole] = useState<PendingRole>();
  const [confirming, setConfirming] = useState(false);

  const role = matrix.data?.roles.find((candidate) => candidate.id === roleId) ?? null;
  const server = useMemo(
    () =>
      matrix.data && roleId !== null
        ? new Set(matrix.data.grants.filter((grant) => grant.roleId === roleId).map((grant) => grant.permissionId))
        : undefined,
    [matrix.data, roleId],
  );
  const draft = useIdSetDraft(role ? roleId : null, role ? server : undefined);
  const guard = useUnsavedChangesGuard(draft.dirty);

  const active = useMemo(() => (catalog.data ?? []).filter((permission) => permission.isActive), [catalog.data]);
  const modules = useMemo(
    (): SelectionModule[] =>
      groupByModule(active).map((group) => ({
        key: group.moduleCode,
        name: group.moduleName,
        code: group.moduleCode,
        icon: <ModuleIconGlyph icon={icons.get(group.moduleCode) ?? null} fontSize="small" />,
        items: group.items,
      })),
    [active, icons],
  );
  const byId = new Map(active.map((permission) => [permission.id, permission]));
  const grantable = useMemo(() => new Set(grantableQuery.data ?? []), [grantableQuery.data]);

  const assigned = active.filter((permission) => draft.selected.has(permission.id)).length;
  const readOnly = !role || role.isSystem || !canEdit || !grantableQuery.data;

  const chooseRole = (next: MatrixRole | null) => {
    if (next?.id === roleId) return;
    if (draft.dirty) {
      setPendingRole(next);
      return;
    }
    setRoleId(next?.id ?? null);
  };

  const confirmSave = () => {
    if (roleId === null) return;
    save.mutate(
      { roleId, permissionIds: [...draft.selected] },
      {
        onSuccess: () => {
          // La matriz ya se volvió a pedir: el borrador cede su lugar a lo confirmado por el servidor.
          draft.discard();
          setConfirming(false);
          save.reset();
          notify('Permisos del rol actualizados');
        },
      },
    );
  };

  if (matrix.error || catalog.error) {
    return (
      <ErrorState
        error={matrix.error ?? catalog.error}
        onRetry={() => {
          void matrix.refetch();
          void catalog.refetch();
        }}
      />
    );
  }

  const selection: SelectionController = {
    selected: draft.selected,
    readOnly,
    canChange: (id) => isEditablePermission(id, grantable, draft.original, draft.selected),
    canAdd: (id) => grantable.has(id) || draft.original.has(id),
    lockReason: () => 'No puedes concederlo: tú no tienes este permiso.',
    onToggle: draft.toggle,
    onSetMany: draft.setMany,
  };
  const added = draft.diff.added.flatMap((id) => {
    const permission = byId.get(id);
    return permission ? [toEntry(permission)] : [];
  });
  const removed = draft.diff.removed.flatMap((id) => {
    const permission = byId.get(id);
    return permission ? [toEntry(permission)] : [];
  });

  return (
    <Box>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
          {matrix.isLoading ? (
            <Skeleton variant="rounded" height={56} sx={{ flex: '0 1 380px' }} />
          ) : (
            <RoleSelector roles={matrix.data?.roles ?? []} value={role} onChange={chooseRole} />
          )}
          {role && server && catalog.data && (
            <SelectionSummary total={active.length} selected={assigned} terminology={TERMINOLOGY} />
          )}
        </Stack>
      </Paper>

      {matrix.isLoading || catalog.isLoading ? (
        <Skeleton variant="rounded" height={360} />
      ) : (matrix.data?.roles.length ?? 0) === 0 ? (
        <EmptyState title="No hay roles" description="Crea un rol en la pantalla Roles para asignarle permisos." />
      ) : !role ? (
        <EmptyState
          icon={<ManageAccountsOutlined />}
          title="Elige un rol"
          description="Selecciona un rol para ver y cambiar sus permisos, módulo por módulo."
        />
      ) : (
        <>
          <Stack sx={{ gap: 1.5, mb: 2 }}>
            {role.isSystem && (
              <Alert severity="info" icon={<LockOutlined />}>
                Es un rol de la plataforma: sus permisos no se cambian desde aquí. Solo puedes consultarlos.
              </Alert>
            )}
            {!role.isSystem && !canEdit && (
              <Alert severity="info" icon={<LockOutlined />}>
                Solo consulta: para cambiar los permisos de un rol necesitas el permiso de administrar roles.
              </Alert>
            )}
            {!role.isSystem && canEdit && grantableQuery.error && (
              <Alert
                severity="warning"
                action={
                  <Button color="inherit" size="small" onClick={() => void grantableQuery.refetch()}>
                    Reintentar
                  </Button>
                }
              >
                No se pudo saber qué permisos puedes conceder; por ahora el rol es de solo consulta.
              </Alert>
            )}
            {draft.conflict && (
              <Alert
                severity="warning"
                action={
                  <Stack direction="row" sx={{ gap: 1 }}>
                    <Button color="inherit" size="small" onClick={draft.rebase}>
                      Conservar mis cambios
                    </Button>
                    <Button color="inherit" size="small" onClick={draft.discard}>
                      Ver lo actual
                    </Button>
                  </Stack>
                }
              >
                Alguien más cambió los permisos de este rol mientras lo editabas. Elige si aplicas tus cambios sobre la
                versión actual o los descartas.
              </Alert>
            )}
          </Stack>

          {modules.length === 0 ? (
            <EmptyState title="No hay permisos activos" description="El catálogo no tiene permisos activos que asignar." />
          ) : (
            <ModuleSelectionWorkspace modules={modules} selection={selection} terminology={TERMINOLOGY} />
          )}

          {!readOnly && (
            <PendingChangesBar
              changes={draft.diff.total}
              saving={save.isPending}
              onDiscard={draft.discard}
              onSave={() => setConfirming(true)}
            />
          )}
        </>
      )}

      <ChangeReviewDialog
        open={confirming}
        title="Confirmar cambios de permisos"
        summary={
          <>
            <Typography variant="body2">
              Rol: <strong>{role?.name ?? ''}</strong>
            </Typography>
            {added.length > 0 && <Typography variant="body2">{count(added.length, 'agregará')}</Typography>}
            {removed.length > 0 && <Typography variant="body2">{count(removed.length, 'retirará')}</Typography>}
          </>
        }
        added={added}
        removed={removed}
        notice="Estos cambios afectan el acceso de todas las personas que tienen este rol."
        confirmLabel="Confirmar cambios"
        saving={save.isPending}
        error={save.error ? permissionErrorMessage(save.error) : undefined}
        onClose={() => {
          save.reset();
          setConfirming(false);
        }}
        onConfirm={confirmSave}
      />

      <ConfirmDialog
        open={pendingRole !== undefined}
        title="Cambios sin guardar"
        message={`Tienes ${draft.diff.total} cambios sin guardar en «${role?.name ?? ''}». Si cambias de rol se descartan.`}
        confirmLabel="Descartar y cambiar"
        destructive
        onConfirm={() => {
          draft.discard();
          setRoleId(pendingRole?.id ?? null);
          setPendingRole(undefined);
        }}
        onClose={() => setPendingRole(undefined)}
      />

      <ConfirmDialog
        open={guard.blocked}
        title="Cambios sin guardar"
        message={`Tienes ${draft.diff.total} cambios sin guardar en los permisos de «${role?.name ?? ''}». Si sales, se descartan.`}
        confirmLabel="Salir sin guardar"
        destructive
        onConfirm={guard.proceed}
        onClose={guard.stay}
      />
    </Box>
  );
}
