import { simulateLatency } from '@shared/api';
import type { AppNotification } from '../types';
import type { NotificationsRepository } from './notifications.repository';

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

let notifications: AppNotification[] = [
  {
    id: 3,
    type: 'SECURITY_GROUP_ADMIN_APPOINTED',
    kind: 'success',
    title: 'Ahora administras un grupo de seguridad',
    message: 'Te nombraron administrador delegado del grupo «Mesa de ayuda».',
    createdAt: minutesAgo(25),
    read: false,
  },
  {
    id: 2,
    type: 'SECURITY_GROUP_MEMBER_ADDED',
    kind: 'info',
    title: 'Te agregaron a un grupo de seguridad',
    message: 'Ahora formas parte del grupo «Mesa de ayuda».',
    createdAt: minutesAgo(30),
    read: false,
  },
  {
    id: 1,
    type: 'ROLES_CHANGED',
    kind: 'info',
    title: 'Tus roles cambiaron',
    message: 'Se actualizaron los roles de tu cuenta. Roles vigentes: Lector.',
    createdAt: minutesAgo(1600),
    read: true,
  },
];

export const notificationsMock: NotificationsRepository = {
  async list({ page, pageSize, status }) {
    await simulateLatency();
    const visible = status === 'unread' ? notifications.filter((item) => !item.read) : notifications;
    return { items: visible.slice(page * pageSize, (page + 1) * pageSize), total: visible.length };
  },
  async unreadCount() {
    await simulateLatency(100);
    return notifications.filter((item) => !item.read).length;
  },
  async setRead(id, read) {
    await simulateLatency(100);
    notifications = notifications.map((item) => (item.id === id ? { ...item, read } : item));
  },
  async markAllAsRead() {
    await simulateLatency(150);
    notifications = notifications.map((item) => ({ ...item, read: true }));
  },
  // Con mocks no hay push (env.push es null): nunca se llaman.
  registerDevice: () => Promise.resolve(),
  unregisterDevice: () => Promise.resolve(),
};
