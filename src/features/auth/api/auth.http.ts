import { ApiError, httpClient, tokenStorage } from '@shared/api';
import { env } from '@shared/config';
import type { LoginResponse, RefreshResponse, RegisterResponse, User } from '../types';
import type { AuthRepository } from './auth.repository';

const UNAUTHORIZED = 401;
const NO_REFRESH = { skipAuthRefresh: true } as const;

/**
 * Implementación real contra el backend.
 *
 *   POST /auth/login               → LoginResponse (sesión en cookie HttpOnly)
 *   POST /auth/register            → RegisterResponse
 *   POST /auth/logout              → 204
 *   POST /auth/refresh             → 204 | RefreshResponse
 *   GET  /auth/me                  → User | 401
 *   POST /auth/forgot-password     → 204 (siempre, exista o no el correo)
 *   POST /auth/reset-password      → 204 | 400 TOKEN_INVALID | 410 TOKEN_EXPIRED
 *   POST /auth/verify-email        → 204 | 400 TOKEN_INVALID | 410 TOKEN_EXPIRED
 *   POST /auth/verify-email/resend → 204
 *   GET  /auth/oauth/:provider     → redirección al proveedor (flujo del lado del servidor)
 */
export const authHttp: AuthRepository = {
  async login(request) {
    const response = await httpClient.post<LoginResponse>('/auth/login', request, NO_REFRESH);
    if (response.accessToken) tokenStorage.set(response.accessToken);
    return response;
  },

  register: (request) => httpClient.post<RegisterResponse>('/auth/register', request, NO_REFRESH),

  async logout() {
    try {
      await httpClient.post<void>('/auth/logout', undefined, NO_REFRESH);
    } finally {
      tokenStorage.clear();
    }
  },

  async me() {
    try {
      return await httpClient.get<User>('/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === UNAUTHORIZED) return null;
      throw error;
    }
  },

  async refresh() {
    try {
      const response = await httpClient.post<RefreshResponse | undefined>('/auth/refresh', undefined, NO_REFRESH);
      if (response?.accessToken) tokenStorage.set(response.accessToken);
      return true;
    } catch {
      return false;
    }
  },

  forgotPassword: (request) => httpClient.post<void>('/auth/forgot-password', request, NO_REFRESH),
  resetPassword: (request) => httpClient.post<void>('/auth/reset-password', request, NO_REFRESH),
  verifyEmail: (request) => httpClient.post<void>('/auth/verify-email', request, NO_REFRESH),
  resendVerification: (request) => httpClient.post<void>('/auth/verify-email/resend', request, NO_REFRESH),

  getOAuthUrl(provider, redirectTo) {
    if (!env.oauthProviders.includes(provider)) return null;
    const url = new URL(`${env.apiUrl}/auth/oauth/${provider}`, window.location.origin);
    url.searchParams.set('redirect_to', redirectTo);
    return url.toString();
  },
};
