import { useState } from 'react';
import LockOutlined from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import IconButton from '@mui/material/IconButton';
import type { FieldValues } from 'react-hook-form';
import { FormTextField, type FormTextFieldProps } from './FormTextField';

export type FormPasswordFieldProps<T extends FieldValues> = Omit<FormTextFieldProps<T>, 'type' | 'endAdornment'> & {
  /** "current-password" para iniciar sesión, "new-password" para crear o cambiar. */
  autoComplete: 'current-password' | 'new-password';
};

/** Campo de contraseña con botón accesible para mostrar u ocultar el texto. */
export function FormPasswordField<T extends FieldValues>({
  startIcon = <LockOutlined fontSize="small" />,
  ...props
}: FormPasswordFieldProps<T>) {
  const [visible, setVisible] = useState(false);

  return (
    <FormTextField
      {...props}
      startIcon={startIcon}
      type={visible ? 'text' : 'password'}
      endAdornment={
        <IconButton
          edge="end"
          onClick={() => setVisible((value) => !value)}
          onMouseDown={(event) => event.preventDefault()}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          sx={{ width: 44, height: 44, color: 'text.secondary' }}
        >
          {visible ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
        </IconButton>
      }
    />
  );
}
