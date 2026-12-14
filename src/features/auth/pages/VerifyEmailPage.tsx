import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, useSearchParams } from 'react-router';
import { ResultState } from '@shared/ui';
import { isAuthMock } from '../api/auth.api';
import { DemoModeNotice } from '../components/DemoModeNotice';
import { EmailVerificationPending } from '../components/EmailVerificationPending';
import { AUTH_SEARCH_PARAMS, LOGIN_REASONS } from '../constants';
import { useEmailVerification } from '../hooks/useVerifyEmail';
import { getAuthErrorFeedback } from '../utils/authError.utils';
import { buildLoginUrl } from '../utils/redirect.utils';

/**
 * /auth/verify-email
 * - Sin token: verificación pendiente (instrucciones y reenvío).
 * - Con token: verifica y muestra éxito, enlace expirado, enlace no válido o error de conexión.
 */
export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get(AUTH_SEARCH_PARAMS.token);
  const email = searchParams.get(AUTH_SEARCH_PARAMS.email) ?? undefined;
  const verification = useEmailVerification(token);

  if (!token) {
    return (
      <>
        <EmailVerificationPending email={email} />
        {isAuthMock && <DemoModeNotice flow="verify-email" />}
      </>
    );
  }

  if (verification.isPending) {
    return (
      <Box role="status" sx={{ display: 'flex', alignItems: 'center', gap: 2, minHeight: 200 }}>
        <title>Verificando tu correo | Alexia</title>
        <CircularProgress size={28} aria-hidden="true" />
        <Typography>Verificando tu correo…</Typography>
      </Box>
    );
  }

  if (verification.isError) {
    const feedback = getAuthErrorFeedback(verification.error, 'verify-email');
    const { kind } = feedback;
    if (kind === 'token-expired' || kind === 'token-invalid') {
      return (
        <>
          <EmailVerificationPending
            email={email}
            status={kind === 'token-expired' ? 'warning' : 'error'}
            title={kind === 'token-expired' ? 'El enlace expiró' : 'El enlace no es válido'}
          />
          {isAuthMock && <DemoModeNotice flow="verify-email" />}
        </>
      );
    }
    return (
      <>
        <title>{`${feedback.title} | Alexia`}</title>
        <ResultState
          status="error"
          title={feedback.title}
          description={`No pudimos verificar tu correo. ${feedback.message}`}
          icon={<ErrorOutlineRounded />}
          actions={
            <Button size="large" fullWidth onClick={() => void verification.refetch()}>
              Intentar de nuevo
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <title>Correo verificado | Alexia</title>
      <ResultState
        status="success"
        title="Correo verificado"
        description="Tu cuenta está activa. Ya puedes iniciar sesión."
        actions={
          <Button
            component={RouterLink}
            to={buildLoginUrl({ reason: LOGIN_REASONS.emailVerified })}
            size="large"
            fullWidth
          >
            Continuar
          </Button>
        }
      />
    </>
  );
}
