import Checkbox from '@mui/material/Checkbox';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { useDebouncedDraft } from '../hooks/useDebouncedDraft';
import type { MultiSelectFilterConfig } from '../types/dataTable.types';
import type { FilterControlProps } from './filterControl.types';
import { FilterClearButton } from './FilterTextField';

const isSameSelection = (a: string[], b: string[]) => a.length === b.length && a.every((item) => b.includes(item));

/** Con debounce: marcar varias opciones seguidas produce un solo cambio de filtro. */
export function MultiSelectFilter<T>({
  config,
  label,
  value,
  onChange,
  placeholder: displayPlaceholder,
}: FilterControlProps<MultiSelectFilterConfig<T>>) {
  const { options } = config;
  const placeholder = displayPlaceholder ?? config.placeholder ?? 'Todos';
  const { draft, setDraft, commit } = useDebouncedDraft<string[]>({
    value: Array.isArray(value) ? value.map(String) : [],
    onCommit: (keys) =>
      onChange(options.filter((option) => keys.includes(String(option.value))).map((option) => option.value)),
    delayMs: config.debounceMs,
    isEqual: isSameSelection,
  });

  return (
    <Select
      multiple
      displayEmpty
      fullWidth
      size="small"
      value={draft}
      onChange={({ target }) => setDraft(typeof target.value === 'string' ? target.value.split(',') : target.value)}
      renderValue={(keys) =>
        options
          .filter((option) => keys.includes(String(option.value)))
          .map((option) => option.label)
          .join(', ') || placeholder
      }
      inputProps={{ 'aria-label': `Filtrar ${label}` }}
      endAdornment={draft.length > 0 && <FilterClearButton label={label} onClear={() => commit([])} />}
      sx={{
        minWidth: 96,
        maxWidth: 240,
        typography: 'body2',
        fontWeight: 400,
        '& .MuiSelect-select': { py: 0.5, px: 1 },
      }}
    >
      {options.map((option) => (
        <MenuItem dense key={String(option.value)} value={String(option.value)}>
          <Checkbox size="small" checked={draft.includes(String(option.value))} sx={{ p: 0.5, mr: 1 }} />
          <ListItemText primary={option.label} />
        </MenuItem>
      ))}
    </Select>
  );
}
