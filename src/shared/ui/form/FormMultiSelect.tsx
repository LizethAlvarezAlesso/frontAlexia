import Autocomplete from '@mui/material/Autocomplete';
import Chip from '@mui/material/Chip';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';

export interface MultiSelectOption {
  value: string | number;
  label: string;
  /** Texto de apoyo en la lista de opciones. */
  description?: string | null;
}

type FormMultiSelectProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  options: MultiSelectOption[];
  loading?: boolean;
  noOptionsText?: string;
} & Pick<TextFieldProps, 'label' | 'helperText' | 'placeholder' | 'required' | 'disabled'>;

/** Selección múltiple con búsqueda, conectada a React Hook Form. El valor es la lista de `value`. */
export function FormMultiSelect<T extends FieldValues>({
  name,
  control,
  options,
  loading = false,
  noOptionsText = 'Sin opciones',
  label,
  helperText,
  placeholder,
  required,
  disabled,
}: FormMultiSelectProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const selected: (string | number)[] = Array.isArray(field.value) ? (field.value as (string | number)[]) : [];
        return (
          <Autocomplete
            multiple
            disableCloseOnSelect
            options={options}
            loading={loading}
            disabled={disabled}
            noOptionsText={noOptionsText}
            loadingText="Cargando…"
            value={options.filter((option) => selected.includes(option.value))}
            onChange={(_, value) => field.onChange(value.map((option) => option.value))}
            onBlur={field.onBlur}
            isOptionEqualToValue={(option, value) => option.value === value.value}
            getOptionLabel={(option) => option.label}
            renderOption={({ key, ...props }, option) => (
              <li key={key} {...props}>
                <div>
                  <Typography variant="body2">{option.label}</Typography>
                  {option.description && (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {option.description}
                    </Typography>
                  )}
                </div>
              </li>
            )}
            renderValue={(value, getItemProps) =>
              value.map((option, index) => {
                const { key, ...itemProps } = getItemProps({ index });
                return <Chip key={key} {...itemProps} size="small" label={option.label} />;
              })
            }
            renderInput={(params) => (
              <TextField
                {...params}
                inputRef={field.ref}
                label={label}
                required={required}
                placeholder={selected.length === 0 ? placeholder : undefined}
                error={!!fieldState.error}
                helperText={fieldState.error?.message ?? helperText}
              />
            )}
          />
        );
      }}
    />
  );
}
