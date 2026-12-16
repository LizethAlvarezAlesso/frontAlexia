import { simulateLatency } from '@shared/api';
import type { AppNotification } from '../types';
import type { NotificationsRepository } from './notifications.repository';

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

let notifications: AppNotification[] = [
  {
    id: 'n1',
    kind: 'warning',
    title: 'Mantenimiento programado',
    message: 'El Centro de reportes no estará disponible de 22:00 a 23:00.',
    createdAt: minutesAgo(25),
    read: false,
  },
  {
    id: 'n2',
    kind: 'info',
    title: 'Nuevo panel administrativo',
    message: 'Presiona Ctrl + K para buscar cualquier módulo.',
    createdAt: minutesAgo(180),
    read: false,
  },
  {
    id: 'n3',
    kind: 'success',
    title: 'Respaldo completado',
    message: 'La copia de seguridad diaria terminó sin errores.',
    createdAt: minutesAgo(1600),
    read: true,
  },
];

export const notificationsMock: NotificationsRepository = {
  async list() {
    await simulateLatency();
    return notifications;
  },
  async markAllAsRead() {
    await simulateLatency(150);
    notifications = notifications.map((notification) => ({ ...notification, read: true }));
  },
};
