import type { AppNotification } from '../types';

export interface NotificationsRepository {
  list(): Promise<AppNotification[]>;
  markAllAsRead(): Promise<void>;
}
