import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { DashboardLayout } from '@layouts/DashboardLayout';
import { authRoutes } from '@features/auth';
import { dashboardRoutes } from '@features/dashboard';
import { clientesRoutes } from '@features/clientes';
import { NotFoundPage } from '@shared/ui';
import { PrivateRoute } from './PrivateRoute';

/**
 * Cada feature exporta sus propias rutas; aquí solo se ensamblan.
 * Para agregar un módulo nuevo: crea features/<modulo>/routes.tsx,
 * expórtalo en su index.ts y agrégalo a la lista de abajo.
 */
const router = createBrowserRouter([
  ...authRoutes,
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          ...dashboardRoutes,
          ...clientesRoutes,
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
