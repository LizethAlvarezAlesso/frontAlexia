import type { ReactNode } from 'react';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import InputAdornment from '@mui/material/InputAdornment';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
  type UseControllerProps,
} from 'react-hook-form';
import { popIn } from '@shared/theme';

export type FormTextFieldProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  rules?: UseControllerProps<T>['rules'];
  /** Icono decorativo al inicio del campo. */
  startIcon?: ReactNode;
  /** Contenido interactivo al final del campo (p. ej. un botón). */
  endAdornment?: ReactNode;
  /** Marca el campo como válido cuando el usuario ya interactuó y no hay error. */
  showValidState?: boolean;
} & Omit<TextFieldProps, 'name' | 'value' | 'onChange' | 'onBlur' | 'error' | 'defaultValue' | 'inputRef'>;

const hasValue = (value: unknown) => value !== undefined && value !== null && String(value).length > 0;

/**
 * TextField de MUI conectado a React Hook Form: etiqueta, iconos, error accesible
 * (aria-describedby lo asigna MUI) y estado válido. El ref apunta al <input>
 * para que RHF pueda enfocar el primer campo inválido al enviar.
 */
export function FormTextField<T extends FieldValues>({
  name,
  control,
  rules,
  helperText,
  startIcon,
  endAdornment,
  showValidState = false,
  className,
  slotProps,
  ...rest
}: FormTextFieldProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field: { ref, ...field }, fieldState }) => {
        const isValid = showValidState && fieldState.isTouched && !fieldState.invalid && hasValue(field.value);
        const baseInputSlot = typeof slotProps?.input === 'object' ? slotProps.input : undefined;
        const hasEnd = isValid || endAdornment !== undefined;

        return (
          <TextField
            {...rest}
            {...field}
            inputRef={ref}
            value={field.value ?? ''}
            error={!!fieldState.error}
            helperText={fieldState.error?.message ?? helperText}
            className={[className, isValid ? 'is-valid' : undefined].filter(Boolean).join(' ') || undefined}
            slotProps={{
              ...slotProps,
              input: {
                ...baseInputSlot,
                startAdornment: startIcon ? <InputAdornment position="start">{startIcon}</InputAdornment> : undefined,
                endAdornment: hasEnd ? (
                  <InputAdornment position="end">
                    {isValid && (
                      <CheckCircleRounded
                        aria-hidden="true"
                        fontSize="small"
                        sx={{ color: 'statusText.success', animation: `${popIn} 220ms ease-out` }}
                      />
                    )}
                    {endAdornment}
                  </InputAdornment>
                ) : undefined,
              },
            }}
          />
        );
      }}
    />
  );
}
