import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import type { AppRouteHandle } from '@shared/lib';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));

export const dashboardRoutes: RouteObject[] = [
  { path: 'dashboard', element: <DashboardPage />, handle: { title: 'Inicio' } satisfies AppRouteHandle },
];
