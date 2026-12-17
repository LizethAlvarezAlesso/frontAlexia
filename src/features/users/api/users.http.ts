import { httpClient, type ApiResponseBody, type Paginated } from '@shared/api';
import type { ManageableUserStatus, OrganizationUser, UserRoleAccess, UserStatus } from '../types';
import type { UsersQuery, UsersRepository } from './users.repository';

/** Contrato OpenAPI de backAlexia (`/api/v1/users`). */
type UserListDto = ApiResponseBody<'/api/v1/users', 'get'>;
type UserDetailDto = ApiResponseBody<'/api/v1/users/{id}', 'get'>;
type UserDto = UserListDto['items'][number] | UserDetailDto;
type ApiStatus = UserDto['status'];
/** Acceso por persona del módulo de Permisos: de ahí salen sus roles. */
type AccessDto = ApiResponseBody<'/api/v1/permissions/users/{userId}', 'get'>;

function toRoleAccess({ editable, roles }: AccessDto): UserRoleAccess {
  const selectable = roles.filter((role) => role.isActive && role.grantable);
  const selectableIds = new Set(selectable.map((role) => role.id));
  return {
    editable,
    options: selectable.map(({ id, name }) => ({ id, name })),
    assignedIds: selectable.filter((role) => role.assigned).map((role) => role.id),
    locked: roles.filter((role) => role.assigned && !selectableIds.has(role.id)).map(({ id, name }) => ({ id, name })),
  };
}

const STATUS_FROM_API: Record<ApiStatus, UserStatus> = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  INACTIVE: 'inactive',
  DELETED: 'deleted',
};
const STATUS_TO_API = Object.fromEntries(
  Object.entries(STATUS_FROM_API).map(([api, ui]) => [ui, api]),
) as Record<UserStatus, ApiStatus>;
const MANAGEABLE_TO_API: Record<ManageableUserStatus, 'ACTIVE' | 'SUSPENDED' | 'INACTIVE'> = {
  active: 'ACTIVE',
  suspended: 'SUSPENDED',
  inactive: 'INACTIVE',
};

/** Columnas de la tabla que el backend sabe ordenar. */
const SORT_FIELDS: Record<string, 'name' | 'lastLoginAt'> = { name: 'name', lastAccessAt: 'lastLoginAt' };

const toUser = (dto: UserDto): OrganizationUser => ({
  id: dto.id,
  name: `${dto.firstName} ${dto.lastName}`.trim(),
  firstName: dto.firstName,
  lastName: dto.lastName,
  username: dto.username,
  email: dto.email,
  roles: dto.roles,
  status: STATUS_FROM_API[dto.status],
  lastAccessAt: dto.lastLoginAt,
});

function toParams({ page, pageSize, search, filters, sorting }: UsersQuery) {
  const status = filters.find((filter) => filter.columnId === 'status')?.value;
  const [sort] = sorting;
  const sortField = sort ? SORT_FIELDS[sort.columnId] : undefined;
  const apiStatus =
    typeof status === 'string' && status in STATUS_TO_API && status !== 'deleted'
      ? STATUS_TO_API[status as UserStatus]
      : undefined;
  return {
    page,
    pageSize,
    search: search.trim() || undefined,
    status: apiStatus,
    sort: sortField,
    order: sortField ? sort?.direction : undefined,
  };
}

const path = (id: number) => `/users/${encodeURIComponent(id)}`;

export const usersHttp: UsersRepository = {
  async list(query) {
    const result = await httpClient.get<UserListDto>('/users', toParams(query));
    return { items: result.items.map(toUser), total: result.total } satisfies Paginated<OrganizationUser>;
  },
  create: async (input) => toUser(await httpClient.post<UserDetailDto>('/users', input)),
  update: async (id, changes) => toUser(await httpClient.patch<UserDetailDto>(path(id), changes)),
  setStatus: async (id, status) =>
    toUser(await httpClient.put<UserDetailDto>(`${path(id)}/status`, { status: MANAGEABLE_TO_API[status] })),
  resetPassword: async (id, temporaryPassword) =>
    toUser(await httpClient.put<UserDetailDto>(`${path(id)}/password`, { temporaryPassword })),
  revokeSessions: async (id) =>
    (await httpClient.post<{ revoked: number }>(`${path(id)}/revoke-sessions`, undefined)).revoked,
  remove: (id) => httpClient.delete<void>(path(id)),
  roleAccess: async (id, signal) =>
    toRoleAccess(await httpClient.get<AccessDto>(`/permissions/users/${encodeURIComponent(id)}`, undefined, { signal })),
  setRoles: async (id, roleIds) => {
    await httpClient.put<unknown>(`/permissions/users/${encodeURIComponent(id)}/roles`, { roleIds });
  },
};
