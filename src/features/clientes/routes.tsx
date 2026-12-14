import { lazy } from 'react';
import type { RouteObject } from 'react-router';

// Carga diferida: el código de la feature solo se descarga al visitar la ruta.
const ClientesListPage = lazy(() => import('./pages/ClientesListPage'));

export const clientesRoutes: RouteObject[] = [{ path: 'clientes', element: <ClientesListPage /> }];
