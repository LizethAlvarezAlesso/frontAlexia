import { Fragment, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { formatDate } from '@shared/lib';
import { StatusChip } from '@shared/ui';
import { ACCESS_SOURCES } from '../constants';
import type { AccessPermission, ExceptionEffect, UserAccess } from '../types';
import { accessSource, groupByModule } from '../utils/permission.utils';

interface UserAccessPanelProps {
  access: UserAccess;
  canAssignRoles: boolean;
  canAssignExceptions: boolean;
  savingRoles: boolean;
  /** Permiso cuya excepción se está quitando. */
  removingId?: number;
  onSaveRoles: (roleIds: number[]) => void;
  onEditException: (permission: AccessPermission, effect: ExceptionEffect) => void;
  onRemoveException: (permission: AccessPermission) => void;
}

const sameSet = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((id) => b.includes(id));

function exceptionText(permission: AccessPermission) {
  const exception = permission.exception;
  if (!exception) return null;
  const until = exception.validUntil ? ` · vence ${formatDate(exception.validUntil)}` : '';
  return `${exception.reason}${until}`;
}

/** Acceso de una persona: roles (con su efecto) y cada permiso con su origen y excepción. */
export function UserAccessPanel({
  access,
  canAssignRoles,
  canAssignExceptions,
  savingRoles,
  removingId,
  onSaveRoles,
  onEditException,
  onRemoveException,
}: UserAccessPanelProps) {
  const assigned = access.roles.filter((role) => role.assigned).map((role) => role.id);
  // El borrador se descarta solo cuando cambian los roles guardados (p. ej. al cambiar de persona).
  const assignedKey = `${access.user.id}:${assigned.join()}`;
  const [draft, setDraft] = useState({ base: assignedKey, ids: assigned });
  const roleIds = draft.base === assignedKey ? draft.ids : assigned;
  const setRoleIds = (next: (current: number[]) => number[]) => setDraft({ base: assignedKey, ids: next(roleIds) });

  const editRoles = access.editable && canAssignRoles;
  const editExceptions = access.editable && canAssignExceptions;

  return (
    <Stack sx={{ gap: 3 }}>
      {!access.editable && (
        <Alert severity="info">Es tu propio acceso: otra persona administradora debe cambiarlo.</Alert>
      )}

      <Box component="section" aria-labelledby="user-roles-title">
        <Typography id="user-roles-title" variant="subtitle1" component="h2" sx={{ fontWeight: 600, mb: 1 }}>
          Roles
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' } }}>
          {access.roles.map((role) => {
            const checked = roleIds.includes(role.id);
            const disabled = !editRoles || (!checked && (!role.isActive || !role.grantable));
            const hint = !role.isActive
              ? 'Rol inactivo'
              : !role.grantable
                ? 'No tienes todos los permisos de este rol'
                : undefined;
            const control = (
              <FormControlLabel
                key={role.id}
                disabled={disabled}
                label={
                  <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                    <span>{role.name}</span>
                    {role.isSystem && <Chip size="small" variant="outlined" label="Plataforma" />}
                  </Stack>
                }
                control={
                  <Checkbox
                    checked={checked}
                    onChange={(event) =>
                      setRoleIds((current) =>
                        event.target.checked ? [...current, role.id] : current.filter((id) => id !== role.id),
                      )
                    }
                  />
                }
              />
            );
            return hint && editRoles ? (
              <Tooltip key={role.id} title={hint} placement="top-start">
                <span>{control}</span>
              </Tooltip>
            ) : (
              control
            );
          })}
        </Box>
        {editRoles && (
          <Stack direction="row" sx={{ gap: 1, mt: 1 }}>
            <Button onClick={() => onSaveRoles(roleIds)} loading={savingRoles} disabled={sameSet(roleIds, assigned)}>
              Guardar roles
            </Button>
            <Button variant="text" onClick={() => setRoleIds(() => assigned)} disabled={savingRoles || sameSet(roleIds, assigned)}>
              Deshacer
            </Button>
          </Stack>
        )}
      </Box>

      <Box component="section" aria-labelledby="user-permissions-title">
        <Typography id="user-permissions-title" variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
          Permisos
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
          Lo que la persona puede hacer hoy. Una excepción cambia un permiso solo para ella.
        </Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small" aria-label={`Permisos de ${access.user.displayName}`}>
            <TableHead>
              <TableRow>
                <TableCell>Permiso</TableCell>
                <TableCell>Acceso</TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Detalle</TableCell>
                {editExceptions && <TableCell align="right">Acciones</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {groupByModule(access.permissions).map((group) => (
                <Fragment key={group.moduleId}>
                  <TableRow>
                    <TableCell
                      colSpan={editExceptions ? 4 : 3}
                      component="th"
                      scope="rowgroup"
                      sx={{ bgcolor: 'action.hover', fontWeight: 600 }}
                    >
                      {group.moduleName}
                    </TableCell>
                  </TableRow>
                  {group.items.map((permission) => {
                    const source = ACCESS_SOURCES[accessSource(permission)];
                    const detail =
                      exceptionText(permission) ??
                      (permission.grantedByRoles.length > 0 ? permission.grantedByRoles.join(', ') : '—');
                    const label = `${permission.moduleName} › ${permission.name}`;
                    const blocked = !permission.grantable;
                    return (
                      <TableRow key={permission.id} hover>
                        <TableCell component="th" scope="row">
                          <Typography variant="body2">{permission.name}</Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                            {permission.code}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <StatusChip label={source.label} tone={source.tone} />
                        </TableCell>
                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, color: 'text.secondary' }}>
                          {detail}
                        </TableCell>
                        {editExceptions && (
                          <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                            <Tooltip title={blocked ? 'Solo puedes cambiar permisos que tú tienes' : ''}>
                              <span>
                                {permission.exception ? (
                                  <>
                                    <Button
                                      size="small"
                                      variant="text"
                                      disabled={blocked}
                                      onClick={() => onEditException(permission, permission.exception?.effect ?? 'ALLOW')}
                                      aria-label={`Cambiar la excepción de ${label}`}
                                    >
                                      Cambiar
                                    </Button>
                                    <Button
                                      size="small"
                                      variant="text"
                                      color="error"
                                      disabled={blocked}
                                      loading={removingId === permission.id}
                                      onClick={() => onRemoveException(permission)}
                                      aria-label={`Quitar la excepción de ${label}`}
                                    >
                                      Quitar excepción
                                    </Button>
                                  </>
                                ) : permission.effective ? (
                                  <Button
                                    size="small"
                                    variant="text"
                                    color="error"
                                    disabled={blocked}
                                    onClick={() => onEditException(permission, 'DENY')}
                                    aria-label={`Denegar ${label}`}
                                  >
                                    Denegar
                                  </Button>
                                ) : (
                                  <Button
                                    size="small"
                                    variant="text"
                                    disabled={blocked}
                                    onClick={() => onEditException(permission, 'ALLOW')}
                                    aria-label={`Permitir ${label}`}
                                  >
                                    Permitir
                                  </Button>
                                )}
                              </span>
                            </Tooltip>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Stack>
  );
}
