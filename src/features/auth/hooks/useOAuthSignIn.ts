import { authApi } from '../api/auth.api';
import type { OAuthProvider } from '../types';

/**
 * Inicio de sesión con proveedores OAuth/OIDC. El flujo lo maneja el backend
 * (redirección del lado del servidor); el frontend nunca recibe secretos del proveedor.
 * Si el proveedor no está configurado, no se simula nada.
 */
export function useOAuthSignIn(redirectTo: string) {
  const isAvailable = (provider: OAuthProvider) => authApi.getOAuthUrl(provider, redirectTo) !== null;

  const start = (provider: OAuthProvider) => {
    const url = authApi.getOAuthUrl(provider, redirectTo);
    if (url) window.location.assign(url);
  };

  return { isAvailable, start };
}
