import { beforeEach, describe, expect, it, vi } from 'vitest';

const http = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
  post: vi.fn(),
}));
vi.mock('@shared/api', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  httpClient: http,
}));

const { notificationsHttp } = await import('../api/notifications.http');

const DTO = {
  id: 7,
  type: 'ROLES_CHANGED',
  severity: 'SUCCESS',
  title: 'Tus roles cambiaron',
  body: 'Roles vigentes: Lector.',
  actionKey: null,
  entityType: 'auth.user',
  entityId: 3,
  publishedAt: '2026-12-22T10:00:00.000Z',
  readAt: null,
};

beforeEach(() => {
  http.get.mockReset();
  http.put.mockReset();
  http.post.mockReset();
});

describe('notificationsHttp', () => {
  it('traduce la bandeja del contrato y envía la página y el filtro', async () => {
    http.get.mockResolvedValue({ items: [DTO, { ...DTO, id: 8, severity: 'ERROR', readAt: DTO.publishedAt }], total: 2 });
    const signal = new AbortController().signal;
    const page = await notificationsHttp.list({ page: 1, pageSize: 20, status: 'unread' }, signal);
    expect(http.get).toHaveBeenCalledWith('/notifications', { page: 1, pageSize: 20, status: 'UNREAD' }, { signal });
    expect(page).toEqual({
      total: 2,
      items: [
        {
          id: 7,
          type: 'ROLES_CHANGED',
          kind: 'success',
          title: 'Tus roles cambiaron',
          message: 'Roles vigentes: Lector.',
          createdAt: DTO.publishedAt,
          read: false,
        },
        expect.objectContaining({ id: 8, kind: 'error', read: true }),
      ],
    });
  });

  it('lee el contador y cambia el estado de lectura sin enviar ningún id de usuario', async () => {
    http.get.mockResolvedValue({ unread: 4 });
    expect(await notificationsHttp.unreadCount()).toBe(4);
    expect(http.get).toHaveBeenCalledWith('/notifications/unread-count', undefined, { signal: undefined });

    await notificationsHttp.setRead(7, true);
    expect(http.put).toHaveBeenCalledWith('/notifications/7/read-status', { read: true });
    await notificationsHttp.markAllAsRead();
    expect(http.post).toHaveBeenCalledWith('/notifications/mark-all-read', undefined);
  });

  it('registra y da de baja el navegador con el token en el cuerpo, nunca en la URL', async () => {
    http.put.mockResolvedValue(undefined);
    http.post.mockResolvedValue(undefined);
    await notificationsHttp.registerDevice('fcm:token-1');
    await notificationsHttp.unregisterDevice('fcm:token-1');
    expect(http.put).toHaveBeenCalledWith('/notifications/devices', { token: 'fcm:token-1', platform: 'WEB' });
    expect(http.post).toHaveBeenCalledWith('/notifications/devices/unregister', { token: 'fcm:token-1' });
  });
});
