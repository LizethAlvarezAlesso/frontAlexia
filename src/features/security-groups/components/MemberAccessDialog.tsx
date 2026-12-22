import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CheckboxTree, ErrorState, LoadingState, StatusChip, useNotify } from '@shared/ui';
import { useRemoveMemberException, useSetMemberException, useSetMemberRoles } from '../hooks/useSecurityGroupMutations';
import { useGroupCatalog, useMemberAccess, useMemberPermissions } from '../hooks/useSecurityGroups';
import { toValidUntil, type ExceptionFormValues } from '../schemas/securityGroup.schema';
import type { CatalogPermission, GroupMember, MemberPermissionState, SecurityGroup } from '../types';
import { buildPermissionTree } from '../utils/permissionTree.utils';
import { securityGroupErrorMessage } from '../utils/securityGroupError.utils';
import { ExceptionDialog } from './ExceptionDialog';

interface MemberAccessDialogProps {
  group: SecurityGroup;
  member?: GroupMember;
  /** Es la persona con sesión: nadie cambia su propio acceso. */
  isSelf: boolean;
  onClose: () => void;
}

/** Explica, sin depender solo del color, cómo queda un permiso para el integrante. */
function PermissionState({ state, roleNames }: { state?: MemberPermissionState; roleNames: Map<number, string> }) {
  if (!state) return null;
  const source =
    state.exception === 'DENY'
      ? 'Negado por excepción'
      : state.exception === 'ALLOW'
        ? 'Concedido por excepción'
        : state.roleIds.length > 0
          ? `Por ${state.roleIds.map((id) => roleNames.get(id) ?? 'rol').join(', ')}`
          : state.grantedOutsideGroup
            ? 'Lo tiene fuera del grupo'
            : undefined;
  return (
    <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
      <StatusChip label={state.effective ? 'Lo tiene' : 'No lo tiene'} tone={state.effective ? 'success' : 'neutral'} />
      {source && (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {source}
        </Typography>
      )}
      {state.blockedOutsideGroup && (
        <Typography variant="caption" sx={{ color: 'warning.main' }}>
          Bloqueado fuera del grupo
        </Typography>
      )}
    </Stack>
  );
}

/**
 * Acceso de un integrante dentro del grupo: sus roles (del catálogo) y excepciones por permiso. El
 * resultado («Lo tiene») lo calcula PostgreSQL; aquí solo se muestra.
 */
