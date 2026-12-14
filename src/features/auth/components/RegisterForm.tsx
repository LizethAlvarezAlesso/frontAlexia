import { useEffect, useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import MailOutlineRounded from '@mui/icons-material/MailOutlineRounded';
import PersonOutlineRounded from '@mui/icons-material/PersonOutlineRounded';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import { useForm, useWatch } from 'react-hook-form';
import { env } from '@shared/config';
import { visuallyHidden } from '@shared/theme';
import { FormCheckbox, FormPasswordField, FormTextField, LoadingButton } from '@shared/ui';
import { registerSchema, type RegisterValues } from '../schemas/register.schema';
import { PasswordStrength } from './PasswordStrength';

interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => void;
  isSubmitting: boolean;
}

const DEFAULT_VALUES: RegisterValues = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
};

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <Box component="span" sx={visuallyHidden}>
        {' '}
        (se abre en una pestaña nueva)
      </Box>
    </Link>
  );
}

/** Campos del registro con medidor de fortaleza. No hace peticiones: entrega los valores validados. */
export function RegisterForm({ onSubmit, isSubmitting }: RegisterFormProps) {
  const strengthId = useId();
  const {
    control,
    handleSubmit,
    trigger,
    formState: { touchedFields },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: DEFAULT_VALUES,
  });

  const password = useWatch({ control, name: 'password' });
  const confirmTouched = !!touchedFields.confirmPassword;

  // Si la confirmación ya se tocó, revalidarla cuando cambia la contraseña (sin errores prematuros).
  useEffect(() => {
    if (confirmTouched) void trigger('confirmPassword');
  }, [password, confirmTouched, trigger]);

  return (
    <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <Stack sx={{ gap: 2.5 }}>
        <FormTextField
          control={control}
          name="fullName"
          label="Nombre completo"
          autoComplete="name"
          size="medium"
          required
          showValidState
          startIcon={<PersonOutlineRounded fontSize="small" />}
        />
        <FormTextField
          control={control}
          name="email"
          type="email"
          label="Correo electrónico"
          autoComplete="email"
          size="medium"
          required
          showValidState
          startIcon={<MailOutlineRounded fontSize="small" />}
        />
        <Box>
          <FormPasswordField
            control={control}
            name="password"
            label="Contraseña"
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
          label="Confirmar contraseña"
          autoComplete="new-password"
          size="medium"
          required
          showValidState
        />
      </Stack>

      <FormCheckbox
        control={control}
        name="acceptTerms"
        sx={{ mt: 1.5, mb: 3 }}
        label={
          <>
            Acepto los <ExternalLink href={env.legal.termsUrl}>términos y condiciones</ExternalLink> y el{' '}
            <ExternalLink href={env.legal.privacyUrl}>aviso de privacidad</ExternalLink>.
          </>
        }
      />

      <LoadingButton type="submit" size="large" fullWidth loading={isSubmitting}>
        Crear cuenta
      </LoadingButton>
    </Box>
  );
}
