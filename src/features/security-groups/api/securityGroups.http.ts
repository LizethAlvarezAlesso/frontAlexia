import { httpClient, type ApiRequestBody, type ApiResponseBody } from '@shared/api';
import type { GroupsQuery, SecurityGroupsRepository } from './securityGroups.repository';

/** Contrato OpenAPI de backAlexia: `/api/v1/security-groups` (ADR-015). */
type GroupListDto = ApiResponseBody<'/api/v1/security-groups', 'get'>;
type GroupDto = ApiResponseBody<'/api/v1/security-groups/{groupId}', 'get'>;
type CreateGroupDto = ApiRequestBody<'/api/v1/security-groups', 'post'>;
type UpdateGroupDto = ApiRequestBody<'/api/v1/security-groups/{groupId}', 'patch'>;
type CatalogDto = ApiResponseBody<'/api/v1/security-groups/{groupId}/catalog', 'get'>;
type CatalogOptionsDto = ApiResponseBody<'/api/v1/security-groups/catalog-options', 'get'>;
type SetCatalogDto = ApiRequestBody<'/api/v1/security-groups/{groupId}/catalog', 'put'>;
type MembersDto = ApiResponseBody<'/api/v1/security-groups/{groupId}/members', 'get'>;
type AdminsDto = ApiResponseBody<'/api/v1/security-groups/{groupId}/admins', 'get'>;
type SetAdminDto = ApiRequestBody<'/api/v1/security-groups/{groupId}/admins/{userId}', 'put'>;
type CustomRolesDto = ApiResponseBody<'/api/v1/security-groups/{groupId}/roles', 'get'>;
type CustomRoleDto = ApiResponseBody<'/api/v1/security-groups/{groupId}/roles', 'post'>;
type CreateCustomRoleDto = ApiRequestBody<'/api/v1/security-groups/{groupId}/roles', 'post'>;
type UpdateCustomRoleDto = ApiRequestBody<'/api/v1/security-groups/{groupId}/roles/{roleId}', 'patch'>;
type AccessDto = ApiResponseBody<'/api/v1/security-groups/{groupId}/members/{userId}/access', 'get'>;
type StatesDto = ApiResponseBody<'/api/v1/security-groups/{groupId}/members/{userId}/permissions', 'get'>;
type SetRolesDto = ApiRequestBody<'/api/v1/security-groups/{groupId}/members/{userId}/roles', 'put'>;
type SetExceptionDto = ApiRequestBody<
  '/api/v1/security-groups/{groupId}/members/{userId}/exceptions/{permissionId}',
  'put'
>;
type AuditDto = ApiResponseBody<'/api/v1/security-groups/{groupId}/audit', 'get'>;
type UsersDto = ApiResponseBody<'/api/v1/users', 'get'>;

/** Columnas de la tabla que el backend sabe ordenar. */
const SORT_FIELDS: Record<string, 'name' | 'code' | 'memberCount' | 'adminCount' | 'createdAt' | 'status'> = {
  name: 'name',
  code: 'code',
  memberCount: 'memberCount',
  adminCount: 'adminCount',
  createdAt: 'createdAt',
  status: 'status',
};

function toListParams({ page, pageSize, search, filters, sorting }: GroupsQuery) {
  const status = filters.find((filter) => filter.columnId === 'status')?.value;
  const sort = sorting[0];
  const field = sort ? SORT_FIELDS[sort.columnId] : undefined;
  return {
    page,
    pageSize,
    search: search.trim() || undefined,
    status: status === 'active' ? 'ACTIVE' : status === 'inactive' ? 'INACTIVE' : undefined,
    sort: field,
    order: field && sort ? sort.direction : undefined,
  };
}

const group = (groupId: number) => `/security-groups/${encodeURIComponent(groupId)}`;
const member = (groupId: number, userId: number) => `${group(groupId)}/members/${encodeURIComponent(userId)}`;

