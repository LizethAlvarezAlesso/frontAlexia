import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import type { SxProps, Theme } from '@mui/material/styles';
import { ErrorAlert } from '@shared/ui';
import { LOGIN_REASONS, type LoginReason } from '../constants';
import type { AuthFlow } from '../types';
import { getAuthErrorFeedback } from '../utils/authError.utils';

const DEFAULT_SX: SxProps<Theme> = { mb: 3 };

interface AuthFeedbackProps {
  error: unknown;
  flow: AuthFlow;
  sx?: SxProps<Theme>;
}

/** Error de servidor, de red o de credenciales, traducido a un mensaje claro. */
export function AuthFeedback({ error, flow, sx = DEFAULT_SX }: AuthFeedbackProps) {
  if (!error) return null;
  const feedback = getAuthErrorFeedback(error, flow);
  return (
    <ErrorAlert title={feedback.title} severity={feedback.kind === 'rate-limited' ? 'warning' : 'error'} sx={sx}>
      {feedback.message}
    </ErrorAlert>
  );
}

const NOTICES: Record<LoginReason, { severity: 'success' | 'warning'; title: string; message: string }> = {
  [LOGIN_REASONS.sessionExpired]: {
    severity: 'warning',
    title: 'Tu sesión expiró',
    message: 'Por seguridad cerramos tu sesión. Inicia sesión de nuevo para continuar donde te quedaste.',
  },
  [LOGIN_REASONS.passwordReset]: {
    severity: 'success',
    title: 'Contraseña actualizada',
    message: 'Ya puedes iniciar sesión con tu nueva contraseña.',
  },
  [LOGIN_REASONS.emailVerified]: {
    severity: 'success',
    title: 'Correo verificado',
    message: 'Tu cuenta está lista. Inicia sesión para empezar.',
  },
};

const isLoginReason = (value: string | null): value is LoginReason =>
  value !== null && Object.values(LOGIN_REASONS).includes(value as LoginReason);

/** Aviso contextual del login (sesión expirada, contraseña actualizada…). */
export function AuthNotice({ reason, sx = DEFAULT_SX }: { reason: string | null; sx?: SxProps<Theme> }) {
  if (!isLoginReason(reason)) return null;
  const notice = NOTICES[reason];
  return (
    <Alert severity={notice.severity} role={notice.severity === 'warning' ? 'alert' : 'status'} sx={sx}>
      <AlertTitle>{notice.title}</AlertTitle>
      {notice.message}
    </Alert>
  );
}
