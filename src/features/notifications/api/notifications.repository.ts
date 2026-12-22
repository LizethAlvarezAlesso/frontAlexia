import type { Paginated } from '@shared/api';
import type { AppNotification, NotificationStatusFilter } from '../types';

export interface NotificationsQuery {
  /** Base 0. */
  page: number;
  pageSize: number;
  status: NotificationStatusFilter;
}

/**
 * Bandeja de la persona con sesión (`/api/v1/notifications`, permiso `notifications.access`).
 * El backend decide de quién es la bandeja: ninguna operación recibe un id de usuario.
 */
export interface NotificationsRepository {
  list(query: NotificationsQuery, signal?: AbortSignal): Promise<Paginated<AppNotification>>;
  unreadCount(signal?: AbortSignal): Promise<number>;
  setRead(id: number, read: boolean): Promise<void>;
  markAllAsRead(): Promise<void>;
  /** Asocia este navegador (token de FCM) a la persona y a la sesión actuales. Idempotente. */
  registerDevice(token: string): Promise<void>;
  /** Deja de enviar a este navegador. El backend responde igual si el token no era de la persona. */
  unregisterDevice(token: string): Promise<void>;
}
