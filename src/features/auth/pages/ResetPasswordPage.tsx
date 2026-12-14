import LinkOffRounded from '@mui/icons-material/LinkOffRounded';
import ScheduleRounded from '@mui/icons-material/ScheduleRounded';
import Button from '@mui/material/Button';
import { Link as RouterLink, useSearchParams } from 'react-router';
import { ResultState } from '@shared/ui';
import { isAuthMock } from '../api/auth.api';
import { AuthFeedback } from '../components/AuthFeedback';
import { AuthFooter } from '../components/AuthFooter';
import { AuthFormHeader } from '../components/AuthFormHeader';
import { DemoModeNotice } from '../components/DemoModeNotice';
import { ResetPasswordForm } from '../components/ResetPasswordForm';
import { AUTH_ROUTES, AUTH_SEARCH_PARAMS, LOGIN_REASONS } from '../constants';
import { useResetPassword } from '../hooks/useResetPassword';
import type { ResetPasswordValues } from '../schemas/password.schema';
import { getAuthErrorFeedback } from '../utils/authError.utils';
import { buildLoginUrl } from '../utils/redirect.utils';

function InvalidLinkState({ expired }: { expired: boolean }) {
  const title = expired ? 'El enlace expiró' : 'El enlace no es válido';
  return (
    <>
      <title>{`${title} | Alexia`}</title>
      <ResultState
        status={expired ? 'warning' : 'error'}
        title={title}
        icon={expired ? <ScheduleRounded /> : <LinkOffRounded />}
        description={
          expired
            ? 'Por seguridad, los enlaces para restablecer la contraseña son válidos por tiempo limitado. Solicita uno nuevo para continuar.'
            : 'Puede que ya se haya usado o que esté incompleto. Solicita uno nuevo para continuar.'
        }
        actions={
          <>
            <Button component={RouterLink} to={AUTH_ROUTES.forgotPassword} size="large" fullWidth>
              Solicitar un enlace nuevo
            </Button>
            <Button component={RouterLink} to={AUTH_ROUTES.login} variant="text" size="large" fullWidth>
              Volver a iniciar sesión
            </Button>
          </>
        }
      />
    </>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get(AUTH_SEARCH_PARAMS.token);
  const resetPassword = useResetPassword(token ?? '');

  if (!token) return <InvalidLinkState expired={false} />;

  if (resetPassword.isError) {
    const { kind } = getAuthErrorFeedback(resetPassword.error, 'reset-password');
    if (kind === 'token-expired' || kind === 'token-invalid') {
      return <InvalidLinkState expired={kind === 'token-expired'} />;
    }
  }

  if (resetPassword.isSuccess) {
    return (
      <>
        <title>Contraseña actualizada | Alexia</title>
        <ResultState
          status="success"
          title="Contraseña actualizada"
          description="Tu nueva contraseña ya está activa. Úsala la próxima vez que inicies sesión."
          actions={
            <Button
              component={RouterLink}
              to={buildLoginUrl({ reason: LOGIN_REASONS.passwordReset })}
              size="large"
              fullWidth
            >
              Iniciar sesión
            </Button>
          }
        />
      </>
    );
  }

  const handleSubmit = (values: ResetPasswordValues) => {
    if (resetPassword.isPending) return;
    resetPassword.mutate(values);
  };

  return (
    <>
      <AuthFormHeader title="Crea una nueva contraseña" subtitle="Elige una contraseña que no uses en otros sitios." />
      <AuthFeedback error={resetPassword.error} flow="reset-password" />
      <ResetPasswordForm onSubmit={handleSubmit} isSubmitting={resetPassword.isPending} />
      <AuthFooter prompt="¿La recordaste?" linkLabel="Inicia sesión" to={AUTH_ROUTES.login} />
      {isAuthMock && <DemoModeNotice flow="reset-password" />}
    </>
  );
}
