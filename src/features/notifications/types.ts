export type NotificationKind = 'info' | 'success' | 'warning' | 'error';

/** Una notificación de la bandeja propia. Título y mensaje son texto plano: nunca se renderizan como HTML. */
export interface AppNotification {
  id: number;
  /** Código del tipo en el backend, p. ej. `ROLES_CHANGED`. */
  type: string;
  kind: NotificationKind;
  title: string;
  message: string;
  /** ISO 8601 */
  createdAt: string;
  read: boolean;
}

export type NotificationStatusFilter = 'all' | 'unread';