export const securityGroupsHttp: SecurityGroupsRepository = {
  async list(query, signal) {
    const result = await httpClient.get<GroupListDto>('/security-groups', toListParams(query), { signal });
    return { items: result.items.map((item) => ({ ...item })), total: result.total };
  },
  get: async (groupId, signal) => ({ ...(await httpClient.get<GroupDto>(group(groupId), undefined, { signal })) }),
  async create(input) {
    const body: CreateGroupDto = input;
    return { ...(await httpClient.post<GroupDto>('/security-groups', body)) };
  },
  async update(groupId, changes) {
    const body: UpdateGroupDto = changes;
    return { ...(await httpClient.patch<GroupDto>(group(groupId), body)) };
  },

  async catalog(groupId, signal) {
    const result = await httpClient.get<CatalogDto>(`${group(groupId)}/catalog`, undefined, { signal });
    return { roles: result.roles.map((role) => ({ ...role })), permissions: result.permissions.map((p) => ({ ...p })) };
  },
  async catalogOptions(signal) {
    const result = await httpClient.get<CatalogOptionsDto>('/security-groups/catalog-options', undefined, { signal });
    return { roles: result.roles.map((role) => ({ ...role })), permissions: result.permissions.map((p) => ({ ...p })) };
  },
  async setCatalog(groupId, input) {
    const body: SetCatalogDto = input;
    await httpClient.put(`${group(groupId)}/catalog`, body);
  },

  async members(groupId, { page, pageSize, search }, signal) {
    const result = await httpClient.get<MembersDto>(
      `${group(groupId)}/members`,
      { page, pageSize, search: search.trim() || undefined },
      { signal },
    );
    return { items: result.items.map((item) => ({ ...item })), total: result.total };
  },
  addMember: (groupId, userId) => httpClient.put(member(groupId, userId)),
  removeMember: (groupId, userId) => httpClient.delete(member(groupId, userId)),
  async createMemberAccount(groupId, input) {
    const result = await httpClient.post<{ userId: number }>(`${group(groupId)}/members/new`, input);
    return { userId: result.userId };
  },
  async searchUsers(search, signal) {
    const result = await httpClient.get<UsersDto>(
      '/users',
      { page: 0, pageSize: 20, search: search.trim() || undefined, status: 'ACTIVE' },
      { signal },
    );
    return result.items.map((user) => ({
      id: user.id,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      username: user.username,
    }));
  },

  async admins(groupId, { page, pageSize, search }, signal) {
    const result = await httpClient.get<AdminsDto>(
      `${group(groupId)}/admins`,
      { page, pageSize, search: search.trim() || undefined },
      { signal },
    );
    return { items: result.items.map((item) => ({ ...item })), total: result.total };
  },
  async setAdmin(groupId, userId, validUntil) {
    const body: SetAdminDto = { validUntil };
    await httpClient.put(`${group(groupId)}/admins/${encodeURIComponent(userId)}`, body);
  },
  removeAdmin: (groupId, userId) => httpClient.delete(`${group(groupId)}/admins/${encodeURIComponent(userId)}`),

  async customRoles(groupId, signal) {
    const result = await httpClient.get<CustomRolesDto>(`${group(groupId)}/roles`, undefined, { signal });
    return result.items.map((role) => ({ ...role }));
  },
  async createCustomRole(groupId, input) {
    const body: CreateCustomRoleDto = input;
    return { ...(await httpClient.post<CustomRoleDto>(`${group(groupId)}/roles`, body)) };
  },
  async updateCustomRole(groupId, roleId, changes) {
    const body: UpdateCustomRoleDto = changes;
    return { ...(await httpClient.patch<CustomRoleDto>(`${group(groupId)}/roles/${encodeURIComponent(roleId)}`, body)) };
  },

  async memberAccess(groupId, userId, signal) {
    const result = await httpClient.get<AccessDto>(`${member(groupId, userId)}/access`, undefined, { signal });
    return {
      member: { ...result.member },
      roles: result.roles.map((role) => ({ ...role })),
      exceptions: result.exceptions.map((exception) => ({ ...exception })),
    };
  },
  async memberPermissions(groupId, userId, signal) {
    const result = await httpClient.get<StatesDto>(`${member(groupId, userId)}/permissions`, undefined, { signal });
    return result.items.map((item) => ({ ...item }));
  },
  async setMemberRoles(groupId, userId, roleIds) {
    const body: SetRolesDto = { roleIds };
    await httpClient.put(`${member(groupId, userId)}/roles`, body);
  },
  async setMemberException(groupId, userId, permissionId, input) {
    const body: SetExceptionDto = input;
    await httpClient.put(`${member(groupId, userId)}/exceptions/${encodeURIComponent(permissionId)}`, body);
  },
  removeMemberException: (groupId, userId, permissionId) =>
    httpClient.delete(`${member(groupId, userId)}/exceptions/${encodeURIComponent(permissionId)}`),

  async audit(groupId, { page, pageSize }, signal) {
    const result = await httpClient.get<AuditDto>(`${group(groupId)}/audit`, { page, pageSize }, { signal });
    return { items: result.items.map((item) => ({ ...item })), total: result.total };
  },
};
