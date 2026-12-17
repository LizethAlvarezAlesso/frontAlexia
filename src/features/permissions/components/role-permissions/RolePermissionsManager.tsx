import { useMemo, useState } from 'react';
import LockOutlined from '@mui/icons-material/LockOutlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { usePermissions as useSessionPermissions } from '@features/auth';
import { useNavigation } from '@features/modules';
import { ConfirmDialog, EmptyState, ErrorState, SearchField, useNotify } from '@shared/ui';
import { PERMISSION_PERMISSIONS } from '../../constants';
import { useGrantablePermissions, usePermissionCatalog, useRoleMatrix, useSetRolePermissions } from '../../hooks/usePermissions';
import { useRolePermissionDraft } from '../../hooks/useRolePermissionDraft';
import { useUnsavedChangesGuard } from '../../hooks/useUnsavedChangesGuard';
import type { MatrixRole } from '../../types';
import { groupByModule } from '../../utils/permission.utils';
import { permissionErrorMessage } from '../../utils/permissionError.utils';
import { PermissionChangesDialog } from './PermissionChangesDialog';
import { PermissionDetailPanel } from './PermissionDetailPanel';
import { PermissionModuleAccordion } from './PermissionModuleAccordion';
import { moduleMatches, PermissionModuleList } from './PermissionModuleList';
import { PermissionSaveBar } from './PermissionSaveBar';
import { PermissionSummary } from './PermissionSummary';
import { RoleSelector } from './RoleSelector';

/** Sin rol pendiente de confirmar: `undefined`; `null` = quitar la selección. */
type PendingRole = MatrixRole | null | undefined;

/**
 * Permisos de un rol a la vez: selector de rol, módulos a la izquierda y sus permisos a la derecha
 * (acordeones en pantallas pequeñas). Los cambios se acumulan en un borrador y se guardan juntos,
 * con el conjunto completo, en una sola operación del backend (`PATCH /roles/{id}`).
 */
export function RolePermissionsManager() {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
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
  const [moduleId, setModuleId] = useState<number>();
  const [moduleSearch, setModuleSearch] = useState('');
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
  const draft = useRolePermissionDraft(role ? roleId : null, role ? server : undefined);
  const guard = useUnsavedChangesGuard(draft.dirty);

  const active = useMemo(() => (catalog.data ?? []).filter((permission) => permission.isActive), [catalog.data]);
  const modules = useMemo(() => groupByModule(active), [active]);
  const byId = new Map(active.map((permission) => [permission.id, permission]));
  const grantable = useMemo(() => new Set(grantableQuery.data ?? []), [grantableQuery.data]);

  const currentModule = modules.find((module) => module.moduleId === moduleId) ?? modules[0];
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

  const selection = {
    selected: draft.selected,
    original: draft.original,
    grantable,
    readOnly,
    onToggle: draft.toggle,
    onSetMany: draft.setMany,
  };

  return (
    <Box>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
          {matrix.isLoading ? (
            <Skeleton variant="rounded" height={56} sx={{ flex: '0 1 380px' }} />
          ) : (
            <RoleSelector roles={matrix.data?.roles ?? []} value={role} onChange={chooseRole} />
          )}
          {role && server && catalog.data && <PermissionSummary total={active.length} assigned={assigned} />}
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
          ) : compact ? (
            <Stack sx={{ gap: 1 }}>
              <SearchField value={moduleSearch} onChange={setModuleSearch} placeholder="Buscar módulo" />
              {modules
                .filter((module) => moduleMatches(module, moduleSearch))
                .map((module) => (
                  <PermissionModuleAccordion
                    key={module.moduleId}
                    module={module}
                    icon={icons.get(module.moduleCode) ?? null}
                    expanded={module.moduleId === moduleId}
                    onExpand={(expanded) => setModuleId(expanded ? module.moduleId : undefined)}
                    {...selection}
                  />
                ))}
            </Stack>
          ) : (
            <Paper
              variant="outlined"
              sx={{
                display: 'grid',
                gridTemplateColumns: 'minmax(240px, 300px) minmax(0, 1fr)',
                height: 'min(68vh, 720px)',
                minHeight: 420,
                overflow: 'hidden',
              }}
            >
              <Box sx={{ borderRight: 1, borderColor: 'divider', minHeight: 0 }}>
                <PermissionModuleList
                  modules={modules}
                  selectedId={currentModule?.moduleId}
                  selected={draft.selected}
                  icons={icons}
                  onSelect={setModuleId}
                />
              </Box>
              <Box sx={{ overflowY: 'auto', p: 2, minHeight: 0 }}>
                {currentModule && <PermissionDetailPanel key={currentModule.moduleId} module={currentModule} {...selection} />}
              </Box>
            </Paper>
          )}

          {!readOnly && (
            <PermissionSaveBar
              changes={draft.diff.total}
              saving={save.isPending}
              onDiscard={draft.discard}
              onSave={() => setConfirming(true)}
            />
          )}
        </>
      )}

      <PermissionChangesDialog
        open={confirming}
        roleName={role?.name ?? ''}
        added={draft.diff.added.flatMap((id) => byId.get(id) ?? [])}
        removed={draft.diff.removed.flatMap((id) => byId.get(id) ?? [])}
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
