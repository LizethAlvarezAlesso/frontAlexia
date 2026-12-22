import type { Permission } from './permissions';

/**
 * Datos que cada ruta declara en `handle`. El layout los usa para las migas de pan,
 * el título del documento y la autorización, sin conocer las features.
 */
export interface AppRouteHandle {
  title: string;
  /** Permisos necesarios para abrir la ruta. */
  permissions?: readonly Permission[];
}

export function isAppRouteHandle(handle: unknown): handle is AppRouteHandle {
  return typeof handle === 'object' && handle !== null && 'title' in handle && typeof handle.title === 'string';
}
