import type { ReactNode } from 'react';
import CloudOffOutlined from '@mui/icons-material/CloudOffOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import ExtensionOutlined from '@mui/icons-material/ExtensionOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { ApiError, IntegrationPendingError } from '../../api';
import { EmptyState } from '../EmptyState/EmptyState';

export type ErrorStateKind = 'network' | 'forbidden' | 'integration-pending' | 'unexpected';

const CONTENT: Record<ErrorStateKind, { title: string; description: string; icon: ReactNode }> = {
  network: {
    title: 'Sin conexión con el servidor',
    description: 'Revisa tu conexión a internet e inténtalo de nuevo.',
    icon: <CloudOffOutlined fontSize="large" />,
  },
  forbidden: {
    title: 'No tienes acceso a esta sección',
    description: 'Si lo necesitas para tu trabajo, solicítalo al administrador de tu organización.',
    icon: <LockOutlined fontSize="large" />,
  },
  'integration-pending': {
    title: 'Pendiente de integración',
    description: 'Esta sección mostrará información cuando el servicio correspondiente esté disponible.',
    icon: <ExtensionOutlined fontSize="large" />,
  },
  unexpected: {
    title: 'No pudimos cargar la información',
    description: 'Ocurrió un problema inesperado. Inténtalo de nuevo en unos minutos.',
    icon: <ErrorOutlineOutlined fontSize="large" />,
  },
};

const RETRYABLE: readonly ErrorStateKind[] = ['network', 'unexpected'];

function getKind(error: unknown): ErrorStateKind {
  if (error instanceof IntegrationPendingError) return 'integration-pending';
  if (error instanceof ApiError && error.isNetworkError) return 'network';
  if (error instanceof ApiError && error.status === 403) return 'forbidden';
  return 'unexpected';
}

export interface ErrorStateProps {
  /** Define el mensaje. El texto técnico del error nunca se muestra. */
  error?: unknown;
  /** Fija el tipo sin necesidad de un error (p. ej. una ruta sin permiso). */
  kind?: ErrorStateKind;
  onRetry?: () => void;
  action?: ReactNode;
}

/** Error de una sección o página, explicado en lenguaje claro. */
export function ErrorState({ error, kind = getKind(error), onRetry, action }: ErrorStateProps) {
  const canRetry = onRetry && RETRYABLE.includes(kind);

  return (
    <Box role="alert">
      <EmptyState
        {...CONTENT[kind]}
        action={
          action ??
          (canRetry && (
            <Button variant="outlined" color="inherit" onClick={() => onRetry()} sx={{ mt: 1 }}>
              Reintentar
            </Button>
          ))
        }
      />
    </Box>
  );
}
