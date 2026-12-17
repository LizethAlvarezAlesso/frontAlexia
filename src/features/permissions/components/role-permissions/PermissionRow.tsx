import LockOutlined from '@mui/icons-material/LockOutlined';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { PermissionItem } from '../../types';

interface PermissionRowProps {
  permission: PermissionItem;
  checked: boolean;
  disabled: boolean;
  /** Por qué no se puede cambiar (se muestra en texto, no solo con el candado). */
  lockReason?: string;
  onChange: (checked: boolean) => void;
}

/** Un permiso: nombre, código técnico, descripción y su casilla. Toda la fila es la etiqueta. */
export function PermissionRow({ permission, checked, disabled, lockReason, onChange }: PermissionRowProps) {
  const inputId = `role-permission-${permission.id}`;
  return (
    <Box
      component="li"
      sx={{
        listStyle: 'none',
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 0 },
      }}
    >
      <Box
        component="label"
        htmlFor={inputId}
        sx={(theme) => ({
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          py: 1,
          minHeight: 48,
          cursor: disabled ? 'default' : 'pointer',
          transition: theme.transitions.create('background-color', { duration: theme.transitions.duration.shortest }),
          '&:hover': disabled ? undefined : { bgcolor: 'action.hover' },
        })}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" sx={{ gap: 0.75, alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {permission.name}
            </Typography>
            {lockReason && (
              <Tooltip title={lockReason}>
                <LockOutlined fontSize="inherit" sx={{ color: 'text.secondary' }} aria-hidden />
              </Tooltip>
            )}
          </Stack>
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontFamily: 'monospace', display: 'block', overflowWrap: 'anywhere' }}
          >
            {permission.code}
          </Typography>
          {permission.description && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              {permission.description}
            </Typography>
          )}
          {lockReason && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontStyle: 'italic' }}>
              {lockReason}
            </Typography>
          )}
        </Box>
        <Checkbox
          id={inputId}
          edge="end"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          slotProps={{ input: { 'aria-label': `${permission.moduleName} › ${permission.name}` } }}
        />
      </Box>
    </Box>
  );
}
