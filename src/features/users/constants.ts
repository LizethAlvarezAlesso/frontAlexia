import type { StatusTone } from '@shared/ui';
import type { ManageableUserStatus, UserStatus } from './types';

/**
 * Permisos del módulo Usuarios, uno por acción de la pantalla. El backend los define como
 * `admin.users.<acción>` (catálogo de Permisos) y el front los recibe como `users:<acción>`.
 * Ocultar o deshabilitar un botón no es seguridad: el backend vuelve a autorizar cada petición.
 */
export const USER_PERMISSIONS = {
  /** `admin.users.access` — ver el módulo en el menú. */
  access: 'users:access',
  /** `admin.users.read` — abrir la pantalla y consultar la lista. */
  read: 'users:read',
  /** `admin.users.create` — botón «Nuevo usuario». */
  create: 'users:create',
  /** `admin.users.update` — acciones «Editar usuario» y «Asignar contraseña temporal». */
  update: 'users:update',
  /** `admin.users.suspend` — acciones «Suspender», «Desactivar» y «Reactivar». */
  suspend: 'users:suspend',
  /** `admin.users.revoke_sessions` — acción «Cerrar sesiones». */
  revokeSessions: 'users:revoke_sessions',
  /** `admin.users.delete` — acción «Eliminar usuario» (baja lógica: estado DELETED). */
  delete: 'users:delete',
  /** `admin.roles.assign` — campo «Roles» del alta (además se necesita `roles:read` para listarlos). */
  assignRoles: 'roles:assign',
  /**
   * `admin.permissions.read` — leer los roles actuales de una persona para editarlos
   * (`GET /permissions/users/{id}`). Junto con `assignRoles` habilita «Roles» al editar.
   */
  readAccess: 'permissions:read',
} as const;

export const USER_STATUSES: Record<UserStatus, { label: string; tone: StatusTone }> = {
  active: { label: 'Activo', tone: 'success' },
  pending: { label: 'Pendiente', tone: 'warning' },
  suspended: { label: 'Suspendido', tone: 'error' },
  inactive: { label: 'Inactivo', tone: 'neutral' },
  deleted: { label: 'Eliminado', tone: 'neutral' },
};

/** Estados por los que se puede filtrar la lista (los eliminados nunca se listan). */
export const LISTED_USER_STATUSES: readonly UserStatus[] = ['active', 'pending', 'suspended', 'inactive'];

/** Acción de estado → texto del botón y del aviso. Mismos verbos en ambos. */
export const STATUS_ACTIONS: Record<ManageableUserStatus, { label: string; done: string }> = {
  active: { label: 'Reactivar', done: 'Usuario reactivado' },
  suspended: { label: 'Suspender', done: 'Usuario suspendido' },
  inactive: { label: 'Desactivar', done: 'Usuario desactivado' },
};

/** Límites del backend (`auth.users`). */
export const USER_NAME_MAX_LENGTH = 100;
export const USER_EMAIL_MAX_LENGTH = 254;
export const USERNAME_PATTERN = /^[a-z0-9._-]{3,64}$/;
export const TEMPORARY_PASSWORD_MIN_LENGTH = 12;
export const TEMPORARY_PASSWORD_MAX_LENGTH = 128;
