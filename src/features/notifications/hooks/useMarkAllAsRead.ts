import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '../api/notifications.api';
import { notificationsQueryKeys } from '../query-keys';
import type { AppNotification } from '../types';

export function useMarkAllAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSuccess: () =>
      queryClient.setQueryData<AppNotification[]>(notificationsQueryKeys.lists(), (current) =>
        current?.map((notification) => ({ ...notification, read: true })),
      ),
  });
}
