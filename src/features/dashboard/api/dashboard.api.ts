import { env } from '@shared/config';
import { dashboardMock } from './dashboard.mock';
import { dashboardPending } from './dashboard.pending';
import type { DashboardRepository } from './dashboard.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const dashboardApi: DashboardRepository = env.useMocks ? dashboardMock : dashboardPending;
