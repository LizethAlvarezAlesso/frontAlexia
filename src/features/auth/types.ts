export type Role = 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  emailVerified: boolean;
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

export interface VerifyEmailRequest {
  token: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface RefreshResponse {
  accessToken?: string;
}

/** Códigos de error que el backend debe enviar en `{ code, message }`. */
export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_NOT_VERIFIED'
  | 'REGISTRATION_FAILED'
  | 'TOKEN_INVALID'
  | 'TOKEN_EXPIRED'
  | 'RATE_LIMITED';

/** Categorías de error que la interfaz sabe explicar. */
export type AuthErrorKind =
  | 'network'
  | 'invalid-credentials'
  | 'registration-failed'
  | 'rate-limited'
  | 'token-expired'
  | 'token-invalid'
  | 'server'
  | 'unexpected';

export type AuthFlow = 'login' | 'register' | 'forgot-password' | 'reset-password' | 'verify-email';
