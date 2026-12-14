import { useId, type ReactNode } from 'react';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import type { SxProps, Theme } from '@mui/material/styles';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';

export interface FormCheckboxProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label: ReactNode;
  disabled?: boolean;
  sx?: SxProps<Theme>;
}

/** Checkbox conectado a React Hook Form, con error asociado al control. */
export function FormCheckbox<T extends FieldValues>({ name, control, label, disabled, sx }: FormCheckboxProps<T>) {
  const errorId = `${useId()}-error`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { ref, value, onChange, onBlur }, fieldState }) => (
        <FormControl error={!!fieldState.error} disabled={disabled} sx={sx}>
          <FormControlLabel
            label={label}
            sx={{ ml: -1.25, mr: 0, alignItems: 'center' }}
            control={
              <Checkbox
                name={name}
                checked={!!value}
                onChange={(event) => onChange(event.target.checked)}
                onBlur={onBlur}
                slotProps={{
                  input: {
                    ref,
                    'aria-invalid': !!fieldState.error,
                    'aria-describedby': fieldState.error ? errorId : undefined,
                  },
                }}
              />
            }
          />
          {fieldState.error && (
            <FormHelperText id={errorId} sx={{ mt: 0 }}>
              {fieldState.error.message}
            </FormHelperText>
          )}
        </FormControl>
      )}
    />
  );
}
