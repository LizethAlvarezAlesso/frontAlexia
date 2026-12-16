import type { NotificationsRepository } from './notifications.repository';

/** El backend aún no tiene notificaciones: la bandeja se muestra vacía. */
export const notificationsEmpty: NotificationsRepository = {
  list: () => Promise.resolve([]),
  markAllAsRead: () => Promise.resolve(),
};
