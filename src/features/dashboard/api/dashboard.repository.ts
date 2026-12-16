import type { ActivityItem, ActivityPeriod, ActivityPoint, DashboardMetrics } from '../types';

export interface DashboardRepository {
  getMetrics(): Promise<DashboardMetrics>;
  /** Eventos por día, del más antiguo al más reciente. */
  getActivity(period: ActivityPeriod): Promise<ActivityPoint[]>;
  getRecentActivity(): Promise<ActivityItem[]>;
}
