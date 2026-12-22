import type { Permission } from '@shared/lib';
import type { StatusTone, TrendDirection } from '@shared/ui';

export interface Metric {
  value: number;
  /** Variación porcentual frente al periodo anterior. */
  change?: number;
}

export interface DashboardMetrics {
  activeUsers: Metric;
  availableApplications: Metric;
  activeProjects: Metric;
  aiAgents: Metric;
}

export const ACTIVITY_PERIODS = [7, 30, 90] as const;
export type ActivityPeriod = (typeof ACTIVITY_PERIODS)[number];

export interface ActivityPoint {
  /** `YYYY-MM-DD` */
  date: string;
  value: number;
}

export type ActivityType = 'user' | 'application' | 'security' | 'system';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  /** ISO 8601 */
  occurredAt: string;
  status: { label: string; tone: StatusTone };
  /** Enlace interno relacionado; solo se muestra a quien puede abrirlo. */
  action?: { label: string; to: string; permission?: Permission };
}

export function getTrendDirection(change: number): TrendDirection {
  if (change === 0) return 'neutral';
  return change > 0 ? 'up' : 'down';
}
