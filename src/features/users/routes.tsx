import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import type { AppRouteHandle } from '@shared/lib';
import { USER_PERMISSIONS } from './constants';

const UsersPage = lazy(() => import('./pages/UsersPage'));

export const usersRoutes: RouteObject[] = [
  {
    // La ruta coincide con la del catálogo de módulos (`admin.users` → `/admin/users`).
    path: 'admin/users',
    element: <UsersPage />,
    handle: { title: 'Usuarios', permissions: [USER_PERMISSIONS.read] } satisfies AppRouteHandle,
  },
  // Compatibilidad con la ruta anterior.
  { path: 'users', element: <Navigate to="/admin/users" replace /> },
];
