import { Navigate, type RouteObject } from 'react-router';
import { ModuleErrorFallback } from '@layouts/AdminLayout';
import { applicationsRoutes } from '@features/applications';
import { authRoutes } from '@features/auth';
import { clientsRoutes } from '@features/clients';
import { dashboardRoutes } from '@features/dashboard';
import { moduleFallbackRoute, modulesRoutes } from '@features/modules';
import { permissionsRoutes } from '@features/permissions';
import { rolesRoutes } from '@features/roles';
import { securityGroupsRoutes } from '@features/security-groups';
import { usersRoutes } from '@features/users';
import { NotFoundPage } from '@shared/ui';
import { BrandThemeScope } from '../theme';
import { AdminShell } from './AdminShell';
import { PrivateRoute } from './PrivateRoute';
import { RootErrorFallback } from './RootErrorFallback';

/**
 * Cada feature exporta sus propias rutas; aquí solo se ensamblan.
 * Para agregar un módulo nuevo: crea features/<modulo>/routes.tsx,
 * expórtalo en su index.ts y agrégalo a la lista de abajo.
 */
export const appRoutes: RouteObject[] = [
  {
    // Última red: errores en el login o en el propio layout.
    errorElement: <RootErrorFallback />,
    children: [
      // El login conserva la identidad Alexia aunque la interfaz use otra paleta.
      { element: <BrandThemeScope />, children: authRoutes },
      {
        element: <PrivateRoute />,
        children: [
          {
            element: <AdminShell />,
            children: [
              {
                // Si una página falla, el error se muestra dentro del layout.
                errorElement: <ModuleErrorFallback />,
                children: [
                  { index: true, element: <Navigate to="/dashboard" replace /> },
                  ...dashboardRoutes,
                  ...applicationsRoutes,
                  ...clientsRoutes,
                  ...usersRoutes,
                  ...modulesRoutes,
                  ...rolesRoutes,
                  ...permissionsRoutes,
                  ...securityGroupsRoutes,
                  // Módulos del catálogo que aún no tienen pantalla: siempre al final.
                  moduleFallbackRoute,
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
