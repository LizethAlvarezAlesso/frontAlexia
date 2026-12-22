import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '../api/notifications.api';
import type { NotificationsQuery } from '../api/notifications.repository';
import { notificationsQueryKeys } from '../query-keys';

/** Lista de la bandeja; se pide solo cuando el panel está abierto. */
export const useNotifications = (query: NotificationsQuery, enabled: boolean) =>
  useQuery({
    queryKey: notificationsQueryKeys.list(query),
    queryFn: ({ signal }) => notificationsApi.list(query, signal),
    enabled,
  });
