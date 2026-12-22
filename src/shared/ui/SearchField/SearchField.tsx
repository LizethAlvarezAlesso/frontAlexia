import type { KeyboardEvent } from 'react';
import ClearIcon from '@mui/icons-material/Clear';
import SearchIcon from '@mui/icons-material/Search';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Nombre accesible. Por defecto, el `placeholder`. */
  ariaLabel?: string;
  /** Botón para borrar y tecla Escape. */
  clearable?: boolean;
  /** Ocupa todo el ancho disponible (sin el tope de 360 px). */
  fullWidth?: boolean;
  /** Enter. */
  onSubmit?: () => void;
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Buscar…',
  ariaLabel,
  clearable = false,
  fullWidth = false,
  onSubmit,
}: SearchFieldProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') onSubmit?.();
    if (event.key === 'Escape' && clearable && value !== '') {
      event.stopPropagation();
      onChange('');
    }
  };

  return (
    <TextField
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      fullWidth={fullWidth}
      sx={fullWidth ? undefined : { maxWidth: 360 }}
      slotProps={{
        htmlInput: { 'aria-label': ariaLabel ?? placeholder, enterKeyHint: 'search' },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: clearable && value !== '' && (
            <InputAdornment position="end">
              <IconButton size="small" edge="end" aria-label="Borrar búsqueda" onClick={() => onChange('')}>
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
