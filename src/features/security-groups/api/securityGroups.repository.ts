import type { Paginated } from '@shared/api';
import type { TableQueryParams } from '@shared/ui';
import type {
  CatalogOptions,
  CustomRole,
  ExceptionEffect,
  GroupAdmin,
  GroupAuditEntry,
  GroupCatalog,
  GroupMember,
  MemberAccess,
  MemberPermissionState,
  SecurityGroup,
  UserCandidate,
} from '../types';

export interface GroupsQuery extends TableQueryParams {
  search: string;
}

export interface PeopleQuery {
  page: number;
  pageSize: number;
  search: string;
}

export interface GroupInput {
  code: string;
  name: string;
  description: string | null;
}

/** El código no cambia después de crear el grupo. */
export interface GroupChanges {
  name?: string;
  description?: string | null;
  isActive?: boolean;
}

export interface CatalogInput {
  /** Roles globales autorizados. Los roles personalizados del grupo siempre quedan. */
  roleIds: number[];
  permissionIds: number[];
}

/** Cuenta nueva que nace como integrante del grupo (contraseña temporal). */
export interface NewMemberAccountInput {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  temporaryPassword: string;
}

export interface CustomRoleInput {
  /** Parte local del código: el backend le antepone el código del grupo. */
  code: string;
  name: string;
  description: string | null;
  permissionIds: number[];
}

export interface CustomRoleChanges {
  name?: string;
  description?: string | null;
  isActive?: boolean;
  permissionIds?: number[];
}

export interface ExceptionInput {
  effect: ExceptionEffect;
  reason: string;
  /** ISO 8601 o `null` para que no venza. */
  validUntil: string | null;
}

/** Contrato de la feature con su origen de datos. Ningún método decide permisos: lo hace el backend. */
export interface SecurityGroupsRepository {
  list(query: GroupsQuery, signal?: AbortSignal): Promise<Paginated<SecurityGroup>>;
  get(groupId: number, signal?: AbortSignal): Promise<SecurityGroup>;
  create(input: GroupInput): Promise<SecurityGroup>;
  update(groupId: number, changes: GroupChanges): Promise<SecurityGroup>;

  catalog(groupId: number, signal?: AbortSignal): Promise<GroupCatalog>;
  catalogOptions(signal?: AbortSignal): Promise<CatalogOptions>;
  setCatalog(groupId: number, input: CatalogInput): Promise<void>;

  members(groupId: number, query: PeopleQuery, signal?: AbortSignal): Promise<Paginated<GroupMember>>;
  addMember(groupId: number, userId: number): Promise<void>;
  removeMember(groupId: number, userId: number): Promise<void>;
  /** TI o un administrador delegado del grupo. Devuelve el id de la cuenta creada. */
  createMemberAccount(groupId: number, input: NewMemberAccountInput): Promise<{ userId: number }>;
  /** Directorio global de personas (requiere `users:read`). */
  searchUsers(search: string, signal?: AbortSignal): Promise<UserCandidate[]>;

  admins(groupId: number, query: PeopleQuery, signal?: AbortSignal): Promise<Paginated<GroupAdmin>>;
  setAdmin(groupId: number, userId: number, validUntil: string | null): Promise<void>;
  removeAdmin(groupId: number, userId: number): Promise<void>;

  customRoles(groupId: number, signal?: AbortSignal): Promise<CustomRole[]>;
  createCustomRole(groupId: number, input: CustomRoleInput): Promise<CustomRole>;
  updateCustomRole(groupId: number, roleId: number, changes: CustomRoleChanges): Promise<CustomRole>;

  memberAccess(groupId: number, userId: number, signal?: AbortSignal): Promise<MemberAccess>;
  memberPermissions(groupId: number, userId: number, signal?: AbortSignal): Promise<MemberPermissionState[]>;
  setMemberRoles(groupId: number, userId: number, roleIds: number[]): Promise<void>;
  setMemberException(groupId: number, userId: number, permissionId: number, input: ExceptionInput): Promise<void>;
  removeMemberException(groupId: number, userId: number, permissionId: number): Promise<void>;

  audit(groupId: number, query: { page: number; pageSize: number }, signal?: AbortSignal): Promise<Paginated<GroupAuditEntry>>;
}
