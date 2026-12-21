/** Relativa: en desarrollo la atiende el proxy de Vite; en producción front y API comparten origen. */
const DEFAULT_API_BASE_URL = '/api/v1';
const DEFAULT_TERMS_URL = '/legal/terminos';
const DEFAULT_PRIVACY_URL = '/legal/privacidad';

function parseList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Variables de entorno tipadas. Nunca leas import.meta.env fuera de este archivo.
 * Todo lo que empieza con VITE_ termina en el bundle público: nunca pongas secretos aquí.
 */
export const env = {
  /** Servidor de desarrollo y pruebas; `false` en el build de producción. */
  isDev: import.meta.env.DEV,
  apiUrl: import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || DEFAULT_API_BASE_URL,
  useMocks: (import.meta.env.VITE_USE_MOCKS ?? 'true') === 'true',
  /** Proveedores OAuth/OIDC habilitados en el backend, p. ej. "google,microsoft". */
  oauthProviders: parseList(import.meta.env.VITE_OAUTH_PROVIDERS),
  /**
   * Transporte de Alexia AI: `mock` (respuestas simuladas, solo si se pide) o `pending` (sin
   * servicio todavía: «no disponible»). Cualquier otro valor equivale a `pending`.
   */
  aiAssistantTransport: import.meta.env.VITE_AI_ASSISTANT_TRANSPORT === 'mock' ? ('mock' as const) : ('pending' as const),
  legal: {
    termsUrl: import.meta.env.VITE_TERMS_URL || DEFAULT_TERMS_URL,
    privacyUrl: import.meta.env.VITE_PRIVACY_URL || DEFAULT_PRIVACY_URL,
  },
} as const;
