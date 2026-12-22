import type { NotificationsQuery } from './api/notifications.repository';

export const notificationsQueryKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationsQueryKeys.all, 'list'] as const,
  list: (query: NotificationsQuery) => [...notificationsQueryKeys.lists(), query] as const,
  unreadCount: () => [...notificationsQueryKeys.all, 'unread-count'] as const,
  /** Si este navegador puede recibir avisos (no depende del servidor). */
  browserPushAvailability: () => [...notificationsQueryKeys.all, 'browser-push-availability'] as const,
};
