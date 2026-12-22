import type { StatusTone } from '@shared/ui';

/** Mismas reglas que el backend (él es quien valida). */
export const ACTION_PATTERN = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;
export const ACTION_MAX_LENGTH = 40;
export const PERMISSION_NAME_MAX_LENGTH = 80;
export const PERMISSION_DESCRIPTION_MAX_LENGTH = 300;
export const REASON_MIN_LENGTH = 3;
export const REASON_MAX_LENGTH = 300;
/** Se crea junto con el módulo; no se da de alta a mano. */
export const ACCESS_ACTION = 'access';

/** Permisos de esta pantalla (`admin.permissions.*` y `admin.roles.*` en el backend). */
export const PERMISSION_PERMISSIONS = {
  read: 'permissions:read',
  manage: 'permissions:manage',
  /** Excepciones por persona. */
  assign: 'permissions:assign',
  /** Cambiar los permisos de un rol. */
  manageRoles: 'roles:manage',
  /** Consultar roles y qué permisos se pueden poner en ellos. */
  readRoles: 'roles:read',
  /** Dar roles a las personas. */
  assignRoles: 'roles:assign',
} as const;

export type AccessSource = 'denied' | 'allowed' | 'role' | 'none';

export const ACCESS_SOURCES: Record<AccessSource, { label: string; tone: StatusTone }> = {
  denied: { label: 'Denegado por excepción', tone: 'error' },
  allowed: { label: 'Permitido por excepción', tone: 'info' },
  role: { label: 'Por rol', tone: 'success' },
  none: { label: 'Sin acceso', tone: 'neutral' },
};
