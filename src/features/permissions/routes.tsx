import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import type { AppRouteHandle } from '@shared/lib';
import { PERMISSION_PERMISSIONS } from './constants';

const PermissionsPage = lazy(() => import('./pages/PermissionsPage'));

/** La ruta coincide con la del catálogo de módulos (`admin.permissions` → `/admin/permissions`). */
export const permissionsRoutes: RouteObject[] = [
  {
    path: 'admin/permissions',
    element: <PermissionsPage />,
    handle: { title: 'Permisos', permissions: [PERMISSION_PERMISSIONS.read] } satisfies AppRouteHandle,
  },
];
