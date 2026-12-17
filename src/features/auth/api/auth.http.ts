import { ApiError, httpClient, IntegrationPendingError, type ApiResponseBody } from '@shared/api';
import type { Permission } from '@shared/lib';
import type { LoginResponse, User } from '../types';
import type { AuthRepository } from './auth.repository';

const UNAUTHORIZED = 401;
const NO_REFRESH = { skipAuthRefresh: true } as const;

/** Respuesta de `POST /auth/login` y `GET /auth/me` (contrato OpenAPI de backAlexia). */
type SessionDto = ApiResponseBody<'/api/v1/auth/me', 'get'>;

/**
 * El backend nombra los permisos `<modulo>.<accion>` (`admin.users.read`, `dashboard.access`).
 * La interfaz usa `recurso:acción` (`users:read`): se quita el prefijo de grupo `admin.` y la
 * última parte es la acción. La autorización real siempre la decide el backend.
 */
export function toPermission(code: string): Permission | null {
  const parts = code.replace(/^admin\./, '').split('.');
  const action = parts.pop();
  if (!action || parts.length === 0) return null;
  return `${parts.join('.')}:${action}`;
}

const CSRF_COOKIE_NAME = 'XSRF-TOKEN';

function hasSessionHint(): boolean {
  return document.cookie.split('; ').some((cookie) => cookie.startsWith(`${CSRF_COOKIE_NAME}=`));
}

function toUser({ user, roles, permissions, mustChangePassword }: SessionDto): User {
  return {
    id: user.id,
    name: `${user.firstName} ${user.lastName}`.trim(),
    email: user.email,
    emailVerified: user.emailVerified,
    roleNames: roles,
    permissions: permissions.map(toPermission).filter((value): value is Permission => value !== null),
    mustChangePassword,
  };
}

/**
 * Implementación real contra backAlexia (ADR-014): sesión en cookie HttpOnly + CSRF.
 *
 *   POST /auth/login   → { user, roles, permissions, mustChangePassword } + cookies
 *   GET  /auth/me      → igual | 401
 *   POST /auth/logout  → 204 (el httpClient envía X-XSRF-TOKEN)
 *
 * Sin token en el navegador y sin refresh del lado del cliente: el servidor renueva la sesión.
 * Registro, recuperación de contraseña y verificación de correo aún no tienen endpoint.
 */
export const authHttp: AuthRepository = {
  async login(request) {
    const session = await httpClient.post<SessionDto>('/auth/login', request, NO_REFRESH);
    return { user: toUser(session) } satisfies LoginResponse;
  },

  logout: () => httpClient.post<void>('/auth/logout', undefined, NO_REFRESH),

  async me() {
    // El backend emite XSRF-TOKEN junto con la cookie de sesión (HttpOnly, invisible aquí). Sin
    // ella no hay sesión que consultar: se evita un 401 esperado en cada visita sin sesión.
    if (!hasSessionHint()) return null;
    try {
      return toUser(await httpClient.get<SessionDto>('/auth/me', undefined, NO_REFRESH));
    } catch (error) {
      if (error instanceof ApiError && error.status === UNAUTHORIZED) return null;
      throw error;
    }
  },

  // La sesión se renueva en el servidor con cada petición; un 401 significa que terminó.
  refresh: () => Promise.resolve(false),

  changePassword: (request) => httpClient.post<void>('/auth/password', request),

  register: () => Promise.reject(new IntegrationPendingError('Registro')),
  forgotPassword: () => Promise.reject(new IntegrationPendingError('Recuperar contraseña')),
  resetPassword: () => Promise.reject(new IntegrationPendingError('Restablecer contraseña')),
  verifyEmail: () => Promise.reject(new IntegrationPendingError('Verificar correo')),
  resendVerification: () => Promise.reject(new IntegrationPendingError('Verificar correo')),

  // El inicio de sesión con Microsoft llegará como redirección al backend (ADR-014).
  getOAuthUrl: () => null,
};
