import { ApiError } from '@shared/api';
import type { AuthErrorKind, AuthFlow } from '../types';

export interface AuthErrorFeedback {
  kind: AuthErrorKind;
  title: string;
  message: string;
}

const HTTP_STATUS = {
  badRequest: 400,
  unauthorized: 401,
  notFound: 404,
  conflict: 409,
  gone: 410,
  tooManyRequests: 429,
  serverError: 500,
} as const;

const FEEDBACK: Record<AuthErrorKind, Omit<AuthErrorFeedback, 'kind'>> = {
  network: {
    title: 'Sin conexión con el servidor',
    message: 'Revisa tu conexión a internet e inténtalo de nuevo.',
  },
  'invalid-credentials': {
    title: 'No pudimos iniciar sesión',
    message: 'El correo o la contraseña no son correctos. Revisa los datos e inténtalo de nuevo.',
  },
  'registration-failed': {
    title: 'No pudimos crear la cuenta',
    message: 'Si ya tienes una cuenta con este correo, inicia sesión o recupera tu contraseña.',
  },
  'rate-limited': {
    title: 'Demasiados intentos',
    message: 'Por seguridad, espera unos minutos antes de volver a intentarlo.',
  },
  'account-inactive': {
    title: 'Tu cuenta no está activa',
    message: 'Pide a la persona que administra la plataforma que revise tu acceso.',
  },
  'token-expired': {
    title: 'El enlace expiró',
    message: 'Por seguridad, los enlaces son válidos por tiempo limitado. Solicita uno nuevo para continuar.',
  },
  'token-invalid': {
    title: 'El enlace no es válido',
    message: 'Puede que ya se haya usado o que esté incompleto. Solicita uno nuevo para continuar.',
  },
  server: {
    title: 'Error del servidor',
    message: 'Algo falló de nuestro lado. Inténtalo de nuevo en unos minutos.',
  },
  unexpected: {
    title: 'Ocurrió un error inesperado',
    message: 'Inténtalo de nuevo. Si el problema continúa, contacta a soporte.',
  },
};

function classify(error: unknown, flow: AuthFlow): AuthErrorKind {
  if (!(error instanceof ApiError)) return 'unexpected';
  if (error.isNetworkError) return 'network';
  if (
    error.status === HTTP_STATUS.tooManyRequests ||
    error.code === 'RATE_LIMITED' ||
    error.code === 'ACCOUNT_LOCKED'
  ) {
    return 'rate-limited';
  }
  if (flow === 'login' && error.code === 'ACCOUNT_NOT_ACTIVE') return 'account-inactive';
  if (error.status >= HTTP_STATUS.serverError) return 'server';

  if (flow === 'login' && (error.status === HTTP_STATUS.unauthorized || error.code === 'INVALID_CREDENTIALS')) {
    return 'invalid-credentials';
  }
  if (flow === 'register' && (error.status === HTTP_STATUS.conflict || error.code === 'REGISTRATION_FAILED')) {
    return 'registration-failed';
  }
  if (flow === 'reset-password' || flow === 'verify-email') {
    if (error.status === HTTP_STATUS.gone || error.code === 'TOKEN_EXPIRED') return 'token-expired';
    if (
      error.status === HTTP_STATUS.badRequest ||
      error.status === HTTP_STATUS.notFound ||
      error.code === 'TOKEN_INVALID'
    ) {
      return 'token-invalid';
    }
  }
  return 'unexpected';
}

/**
 * Convierte cualquier error en un mensaje claro en español.
 * Nunca muestra el mensaje crudo del servidor y, en credenciales, usa un texto
 * genérico que no revela si el correo existe.
 */
export function getAuthErrorFeedback(error: unknown, flow: AuthFlow): AuthErrorFeedback {
  const kind = classify(error, flow);
  return { kind, ...FEEDBACK[kind] };
}
