import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import type { SelectFilterConfig } from '../types/dataTable.types';
import type { FilterControlProps } from './filterControl.types';
import { FILTER_FIELD_SX, FilterClearButton } from './FilterTextField';

type SelectConfig = Pick<SelectFilterConfig<unknown>, 'options' | 'placeholder'>;

/** Trabaja con texto en el DOM y devuelve el valor original (número o booleano) de la opción. */
export function SelectFilter({ config, label, value, onChange, placeholder }: FilterControlProps<SelectConfig>) {
  const selected = config.options.find((option) => String(option.value) === String(value));

  return (
    <TextField
      select
      value={selected ? String(selected.value) : ''}
      onChange={(event) =>
        onChange(config.options.find((option) => String(option.value) === event.target.value)?.value)
      }
      sx={FILTER_FIELD_SX}
      slotProps={{
        htmlInput: { 'aria-label': `Filtrar ${label}` },
        input: {
          endAdornment: selected && <FilterClearButton label={label} onClear={() => onChange(undefined)} />,
        },
        select: {
          displayEmpty: true,
          // Sin valor muestra el `placeholder` (p. ej. el nombre de la columna); la lista conserva «Todos».
          renderValue: (selectedKey) =>
            selectedKey === ''
              ? (placeholder ?? config.placeholder ?? 'Todos')
              : (config.options.find((option) => String(option.value) === selectedKey)?.label ?? ''),
        },
      }}
    >
      <MenuItem dense value="">
        {config.placeholder ?? 'Todos'}
      </MenuItem>
      {config.options.map((option) => (
        <MenuItem dense key={String(option.value)} value={String(option.value)}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
