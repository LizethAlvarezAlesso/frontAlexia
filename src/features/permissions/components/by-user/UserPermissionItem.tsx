import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { formatDate } from '@shared/lib';
import { StatusChip } from '@shared/ui';
import { ACCESS_SOURCES } from '../../constants';
import type { AccessPermission, ExceptionEffect } from '../../types';
import { accessSource } from '../../utils/permission.utils';

interface UserPermissionItemProps {
  permission: AccessPermission;
  /** Quien edita puede administrar excepciones de esta persona. */
  canEdit: boolean;
  removing: boolean;
  onEditException: (permission: AccessPermission, effect: ExceptionEffect) => void;
  onRemoveException: (permission: AccessPermission) => void;
}

/** De dónde sale el acceso: la excepción (motivo y vigencia) o los roles que lo dan. */
function origin(permission: AccessPermission): string {
  const exception = permission.exception;
  if (exception) {
    const until = exception.validUntil ? ` · vence ${formatDate(exception.validUntil)}` : '';
    return `Excepción: ${exception.reason}${until}`;
  }
  if (permission.grantedByRoles.length > 0) return `Por ${permission.grantedByRoles.join(', ')}`;
  return 'Ningún rol ni excepción lo da';
}

/**
 * Un permiso de la persona: estado efectivo (lo decide el backend), su origen y las acciones de
 * excepción. Las acciones guardan al momento, como antes; solo esta fila muestra la carga.
 */
export function UserPermissionItem({ permission, canEdit, removing, onEditException, onRemoveException }: UserPermissionItemProps) {
  const source = ACCESS_SOURCES[accessSource(permission)];
  const label = `${permission.moduleName} › ${permission.name}`;
  const blocked = !permission.grantable;

  return (
    <Box component="li" sx={{ listStyle: 'none', borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ gap: { xs: 1, sm: 2 }, px: 2, py: 1.25, alignItems: { sm: 'center' } }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {permission.name}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace', display: 'block', overflowWrap: 'anywhere' }}>
            {permission.code}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            {origin(permission)}
          </Typography>
        </Box>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap', justifyContent: { sm: 'flex-end' } }}>
          <StatusChip label={source.label} tone={source.tone} />
          {canEdit && (
            <Tooltip title={blocked ? 'Solo puedes cambiar permisos que tú tienes' : ''}>
              <Box component="span" sx={{ display: 'inline-flex', gap: 0.5 }}>
                {permission.exception ? (
                  <>
                    <Button
                      size="small"
                      variant="text"
                      disabled={blocked || removing}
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
                      loading={removing}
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
              </Box>
            </Tooltip>
          )}
        </Stack>
      </Stack>
    </Box>
  );
}
