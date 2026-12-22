import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import type { AppRouteHandle } from '@shared/lib';

// Carga diferida: el código de la feature solo se descarga al visitar la ruta.
const ClientsPage = lazy(() => import('./pages/ClientsPage'));

export const clientsRoutes: RouteObject[] = [
  {
    path: 'clients',
    element: <ClientsPage />,
    handle: { title: 'Clientes', permissions: ['clients:read'] } satisfies AppRouteHandle,
  },
  // Compatibilidad con la ruta anterior.
  { path: 'clientes', element: <Navigate to="/clients" replace /> },
];
