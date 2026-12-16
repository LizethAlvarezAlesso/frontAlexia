import { useCallback } from 'react';
import { hasPermissions, type Permission } from '@shared/lib';
import { useSession } from './useSession';

const NO_PERMISSIONS: Permission[] = [];

/**
 * Permisos del usuario en sesión. Se niega por defecto.
 * Solo decide qué mostrar: la autorización real la aplica el backend en cada petición.
 */
export function usePermissions() {
  const { data: user } = useSession();
  const permissions = user?.permissions ?? NO_PERMISSIONS;

  /** `true` si el usuario tiene TODOS los permisos indicados. */
  const can = useCallback(
    (required?: Permission | readonly Permission[]) =>
      hasPermissions(permissions, typeof required === 'string' ? [required] : required),
    [permissions],
  );

  return { permissions, can };
}
