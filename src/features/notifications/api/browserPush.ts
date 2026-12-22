import { env } from '@shared/config';

/** Service worker propio (public/alexia-push-sw.js): muestra los avisos; no carga Firebase. */
const SERVICE_WORKER_URL = '/alexia-push-sw.js';
const SERVICE_WORKER_SCOPE = '/';
const FIREBASE_APP_NAME = 'alexia-push';
/** Mensaje que el service worker envía a las pestañas cuando llega una notificación. */
export const PUSH_MESSAGE_TYPE = 'alexia:notification';

export type BrowserPushPermission = 'granted' | 'denied' | 'default';
/** `unconfigured`: falta la configuración de Firebase (o se usan mocks); `unsupported`: el navegador no puede. */
export type BrowserPushAvailability = 'available' | 'unconfigured' | 'unsupported';

/**
 * Notificaciones del navegador con Firebase Cloud Messaging (ADR-020 del backend). Firebase se
 * carga solo cuando se usa, para no pesar en el arranque. El token identifica al navegador ante FCM:
 * se envía únicamente al backend y nunca se registra en logs ni se guarda en el almacenamiento.
 */
export interface BrowserPush {
  /** Si hay configuración y el navegador soporta service workers, Push API y Notification. */
  availability(): Promise<BrowserPushAvailability>;
  permission(): BrowserPushPermission;
  /** Pide permiso si hace falta. `null` si la persona no lo concede. */
  obtainToken(): Promise<string | null>;
  /** El token actual sin pedir permiso, o `null` si no lo hay. */
  currentToken(): Promise<string | null>;
  /** Anula el token en FCM: el navegador deja de recibir. */
  releaseToken(): Promise<void>;
  /** Avisos del service worker a esta pestaña. Devuelve la función para dejar de escuchar. */
  onMessage(listener: () => void): () => void;
}

const browserSupportsPush = () =>
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

async function loadMessaging() {
  const config = env.push;
  if (!config) throw new Error('Push sin configurar');
  const [{ getApp, getApps, initializeApp }, messaging] = await Promise.all([
    import('firebase/app'),
    import('firebase/messaging'),
  ]);
  const app = getApps().some((existing) => existing.name === FIREBASE_APP_NAME)
    ? getApp(FIREBASE_APP_NAME)
    : initializeApp(
        {
          apiKey: config.apiKey,
          projectId: config.projectId,
          messagingSenderId: config.messagingSenderId,
          appId: config.appId,
        },
        FIREBASE_APP_NAME,
      );
  const registration = await navigator.serviceWorker.register(SERVICE_WORKER_URL, { scope: SERVICE_WORKER_SCOPE });
  return { api: messaging, instance: messaging.getMessaging(app), registration, vapidKey: config.vapidKey };
}

let loading: ReturnType<typeof loadMessaging> | null = null;
const messaging = () => {
  loading ??= loadMessaging().catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
};

async function tokenFor() {
  const { api, instance, registration, vapidKey } = await messaging();
  return api.getToken(instance, { vapidKey, serviceWorkerRegistration: registration });
}

export const browserPush: BrowserPush = {
  async availability() {
    if (env.push === null) return 'unconfigured';
    if (!browserSupportsPush()) return 'unsupported';
    const { isSupported } = await import('firebase/messaging');
    return (await isSupported()) ? 'available' : 'unsupported';
  },
  permission: () => (browserSupportsPush() ? Notification.permission : 'denied'),
  async obtainToken() {
    const permission = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    if (permission !== 'granted') return null;
    return tokenFor();
  },
  async currentToken() {
    if (!browserSupportsPush() || Notification.permission !== 'granted') return null;
    return tokenFor();
  },
  async releaseToken() {
    const { api, instance } = await messaging();
    await api.deleteToken(instance);
  },
  onMessage(listener) {
    if (!browserSupportsPush()) return () => undefined;
    const handler = (event: MessageEvent<unknown>) => {
      const data = event.data;
      if (typeof data === 'object' && data !== null && 'type' in data && data.type === PUSH_MESSAGE_TYPE) listener();
    };
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  },
};
