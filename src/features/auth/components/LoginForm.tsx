import { zodResolver } from '@hookform/resolvers/zod';
import MailOutlineRounded from '@mui/icons-material/MailOutlineRounded';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import { useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router';
import { FormCheckbox, FormPasswordField, FormTextField, LoadingButton } from '@shared/ui';
import { AUTH_ROUTES } from '../constants';
import { loginSchema, type LoginValues } from '../schemas/login.schema';

interface LoginFormProps {
  onSubmit: (values: LoginValues) => void;
  isSubmitting: boolean;
  isSuccess: boolean;
}

const DEFAULT_VALUES: LoginValues = { email: '', password: '', rememberMe: false };

/** Campos del inicio de sesión. No hace peticiones: entrega los valores validados. */
export function LoginForm({ onSubmit, isSubmitting, isSuccess }: LoginFormProps) {
  const { control, handleSubmit } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: DEFAULT_VALUES,
  });

  return (
    <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <Stack sx={{ gap: 2.5 }}>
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
        <FormPasswordField
          control={control}
          name="password"
          label="Contraseña"
          autoComplete="current-password"
          size="medium"
          required
        />
      </Stack>

      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 2, mt: 1, mb: 3 }}
      >
        <FormCheckbox control={control} name="rememberMe" label="Recordarme" />
        <Link component={RouterLink} to={AUTH_ROUTES.forgotPassword} variant="body2" sx={{ py: 1.25 }}>
          ¿Olvidaste tu contraseña?
        </Link>
      </Stack>

      <LoadingButton
        type="submit"
        size="large"
        fullWidth
        loading={isSubmitting}
        success={isSuccess}
        successLabel="Sesión iniciada"
      >
        Iniciar sesión
      </LoadingButton>
    </Box>
  );
}
