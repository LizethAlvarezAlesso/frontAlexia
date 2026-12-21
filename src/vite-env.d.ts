/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  /** @deprecated Usa VITE_API_BASE_URL. Se mantiene por compatibilidad. */
  readonly VITE_API_URL?: string;
  readonly VITE_USE_MOCKS?: string;
  /** Alexia AI: `mock` para respuestas simuladas en desarrollo; cualquier otro valor, sin servicio. */
  readonly VITE_AI_ASSISTANT_TRANSPORT?: string;
  readonly VITE_OAUTH_PROVIDERS?: string;
  readonly VITE_TERMS_URL?: string;
  readonly VITE_PRIVACY_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
