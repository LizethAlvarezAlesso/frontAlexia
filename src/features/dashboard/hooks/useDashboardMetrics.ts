import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboard.api';
import { dashboardQueryKeys } from '../query-keys';

export const useDashboardMetrics = () =>
  useQuery({ queryKey: dashboardQueryKeys.metrics(), queryFn: () => dashboardApi.getMetrics() });
