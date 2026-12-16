import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboard.api';
import { dashboardQueryKeys } from '../query-keys';
import type { ActivityPeriod } from '../types';

export const useActivity = (period: ActivityPeriod) =>
  useQuery({
    queryKey: dashboardQueryKeys.activity(period),
    queryFn: () => dashboardApi.getActivity(period),
    placeholderData: keepPreviousData, // la gráfica no desaparece al cambiar de periodo
  });
