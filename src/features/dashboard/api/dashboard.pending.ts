import { IntegrationPendingError } from '@shared/api';
import type { DashboardRepository } from './dashboard.repository';

/** El backend aún no publica estos endpoints. Reemplazar por dashboard.http.ts cuando existan. */
export const dashboardPending: DashboardRepository = {
  getMetrics: () => Promise.reject(new IntegrationPendingError('Indicadores')),
  getActivity: () => Promise.reject(new IntegrationPendingError('Actividad')),
  getRecentActivity: () => Promise.reject(new IntegrationPendingError('Actividad reciente')),
};
