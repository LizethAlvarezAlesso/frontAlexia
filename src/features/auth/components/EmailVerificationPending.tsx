import MarkEmailReadOutlined from '@mui/icons-material/MarkEmailReadOutlined';
import Button from '@mui/material/Button';
import { Link as RouterLink } from 'react-router';
import { LoadingButton, ResultState, type ResultStatus } from '@shared/ui';
import { AUTH_ROUTES } from '../constants';
import { useResendVerification } from '../hooks/useVerifyEmail';
import { AuthFeedback } from './AuthFeedback';

interface EmailVerificationPendingProps {
  email?: string;
  title?: string;
  status?: ResultStatus;
}

/** Instrucciones de verificación de correo, con opción de reenviar el enlace. */
export function EmailVerificationPending({
  email,
  title = 'Revisa tu correo',
  status = 'info',
}: EmailVerificationPendingProps) {
  const resend = useResendVerification();

  return (
    <>
      <title>{`${title} | Alexia`}</title>
      <AuthFeedback error={resend.error} flow="verify-email" />
      <ResultState
        status={status}
        title={title}
        icon={<MarkEmailReadOutlined />}
        description={
          <>
            {email ? (
              <>
                Enviamos un enlace de verificación a <strong>{email}</strong>.
              </>
            ) : (
              'Te enviamos un enlace de verificación.'
            )}{' '}
            Ábrelo para activar tu cuenta. Si no lo encuentras, revisa la carpeta de correo no deseado.
          </>
        }
        actions={
          <>
            <Button component={RouterLink} to={AUTH_ROUTES.login} size="large" fullWidth>
              Continuar a iniciar sesión
            </Button>
            {email && (
              <LoadingButton
                variant="outlined"
                color="inherit"
                size="large"
                fullWidth
                loading={resend.isPending}
                success={resend.isSuccess}
                successLabel="Enlace reenviado"
                onClick={() => resend.mutate(email)}
              >
                Reenviar enlace
              </LoadingButton>
            )}
          </>
        }
      />
    </>
  );
}
