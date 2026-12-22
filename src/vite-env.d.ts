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
  /** Firebase Cloud Messaging (identificadores públicos de la app web). */
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  /** Clave pública VAPID del proyecto de Firebase. */
  readonly VITE_FIREBASE_VAPID_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
