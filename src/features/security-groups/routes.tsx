import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import type { AppRouteHandle } from '@shared/lib';
import { SECURITY_GROUP_PERMISSIONS } from './constants';

const SecurityGroupsPage = lazy(() => import('./pages/SecurityGroupsPage'));
const SecurityGroupDetailPage = lazy(() => import('./pages/SecurityGroupDetailPage'));

/**
 * La ruta coincide con la del catálogo (`admin.security_groups` → `/admin/security-groups`). Se pide
 * `access` (no `read`): un administrador delegado entra para ver solo los grupos que administra.
 */
const handle = { title: 'Grupos de seguridad', permissions: [SECURITY_GROUP_PERMISSIONS.access] } satisfies AppRouteHandle;

export const securityGroupsRoutes: RouteObject[] = [
  { path: 'admin/security-groups', element: <SecurityGroupsPage />, handle },
  { path: 'admin/security-groups/:groupId', element: <SecurityGroupDetailPage />, handle },
];
