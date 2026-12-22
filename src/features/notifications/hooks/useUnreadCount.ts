import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '../api/notifications.api';
import { UNREAD_POLL_INTERVAL_MS } from '../constants';
import { notificationsQueryKeys } from '../query-keys';

/** Contador de la campana: se consulta periódicamente mientras la pestaña está visible. */
export const useUnreadCount = (enabled: boolean) =>
  useQuery({
    queryKey: notificationsQueryKeys.unreadCount(),
    queryFn: ({ signal }) => notificationsApi.unreadCount(signal),
    enabled,
    refetchInterval: UNREAD_POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
