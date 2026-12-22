import type { HTMLInputTypeAttribute, InputHTMLAttributes } from 'react';
import ClearIcon from '@mui/icons-material/Clear';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';

/** Compacta los campos para integrarlos al encabezado sin tocar el tema global. */
export const FILTER_FIELD_SX = {
  minWidth: 96,
  '& .MuiInputBase-root': { typography: 'body2', fontWeight: 400, pr: 0.5 },
  '& .MuiInputBase-input': { py: 0.5, px: 1 },
} as const;

interface FilterClearButtonProps {
  label: string;
  onClear: () => void;
}

export function FilterClearButton({ label, onClear }: FilterClearButtonProps) {
  return (
    <InputAdornment position="end" sx={{ ml: 0 }}>
      <IconButton size="small" aria-label={`Limpiar filtro ${label}`} onClick={onClear} sx={{ p: 0.25 }}>
        <ClearIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </InputAdornment>
  );
}

interface FilterTextFieldProps {
  /** Nombre accesible; no se muestra porque el título de la columna está justo encima. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  /** Enter: aplica sin esperar el debounce. */
  onSubmit: () => void;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
}

export function FilterTextField({
  label,
  value,
  onChange,
  onClear,
  onSubmit,
  type = 'text',
  placeholder,
  inputProps,
}: FilterTextFieldProps) {
  return (
    <TextField
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onSubmit();
      }}
      sx={FILTER_FIELD_SX}
      slotProps={{
        htmlInput: { ...inputProps, 'aria-label': `Filtrar ${label}` },
        input: { endAdornment: value !== '' && <FilterClearButton label={label} onClear={onClear} /> },
      }}
    />
  );
}
