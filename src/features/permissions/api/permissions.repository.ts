import type { ExceptionEffect, PermissionItem, RoleMatrix, UserAccess, UserOption } from '../types';

export interface PermissionInput {
  moduleId: number;
  action: string;
  name: string;
  description: string | null;
}

export type PermissionChanges = Partial<Pick<PermissionInput, 'name' | 'description'> & { isActive: boolean }>;

export interface ExceptionInput {
  effect: ExceptionEffect;
  reason: string;
  /** ISO 8601; `null` = sin vencimiento. */
  validUntil: string | null;
}

export interface PermissionsRepository {
  /** Catálogo completo, en orden de módulo y con `access` primero. */
  list(signal?: AbortSignal): Promise<PermissionItem[]>;
  create(input: PermissionInput): Promise<PermissionItem>;
  update(id: number, changes: PermissionChanges): Promise<PermissionItem>;
  remove(id: number): Promise<void>;

  roleMatrix(signal?: AbortSignal): Promise<RoleMatrix>;
  /** El conjunto completo de permisos del rol (las reglas son las de Roles). */
  setRolePermissions(roleId: number, permissionIds: number[]): Promise<void>;
  /** Permisos que quien tiene sesión puede poner en un rol (los que él mismo tiene). */
  grantablePermissionIds(signal?: AbortSignal): Promise<number[]>;

  searchUsers(search: string, signal?: AbortSignal): Promise<UserOption[]>;
  userAccess(userId: number, signal?: AbortSignal): Promise<UserAccess>;
  setUserRoles(userId: number, roleIds: number[]): Promise<UserAccess>;
  setException(userId: number, permissionId: number, input: ExceptionInput): Promise<UserAccess>;
  removeException(userId: number, permissionId: number): Promise<UserAccess>;
}
