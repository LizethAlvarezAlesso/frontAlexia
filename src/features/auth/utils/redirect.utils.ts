import {
  AUTH_BASE_PATH,
  AUTH_ROUTES,
  AUTH_SEARCH_PARAMS,
  DEFAULT_AUTHENTICATED_ROUTE,
  type LoginReason,
} from '../constants';

/**
 * Devuelve una ruta interna segura para redirigir después de iniciar sesión.
 * Rechaza URLs absolutas, protocol-relative (//evil.com) y rutas de autenticación,
 * para evitar redirecciones abiertas y bucles.
 */
export function getSafeRedirect(raw: string | null | undefined, fallback = DEFAULT_AUTHENTICATED_ROUTE): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return fallback;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin || url.pathname.startsWith(AUTH_BASE_PATH)) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/** Pantalla de cambio de contraseña; al terminar vuelve a `redirect`. */
export function buildChangePasswordUrl(redirect?: string): string {
  if (!redirect || redirect === '/' || redirect === DEFAULT_AUTHENTICATED_ROUTE) return AUTH_ROUTES.changePassword;
  const params = new URLSearchParams({ [AUTH_SEARCH_PARAMS.redirect]: redirect });
  return `${AUTH_ROUTES.changePassword}?${params.toString()}`;
}

export function buildLoginUrl({ redirect, reason }: { redirect?: string; reason?: LoginReason } = {}): string {
  const params = new URLSearchParams();
  if (redirect && redirect !== '/' && redirect !== DEFAULT_AUTHENTICATED_ROUTE) {
    params.set(AUTH_SEARCH_PARAMS.redirect, redirect);
  }
  if (reason) params.set(AUTH_SEARCH_PARAMS.reason, reason);
  const query = params.toString();
  return query ? `${AUTH_ROUTES.login}?${query}` : AUTH_ROUTES.login;
}
