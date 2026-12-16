import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { Controller, type Control } from 'react-hook-form';
import { MODULE_ICONS, ModuleIconGlyph, isModuleIcon, type ModuleIcon } from '../icons';
import type { ModuleFormValues } from '../schemas/module.schema';

const ICONS = (Object.keys(MODULE_ICONS) as ModuleIcon[]).sort((a, b) =>
  MODULE_ICONS[a].label.localeCompare(MODULE_ICONS[b].label, 'es'),
);

interface ModuleIconFieldProps {
  control: Control<ModuleFormValues>;
}

/** Selector de icono con vista previa: el nombre siempre acompaña al dibujo. */
export function ModuleIconField({ control }: ModuleIconFieldProps) {
  return (
    <Controller
      name="icon"
      control={control}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          select
          label="Icono"
          error={!!fieldState.error}
          helperText={fieldState.error?.message ?? 'Se muestra junto al nombre en el menú.'}
          slotProps={{
            select: {
              displayEmpty: true,
              renderValue: (value) => {
                const icon = typeof value === 'string' && isModuleIcon(value) ? value : null;
                return (
                  <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
                    <ModuleIconGlyph icon={icon} fontSize="small" sx={{ color: 'text.secondary' }} />
                    {icon ? MODULE_ICONS[icon].label : 'Sin icono (genérico)'}
                  </Stack>
                );
              },
              MenuProps: { slotProps: { paper: { sx: { maxHeight: 360 } } } },
            },
            inputLabel: { shrink: true },
          }}
        >
          <MenuItem value="">
            <ListItemIcon>
              <ModuleIconGlyph icon={null} fontSize="small" />
            </ListItemIcon>
            <ListItemText>Sin icono (genérico)</ListItemText>
          </MenuItem>
          {ICONS.map((icon) => (
            <MenuItem key={icon} value={icon}>
              <ListItemIcon>
                <ModuleIconGlyph icon={icon} fontSize="small" />
              </ListItemIcon>
              <ListItemText>{MODULE_ICONS[icon].label}</ListItemText>
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );
}
