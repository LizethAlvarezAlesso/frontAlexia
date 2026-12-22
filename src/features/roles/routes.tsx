import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import type { AppRouteHandle } from '@shared/lib';
import { ROLE_PERMISSIONS } from './constants';

const RolesPage = lazy(() => import('./pages/RolesPage'));

/** La ruta coincide con la del catálogo de módulos (`admin.roles` → `/admin/roles`). */
export const rolesRoutes: RouteObject[] = [
  {
    path: 'admin/roles',
    element: <RolesPage />,
    handle: { title: 'Roles', permissions: [ROLE_PERMISSIONS.read] } satisfies AppRouteHandle,
  },
];
