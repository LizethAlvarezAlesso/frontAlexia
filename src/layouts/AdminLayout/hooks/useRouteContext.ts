import { useMatches } from 'react-router';
import { usePermissions } from '@features/auth';
import { isAppRouteHandle } from '@shared/lib';
import type { BreadcrumbItem } from '@shared/ui';

const HOME: BreadcrumbItem = { label: 'Inicio', to: '/dashboard' };

/** Título, migas de pan y acceso de la página actual, según el `handle` de sus rutas. */
export function useRouteContext() {
  const matches = useMatches();
  const { can } = usePermissions();

  const pages = matches.flatMap(({ handle, pathname }) => (isAppRouteHandle(handle) ? [{ ...handle, pathname }] : []));
  const trail = pages.map(({ title, pathname }): BreadcrumbItem => ({ label: title, to: pathname }));

  return {
    title: pages.at(-1)?.title,
    breadcrumbs: trail[0]?.to === HOME.to ? trail : [HOME, ...trail],
    isAllowed: pages.every(({ permissions }) => can(permissions)),
  };
}
