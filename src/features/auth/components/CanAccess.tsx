import type { ReactNode } from 'react';
import type { Permission } from '@shared/lib';
import { usePermissions } from '../hooks/usePermissions';

interface CanAccessProps {
  /** Con varios permisos, se exigen todos. */
  permission: Permission | readonly Permission[] | undefined;
  /** Qué mostrar sin acceso. Por defecto, nada. */
  fallback?: ReactNode;
  children: ReactNode;
}

/** Muestra su contenido solo con los permisos indicados. No sustituye la autorización del backend. */
export function CanAccess({ permission, fallback = null, children }: CanAccessProps) {
  const { can } = usePermissions();
  return can(permission) ? children : fallback;
}
