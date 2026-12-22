import type { Role } from './types';

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador TI',
  editor: 'Editor',
  viewer: 'Consulta',
};

export const AUTH_BASE_PATH = '/auth';

export const AUTH_ROUTES = {
  login: `${AUTH_BASE_PATH}/login`,
  register: `${AUTH_BASE_PATH}/register`,
  forgotPassword: `${AUTH_BASE_PATH}/forgot-password`,
  resetPassword: `${AUTH_BASE_PATH}/reset-password`,
  verifyEmail: `${AUTH_BASE_PATH}/verify-email`,
  changePassword: `${AUTH_BASE_PATH}/change-password`,
} as const;

export const DEFAULT_AUTHENTICATED_ROUTE = '/dashboard';

export const AUTH_SEARCH_PARAMS = {
  redirect: 'redirect',
  reason: 'reason',
  token: 'token',
  email: 'email',
} as const;

export const LOGIN_REASONS = {
  sessionExpired: 'session-expired',
  passwordReset: 'password-reset',
  emailVerified: 'email-verified',
} as const;

export type LoginReason = (typeof LOGIN_REASONS)[keyof typeof LOGIN_REASONS];

/** Tiempo que se muestra la confirmación de éxito antes de navegar. */
export const SUCCESS_FEEDBACK_MS = 600;

export const SESSION_STALE_TIME_MS = 5 * 60_000;

/**
 * Orden de las pantallas: define la dirección de la transición
 * (avanzar desliza desde la derecha, volver desde la izquierda).
 */
export const AUTH_ROUTE_ORDER: readonly string[] = [
  AUTH_ROUTES.login,
  AUTH_ROUTES.forgotPassword,
  AUTH_ROUTES.resetPassword,
  AUTH_ROUTES.verifyEmail,
  AUTH_ROUTES.register,
];

export type BrandVariant = 'login' | 'register';

export const BRAND_COPY: Record<BrandVariant, { headline: string; description: string }> = {
  login: {
    headline: 'Construimos soluciones digitales que crean valor.',
    description: 'Desarrollo de software, productos digitales y consultoría tecnológica.',
  },
  register: {
    headline: 'Transforma tus ideas en productos reales.',
    description: 'Un equipo de desarrollo que te acompaña de principio a fin.',
  },
};
