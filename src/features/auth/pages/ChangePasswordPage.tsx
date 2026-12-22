import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { ApiError } from '@shared/api';
import { useNotify } from '@shared/ui';
import { AuthFormHeader } from '../components/AuthFormHeader';
import { ChangePasswordForm } from '../components/ChangePasswordForm';
import { AUTH_SEARCH_PARAMS } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { useChangePassword } from '../hooks/useChangePassword';
import type { ChangePasswordValues } from '../schemas/password.schema';
import { buildLoginUrl, getSafeRedirect } from '../utils/redirect.utils';

/** Texto para la persona según el código del backend. Nunca se muestra `error.message`. */
function changePasswordErrorMessage(error: unknown): string {
  const code = error instanceof ApiError ? error.code : undefined;
  switch (code) {
    case 'CURRENT_PASSWORD_INVALID':
      return 'La contraseña actual no es correcta. Revísala e inténtalo de nuevo.';
    case 'PASSWORD_POLICY_VIOLATION':
      return 'La nueva contraseña no cumple las reglas: usa al menos 12 caracteres y que sea distinta de la actual.';
    case 'RATE_LIMITED':
      return 'Hiciste demasiados intentos. Espera unos minutos y vuelve a intentarlo.';
    default:
      return 'No pudimos cambiar tu contraseña. Inténtalo de nuevo en unos minutos.';
  }
}

/**
 * Cambio de la propia contraseña. Es obligatorio cuando un administrador asignó una temporal:
 * mientras tanto el backend responde 403 a todo lo demás.
 */
export function ChangePasswordPage() {
  const { user, isLoading, logout, isLoggingOut } = useAuth();
  const changePassword = useChangePassword();
  const navigate = useNavigate();
  const notify = useNotify();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get(AUTH_SEARCH_PARAMS.redirect));

  if (isLoading) {
    return <LinearProgress aria-label="Comprobando tu sesión" />;
  }
  if (!user) return <Navigate to={buildLoginUrl()} replace />;

  const required = user.mustChangePassword === true;

  const handleSubmit = (values: ChangePasswordValues) => {
    if (changePassword.isPending) return;
    changePassword.mutate(values, {
      onSuccess: () => {
        notify('Contraseña actualizada');
        void navigate(redirectTo, { replace: true });
      },
    });
  };

  return (
    <>
      <title>{`${required ? 'Crea tu contraseña' : 'Cambiar contraseña'} | Alexia`}</title>
      <AuthFormHeader
        title={required ? 'Crea tu contraseña' : 'Cambiar contraseña'}
        subtitle={
          required
            ? 'Tu contraseña es temporal. Cámbiala por una que solo tú conozcas para continuar.'
            : 'Al guardar, se cerrarán tus sesiones en otros dispositivos.'
        }
      />
      {changePassword.isError && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          {changePasswordErrorMessage(changePassword.error)}
        </Alert>
      )}
      <ChangePasswordForm
        onSubmit={handleSubmit}
        isSubmitting={changePassword.isPending}
        currentLabel={required ? 'Contraseña temporal' : 'Contraseña actual'}
      />
      <Stack sx={{ mt: 2 }}>
        {required ? (
          <Button variant="text" onClick={logout} disabled={isLoggingOut}>
            {isLoggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </Button>
        ) : (
          <Button variant="text" onClick={() => void navigate(redirectTo)}>
            Cancelar
          </Button>
        )}
      </Stack>
    </>
  );
}
