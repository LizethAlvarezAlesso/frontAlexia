import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  OAuthProvider,
  RegisterRequest,
  RegisterResponse,
  ResendVerificationRequest,
  ResetPasswordRequest,
  User,
  VerifyEmailRequest,
} from '../types';

/**
 * Contrato del origen de datos de autenticación. La UI solo conoce esta interfaz,
 * así puedes cambiar del mock al backend real sin tocar componentes.
 */
export interface AuthRepository {
  login(request: LoginRequest): Promise<LoginResponse>;
  register(request: RegisterRequest): Promise<RegisterResponse>;
  logout(): Promise<void>;
  /** Usuario de la sesión actual, o null si no hay sesión. */
  me(): Promise<User | null>;
  /** Renueva la sesión. Devuelve true si se renovó. */
  refresh(): Promise<boolean>;
  /** Cambia la contraseña de quien tiene la sesión; cierra sus otras sesiones. */
  changePassword(request: ChangePasswordRequest): Promise<void>;
  forgotPassword(request: ForgotPasswordRequest): Promise<void>;
  resetPassword(request: ResetPasswordRequest): Promise<void>;
  verifyEmail(request: VerifyEmailRequest): Promise<void>;
  resendVerification(request: ResendVerificationRequest): Promise<void>;
  /** URL para iniciar el flujo OAuth/OIDC, o null si el proveedor no está configurado. */
  getOAuthUrl(provider: OAuthProvider, redirectTo: string): string | null;
}
