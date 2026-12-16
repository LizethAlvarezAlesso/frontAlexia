import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import type { AppRouteHandle } from '@shared/lib';
import { MODULE_PERMISSIONS } from './constants';

const ModulesPage = lazy(() => import('./pages/ModulesPage'));
const ModuleRouteFallback = lazy(() => import('./pages/ModuleRouteFallback'));

/** La ruta coincide con la del catálogo (`admin.modules` → `/admin/modules`). */
export const modulesRoutes: RouteObject[] = [
  {
    path: 'admin/modules',
    element: <ModulesPage />,
    handle: { title: 'Módulos', permissions: [MODULE_PERMISSIONS.read] } satisfies AppRouteHandle,
  },
];

/** Va al final de las rutas del layout: atiende los módulos del catálogo sin pantalla propia. */
export const moduleFallbackRoute: RouteObject = { path: '*', element: <ModuleRouteFallback /> };
