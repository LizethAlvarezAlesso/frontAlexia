import type { Permission } from '@shared/lib';

export type Role = 'admin' | 'editor' | 'viewer';

export interface User {
  id: number;
  name: string;
  email: string;
  /** Rol fijo de las cuentas de demostración (mock). El backend real no lo envía. */
  role?: Role;
  /** Nombres de los roles asignados, solo para mostrarlos. Para autorizar usa `permissions`. */
  roleNames?: string[];
  emailVerified: boolean;
  /**
   * Permisos efectivos. El backend los resuelve desde PostgreSQL (ADR-004); mientras
   * `GET /auth/me` no los incluya, se considera que no hay ninguno.
   */
  permissions?: Permission[];
  /** La contraseña es temporal: hay que cambiarla antes de usar la plataforma. */
  mustChangePassword?: boolean;
}

export type OAuthProvider = 'google' | 'microsoft';

// ── Contratos con el backend ────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  user: User;
  /** Opcional: token de acceso de vida corta si el backend no usa solo cookies. */
  accessToken?: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  acceptTerms: boolean;
}

export interface RegisterResponse {
  email: string;
  requiresEmailVerification: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface RefreshResponse {
  accessToken?: string;
}

/** Valores de `code` (Problem Details, RFC 9457) que la interfaz reconoce. */
export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_NOT_VERIFIED'
  | 'REGISTRATION_FAILED'
  | 'TOKEN_INVALID'
  | 'TOKEN_EXPIRED'
  | 'RATE_LIMITED'
  | 'ACCOUNT_LOCKED'
  | 'ACCOUNT_NOT_ACTIVE';

/** Categorías de error que la interfaz sabe explicar. */
export type AuthErrorKind =
  | 'network'
  | 'invalid-credentials'
  | 'registration-failed'
  | 'rate-limited'
  | 'account-inactive'
  | 'token-expired'
  | 'token-invalid'
  | 'server'
  | 'unexpected';

export type AuthFlow = 'login' | 'register' | 'forgot-password' | 'reset-password' | 'verify-email';
