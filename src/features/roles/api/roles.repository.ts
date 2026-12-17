import type { Paginated } from '@shared/api';
import type { TableQueryParams } from '@shared/ui';
import type { PermissionOption, Role, RoleDetail } from '../types';

export interface RolesQuery extends TableQueryParams {
  search: string;
}

export interface RoleInput {
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  permissionIds: number[];
}

/** El código no cambia después de crear el rol. */
export type RoleChanges = Partial<Omit<RoleInput, 'code'>>;

export interface RolesRepository {
  list(query: RolesQuery, signal?: AbortSignal): Promise<Paginated<Role>>;
  get(id: number, signal?: AbortSignal): Promise<RoleDetail>;
  /** Permisos que se pueden poner en un rol, marcados según los de la persona con sesión. */
  permissionCatalog(signal?: AbortSignal): Promise<PermissionOption[]>;
  create(input: RoleInput): Promise<RoleDetail>;
  update(id: number, changes: RoleChanges): Promise<RoleDetail>;
  remove(id: number): Promise<void>;
}
