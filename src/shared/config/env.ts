/** Relativa: en desarrollo la atiende el proxy de Vite; en producción front y API comparten origen. */
const DEFAULT_API_BASE_URL = '/api/v1';
const DEFAULT_TERMS_URL = '/legal/terminos';
const DEFAULT_PRIVACY_URL = '/legal/privacidad';

/**
 * Configuración web de Firebase Cloud Messaging (push del navegador, ADR-020 del backend). Son
 * identificadores públicos, no credenciales; el envío lo hace el worker del backend con su propia
 * cuenta de servicio. Sin los cinco valores, o con mocks, el push queda desactivado.
 */
function readPushConfig() {
  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '',
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY?.trim() ?? '',
  };
  return Object.values(config).every(Boolean) ? config : null;
}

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
  /** `null` si falta configuración: la interfaz no ofrece notificaciones del navegador. */
  push: (import.meta.env.VITE_USE_MOCKS ?? 'true') === 'true' ? null : readPushConfig(),
  legal: {
    termsUrl: import.meta.env.VITE_TERMS_URL || DEFAULT_TERMS_URL,
    privacyUrl: import.meta.env.VITE_PRIVACY_URL || DEFAULT_PRIVACY_URL,
  },
} as const;
