import { httpClient, type ApiRequestBody, type ApiResponseBody } from '@shared/api';
import type { AppNotification, NotificationKind, NotificationStatusFilter } from '../types';
import type { NotificationsRepository } from './notifications.repository';

/** Contrato OpenAPI de backAlexia (`/api/v1/notifications`). */
type InboxDto = ApiResponseBody<'/api/v1/notifications', 'get'>;
type NotificationDto = InboxDto['items'][number];
type UnreadDto = ApiResponseBody<'/api/v1/notifications/unread-count', 'get'>;
type DeviceBody = ApiRequestBody<'/api/v1/notifications/devices', 'put'>;
type UnregisterBody = ApiRequestBody<'/api/v1/notifications/devices/unregister', 'post'>;

const KIND_FROM_API: Record<NotificationDto['severity'], NotificationKind> = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
};
const STATUS_TO_API: Record<NotificationStatusFilter, 'ALL' | 'UNREAD'> = { all: 'ALL', unread: 'UNREAD' };

const toNotification = (dto: NotificationDto): AppNotification => ({
  id: dto.id,
  type: dto.type,
  kind: KIND_FROM_API[dto.severity],
  title: dto.title,
  message: dto.body,
  createdAt: dto.publishedAt,
  read: dto.readAt !== null,
});

export const notificationsHttp: NotificationsRepository = {
  async list({ page, pageSize, status }, signal) {
    const result = await httpClient.get<InboxDto>(
      '/notifications',
      { page, pageSize, status: STATUS_TO_API[status] },
      { signal },
    );
    return { items: result.items.map(toNotification), total: result.total };
  },
  unreadCount: async (signal) =>
    (await httpClient.get<UnreadDto>('/notifications/unread-count', undefined, { signal })).unread,
  setRead: (id, read) =>
    httpClient.put<void>(`/notifications/${encodeURIComponent(id)}/read-status`, { read }),
  markAllAsRead: () => httpClient.post<void>('/notifications/mark-all-read', undefined),
  // El token va siempre en el cuerpo, nunca en la URL.
  registerDevice: (token) => httpClient.put<void>('/notifications/devices', { token, platform: 'WEB' } satisfies DeviceBody),
  unregisterDevice: (token) =>
    httpClient.post<void>('/notifications/devices/unregister', { token } satisfies UnregisterBody),
};
