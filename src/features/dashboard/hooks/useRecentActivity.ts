import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboard.api';
import { dashboardQueryKeys } from '../query-keys';

export const useRecentActivity = () =>
  useQuery({ queryKey: dashboardQueryKeys.recentActivity(), queryFn: () => dashboardApi.getRecentActivity() });
