import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '../api/notifications.api';
import { notificationsQueryKeys } from '../query-keys';

export const useNotifications = () =>
  useQuery({ queryKey: notificationsQueryKeys.lists(), queryFn: () => notificationsApi.list() });
