import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '../api/notifications.api';
import { notificationsQueryKeys } from '../query-keys';

export function useSetNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, read }: { id: number; read: boolean }) => notificationsApi.setRead(id, read),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all }),
  });
}
