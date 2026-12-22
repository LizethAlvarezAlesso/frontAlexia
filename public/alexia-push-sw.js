/* Service worker de notificaciones del navegador (ADR-020 del backend).
 *
 * El backend envía por Firebase Cloud Messaging mensajes solo de datos: { notificationId, title, body }.
 * Este archivo no carga Firebase ni contiene configuración: solo muestra el aviso del sistema y,
 * al hacer clic, abre o enfoca Alexia. Nada de lo que llega se interpreta como URL.
 */
const MESSAGE_TYPE = 'alexia:notification';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

function readPayload(event) {
  if (!event.data) return null;
  let payload;
  try {
    payload = event.data.json();
  } catch {
    return null;
  }
  const data = payload && typeof payload === 'object' && payload.data ? payload.data : payload;
  if (!data || typeof data.title !== 'string' || typeof data.body !== 'string') return null;
  const id = Number.parseInt(data.notificationId, 10);
  return { id: Number.isSafeInteger(id) ? id : null, title: data.title, body: data.body };
}

self.addEventListener('push', (event) => {
  const message = readPayload(event);
  if (!message) return;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      // Las pestañas abiertas actualizan el contador y la bandeja en seguida.
      for (const client of windows) client.postMessage({ type: MESSAGE_TYPE, notificationId: message.id });
      // Con Alexia en primer plano basta con la campana; si no, aviso del sistema.
      if (windows.some((client) => client.focused && client.visibilityState === 'visible')) return;
      await self.registration.showNotification(message.title, {
        body: message.body,
        tag: message.id === null ? undefined : `alexia-notification-${message.id}`,
        data: { notificationId: message.id },
        lang: 'es',
        icon: '/favicon.png',
      });
    })(),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const home = new URL('./', self.registration.scope).href;
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const open = windows.find((client) => client.url.startsWith(home));
      if (open) {
        await open.focus();
        open.postMessage({ type: MESSAGE_TYPE, notificationId: event.notification.data?.notificationId ?? null });
        return;
      }
      await self.clients.openWindow(home);
    })(),
  );
});
