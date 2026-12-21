import LockOutlined from '@mui/icons-material/LockOutlined';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { SelectableItem } from './types';

interface SelectableItemRowProps {
  item: SelectableItem;
  /** Prefijo del nombre accesible: «Usuarios › Crear». */
  context: string;
  checked: boolean;
  disabled: boolean;
  lockReason?: string;
  onChange: (checked: boolean) => void;
}

/** Un elemento: nombre, código técnico, descripción y su casilla. Toda la fila es la etiqueta. */
export function SelectableItemRow({ item, context, checked, disabled, lockReason, onChange }: SelectableItemRowProps) {
  const inputId = `selectable-item-${item.id}`;
  return (
    <Box component="li" sx={{ listStyle: 'none', borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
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
        {item.icon && (
          <Box aria-hidden sx={{ display: 'flex', color: 'text.secondary', flexShrink: 0 }}>
            {item.icon}
          </Box>
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" sx={{ gap: 0.75, alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {item.name}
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
            {item.code}
          </Typography>
          {item.description && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              {item.description}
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
          slotProps={{ input: { 'aria-label': `${context} › ${item.name}` } }}
        />
      </Box>
    </Box>
  );
}
