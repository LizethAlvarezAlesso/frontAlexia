import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '../api/notifications.api';
import { notificationsQueryKeys } from '../query-keys';

export function useMarkAllAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all }),
  });
}
