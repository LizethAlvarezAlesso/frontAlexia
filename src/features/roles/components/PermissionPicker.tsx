import { useId } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { PermissionOption } from '../types';
import { groupByModule } from '../utils/role.utils';

interface PermissionPickerProps {
  options: PermissionOption[];
  value: number[];
  onChange: (value: number[]) => void;
  /** Todo de solo lectura (roles de la plataforma). */
  readOnly?: boolean;
}

const NOT_GRANTABLE = 'No puedes otorgar un permiso que tú no tienes.';

/**
 * Permisos agrupados por módulo, con "todos" por módulo. Un permiso que la persona no tiene
 * no se puede marcar (el backend lo rechazaría), pero sí quitar si el rol ya lo tenía.
 */
export function PermissionPicker({ options, value, onChange, readOnly = false }: PermissionPickerProps) {
  const selected = new Set(value);
  const hintId = useId();
  const canToggle = (option: PermissionOption) => !readOnly && (option.grantable || selected.has(option.id));

  const toggle = (ids: number[], checked: boolean) => {
    const next = new Set(selected);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    onChange([...next]);
  };

  return (
    <Box role="group" aria-label="Permisos del rol" aria-describedby={hintId}>
      <FormHelperText id={hintId} sx={{ mx: 0, mb: 1 }}>
        {value.length} de {options.length} permisos seleccionados.
      </FormHelperText>
      <Stack sx={{ gap: 1.5 }}>
        {groupByModule(options).map((group) => {
          const toggleable = group.permissions.filter(canToggle);
          const checkedCount = group.permissions.filter((option) => selected.has(option.id)).length;
          const all = checkedCount === group.permissions.length;
          return (
            <Box
              key={group.moduleId}
              component="fieldset"
              sx={(theme) => ({
                m: 0,
                px: 1.5,
                pb: 1,
                border: 1,
                borderColor: 'divider',
                borderRadius: `${theme.alexia.radius.sm}px`,
              })}
            >
              <Box component="legend" sx={{ px: 0.5 }}>
                <FormControlLabel
                  label={
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {group.moduleName}
                    </Typography>
                  }
                  control={
                    <Checkbox
                      size="small"
                      checked={all}
                      indeterminate={checkedCount > 0 && !all}
                      disabled={toggleable.length === 0}
                      onChange={(event) =>
                        toggle(
                          toggleable.map((option) => option.id),
                          event.target.checked,
                        )
                      }
                      slotProps={{ input: { 'aria-label': `Todos los permisos de ${group.moduleName}` } }}
                    />
                  }
                />
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, columnGap: 2 }}>
                {group.permissions.map((option) => {
                  const control = (
                    <FormControlLabel
                      key={option.id}
                      label={<Typography variant="body2">{option.name}</Typography>}
                      disabled={!canToggle(option)}
                      control={
                        <Checkbox
                          size="small"
                          checked={selected.has(option.id)}
                          onChange={(event) => toggle([option.id], event.target.checked)}
                        />
                      }
                    />
                  );
                  return option.grantable || readOnly ? (
                    control
                  ) : (
                    <Tooltip key={option.id} title={NOT_GRANTABLE} placement="top-start">
                      <span>{control}</span>
                    </Tooltip>
                  );
                })}
              </Box>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
