import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import type { AssistantErrorKind, AssistantStatus } from '../types';
import { AssistantOrb } from './AssistantOrb';

export const ERROR_MESSAGES: Record<AssistantErrorKind, string> = {
  connection: 'No pudimos conectar con Alexia AI. Intenta nuevamente.',
  unavailable: 'Alexia AI no está disponible en este momento.',
  interrupted: 'La respuesta se interrumpió antes de finalizar.',
  forbidden: 'No tienes autorización para realizar consultas.',
};

const PROGRESS: Partial<Record<AssistantStatus, string>> = {
  connecting: 'Conectando con Alexia AI...',
  processing: 'Procesando tu consulta...',
};

interface AssistantStatusLineProps {
  status: AssistantStatus;
  error: AssistantErrorKind | null;
  active: boolean;
  canRetry: boolean;
  onRetry: () => void;
}

/** Progreso real (sin porcentajes inventados) y errores con texto propio. */
export function AssistantStatusLine({ status, error, active, canRetry, onRetry }: AssistantStatusLineProps) {
  const progress = PROGRESS[status];
  return (
    <Box role="status" aria-live="polite" sx={{ '&:empty': { display: 'none' } }}>
      {progress && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
          <AssistantOrb status={status} size={28} active={active} />
          <Typography variant="body2" color="text.secondary">
            {progress}
          </Typography>
        </Box>
      )}
      {status === 'cancelled' && (
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.5 }}>
          Dejaste de recibir la respuesta.
        </Typography>
      )}
      {status === 'error' && error && (
        <Alert
          severity={error === 'interrupted' ? 'warning' : 'error'}
          variant="outlined"
          sx={{ mt: 2 }}
          action={
            canRetry && error !== 'forbidden' ? (
              <Button color="inherit" size="small" onClick={onRetry}>
                Reintentar
              </Button>
            ) : undefined
          }
        >
          {ERROR_MESSAGES[error]}
        </Alert>
      )}
    </Box>
  );
}
