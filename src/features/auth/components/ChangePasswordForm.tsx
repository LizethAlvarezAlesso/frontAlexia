import { useEffect, useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useForm, useWatch } from 'react-hook-form';
import { FormPasswordField, LoadingButton } from '@shared/ui';
import { changePasswordSchema, type ChangePasswordValues } from '../schemas/password.schema';
import { PasswordStrength } from './PasswordStrength';

interface ChangePasswordFormProps {
  onSubmit: (values: ChangePasswordValues) => void;
  isSubmitting: boolean;
  /** Etiqueta del campo actual: «Contraseña temporal» cuando la asignó un administrador. */
  currentLabel: string;
}

export function ChangePasswordForm({ onSubmit, isSubmitting, currentLabel }: ChangePasswordFormProps) {
  const strengthId = useId();
  const {
    control,
    handleSubmit,
    trigger,
    formState: { touchedFields },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
  });

  const password = useWatch({ control, name: 'password' });
  const confirmTouched = !!touchedFields.confirmPassword;

  useEffect(() => {
    if (confirmTouched) void trigger('confirmPassword');
  }, [password, confirmTouched, trigger]);

  return (
    <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <Stack sx={{ gap: 2.5, mb: 3 }}>
        <FormPasswordField
          control={control}
          name="currentPassword"
          label={currentLabel}
          autoComplete="current-password"
          size="medium"
          required
          autoFocus
        />
        <Box>
          <FormPasswordField
            control={control}
            name="password"
            label="Nueva contraseña"
            autoComplete="new-password"
            size="medium"
            required
            showValidState
          />
          <PasswordStrength id={strengthId} password={password} />
        </Box>
        <FormPasswordField
          control={control}
          name="confirmPassword"
          label="Confirmar nueva contraseña"
          autoComplete="new-password"
          size="medium"
          required
          showValidState
        />
      </Stack>
      <LoadingButton type="submit" size="large" fullWidth loading={isSubmitting}>
        Guardar contraseña
      </LoadingButton>
    </Box>
  );
}
