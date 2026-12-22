import type { Paginated } from '@shared/api';
import type { TableQueryParams } from '@shared/ui';
import type { ManageableUserStatus, NewUserInput, OrganizationUser, UserFields, UserRoleAccess } from '../types';

export interface UsersQuery extends TableQueryParams {
  search: string;
}

/**
 * Administración de usuarios (`/api/v1/users`). Cada operación exige su permiso en el backend,
 * que además impide actuar sobre la propia cuenta o sobre alguien con más acceso.
 */
export interface UsersRepository {
  list(query: UsersQuery): Promise<Paginated<OrganizationUser>>;
  create(input: NewUserInput): Promise<OrganizationUser>;
  update(id: number, changes: Partial<UserFields>): Promise<OrganizationUser>;
  setStatus(id: number, status: ManageableUserStatus): Promise<OrganizationUser>;
  /** Asigna una contraseña temporal: la persona la cambia al entrar y sus sesiones se cierran. */
  resetPassword(id: number, temporaryPassword: string): Promise<OrganizationUser>;
  /** Devuelve cuántas sesiones se cerraron. */
  revokeSessions(id: number): Promise<number>;
  /** Baja lógica: el registro queda con estado DELETED y deja de listarse. */
  remove(id: number): Promise<void>;
  /** Roles de la persona y cuáles puede cambiar quien edita (requiere `permissions:read`). */
  roleAccess(id: number, signal?: AbortSignal): Promise<UserRoleAccess>;
  /** Reemplaza el conjunto completo de roles (requiere `roles:assign`). */
  setRoles(id: number, roleIds: number[]): Promise<void>;
}