export function MemberAccessDialog({ group, member, isSelf, onClose }: MemberAccessDialogProps) {
  const notify = useNotify();
  const userId = member?.userId;
  const catalog = useGroupCatalog(group.id, member !== undefined);
  const access = useMemberAccess(group.id, userId);
  const states = useMemberPermissions(group.id, userId);
  const setRoles = useSetMemberRoles(group.id);
  const setException = useSetMemberException(group.id);
  const removeException = useRemoveMemberException(group.id);
  const [roleDraft, setRoleDraft] = useState<{ userId: number; ids: number[] }>();
  const [editingPermission, setEditingPermission] = useState<CatalogPermission>();

  const readOnly = isSelf || !group.capabilities.canAdminister;
  const assignedIds = access.data?.roles.map((role) => role.roleId) ?? [];
  // Borrador derivado: se reinicia solo al cambiar de integrante.
  const selectedIds = roleDraft && roleDraft.userId === userId ? roleDraft.ids : assignedIds;
  const rolesChanged =
    selectedIds.length !== assignedIds.length || selectedIds.some((id) => !assignedIds.includes(id));

  const loading = catalog.isLoading || access.isLoading || states.isLoading;
  const error = catalog.error ?? access.error ?? states.error;
  const roleNames = new Map((catalog.data?.roles ?? []).map((role) => [role.id, role.name]));
  const stateById = new Map((states.data ?? []).map((state) => [state.permissionId, state]));
  const exceptionFor = (permissionId: number) =>
    access.data?.exceptions.find((exception) => exception.permissionId === permissionId);

  const close = () => {
    setRoleDraft(undefined);
    setRoles.reset();
    onClose();
  };

  const saveRoles = () => {
    if (userId === undefined) return;
    setRoles.mutate(
      { userId, roleIds: selectedIds },
      {
        onSuccess: () => {
          notify('Roles actualizados');
          setRoleDraft(undefined);
        },
      },
    );
  };

  const closeException = () => {
    setException.reset();
    removeException.reset();
    setEditingPermission(undefined);
  };

  const saveException = (values: ExceptionFormValues) => {
    if (userId === undefined || !editingPermission) return;
    setException.mutate(
      {
        userId,
        permissionId: editingPermission.id,
        input: { effect: values.effect, reason: values.reason.trim(), validUntil: toValidUntil(values.validUntil) },
      },
      {
        onSuccess: () => {
          notify('Excepción guardada');
          closeException();
        },
      },
    );
  };

  const deleteException = () => {
    if (userId === undefined || !editingPermission) return;
    removeException.mutate(
      { userId, permissionId: editingPermission.id },
      {
        onSuccess: () => {
          notify('Excepción quitada');
          closeException();
        },
      },
    );
  };

  return (
    <>
      <Dialog open={member !== undefined} onClose={setRoles.isPending ? undefined : close} fullWidth maxWidth="md" aria-labelledby="member-access-title">
        <DialogTitle id="member-access-title">
          Acceso de {member?.displayName} en {group.name}
        </DialogTitle>
        <DialogContent>
          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState
              error={error}
              onRetry={() => void Promise.all([catalog.refetch(), access.refetch(), states.refetch()])}
            />
          ) : (
            <Stack sx={{ gap: 3, pt: 1 }}>
              {isSelf && <Alert severity="info">No puedes cambiar tu propio acceso: lo debe hacer otra persona administradora.</Alert>}
              {setRoles.error && <Alert severity="error">{securityGroupErrorMessage(setRoles.error)}</Alert>}

              <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
                <Typography component="legend" variant="subtitle2" sx={{ mb: 1 }}>
                  Roles en el grupo
                </Typography>
                {(catalog.data?.roles ?? []).length === 0 ? (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    El catálogo del grupo no tiene roles. Pide a TI que los autorice en la pestaña «Catálogo autorizado».
                  </Typography>
                ) : (
                  <FormGroup>
                    {(catalog.data?.roles ?? []).map((role) => (
                      <FormControlLabel
                        key={role.id}
                        control={
                          <Checkbox
                            checked={selectedIds.includes(role.id)}
                            disabled={readOnly || (!role.isActive && !selectedIds.includes(role.id))}
                            onChange={() =>
                              userId !== undefined &&
                              setRoleDraft({
                                userId,
                                ids: selectedIds.includes(role.id)
                                  ? selectedIds.filter((id) => id !== role.id)
                                  : [...selectedIds, role.id],
                              })
                            }
                          />
                        }
                        label={
                          <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                            <span>{role.name}</span>
                            {role.isCustom && <Chip size="small" variant="outlined" label="Personalizado" />}
                            {!role.isActive && <Chip size="small" variant="outlined" label="Inactivo" />}
                          </Stack>
                        }
                      />
                    ))}
                  </FormGroup>
                )}
                {!readOnly && (
                  <Stack direction="row" sx={{ justifyContent: 'flex-end', mt: 1 }}>
                    <Button onClick={saveRoles} loading={setRoles.isPending} disabled={!rolesChanged}>
                      Guardar roles
                    </Button>
                  </Stack>
                )}
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle2" component="h3" sx={{ mb: 0.5 }}>
                  Permisos del catálogo
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
                  Resultado calculado por el sistema. Una excepción concede o niega un permiso solo a esta persona.
                </Typography>
                <CheckboxTree
                  nodes={buildPermissionTree(catalog.data?.permissions ?? [], {
                    adornment: (permission) => (
                      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                        <PermissionState state={stateById.get(permission.id)} roleNames={roleNames} />
                        {!readOnly && (
                          <Button size="small" variant="text" onClick={() => setEditingPermission(permission)}>
                            {exceptionFor(permission.id) ? 'Editar excepción' : 'Agregar excepción'}
                          </Button>
                        )}
                      </Stack>
                    ),
                  })}
                  selectable={false}
                  ariaLabel={`Permisos de ${member?.displayName ?? ''} en ${group.name}`}
                  emptyMessage="El catálogo del grupo no tiene permisos."
                  defaultExpanded="all"
                />
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={close} disabled={setRoles.isPending}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      <ExceptionDialog
        permission={editingPermission}
        current={editingPermission ? exceptionFor(editingPermission.id) : undefined}
        memberName={member?.displayName ?? ''}
        canSetDeny={group.capabilities.canSetDeny}
        saving={setException.isPending}
        removing={removeException.isPending}
        error={setException.error ?? removeException.error}
        onClose={closeException}
        onSubmit={saveException}
        onRemove={deleteException}
      />
    </>
  );
}
