import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import type { AppRouteHandle } from '@shared/lib';

const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage'));

export const applicationsRoutes: RouteObject[] = [
  {
    path: 'applications',
    element: <ApplicationsPage />,
    handle: { title: 'Aplicaciones', permissions: ['applications:read'] } satisfies AppRouteHandle,
  },
];
