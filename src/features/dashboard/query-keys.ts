import type { ActivityPeriod } from './types';

export const dashboardQueryKeys = {
  all: ['dashboard'] as const,
  metrics: () => [...dashboardQueryKeys.all, 'metrics'] as const,
  activity: (period: ActivityPeriod) => [...dashboardQueryKeys.all, 'activity', period] as const,
  recentActivity: () => [...dashboardQueryKeys.all, 'recent-activity'] as const,
};
