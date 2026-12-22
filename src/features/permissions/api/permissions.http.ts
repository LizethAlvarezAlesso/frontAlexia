import { httpClient, type ApiRequestBody, type ApiResponseBody } from '@shared/api';
import type { PermissionItem, RoleMatrix, UserAccess, UserOption } from '../types';
import type { PermissionsRepository } from './permissions.repository';

/** Contrato OpenAPI de backAlexia: `/api/v1/permissions` y `/api/v1/roles/{id}`. */
type ListDto = ApiResponseBody<'/api/v1/permissions', 'get'>;
type PermissionDto = ApiResponseBody<'/api/v1/permissions/{id}', 'patch'>;
type CreateDto = ApiRequestBody<'/api/v1/permissions', 'post'>;
type UpdateDto = ApiRequestBody<'/api/v1/permissions/{id}', 'patch'>;
type MatrixDto = ApiResponseBody<'/api/v1/permissions/role-matrix', 'get'>;
type AccessDto = ApiResponseBody<'/api/v1/permissions/users/{userId}', 'get'>;
type ExceptionDto = ApiRequestBody<'/api/v1/permissions/users/{userId}/exceptions/{permissionId}', 'put'>;
type RolePatchDto = ApiRequestBody<'/api/v1/roles/{id}', 'patch'>;
type UsersDto = ApiResponseBody<'/api/v1/users', 'get'>;
type GrantableDto = ApiResponseBody<'/api/v1/roles/permission-catalog', 'get'>;

/** El catálogo es corto (decenas de permisos): se pide completo y la tabla filtra en el cliente. */
const CATALOG_PAGE_SIZE = 500;

const toItem = (dto: ListDto['items'][number]): PermissionItem => ({
  id: dto.id,
  code: dto.code,
  name: dto.name,
  action: dto.action,
  description: dto.description,
  isActive: dto.isActive,
  isSystem: dto.isSystem,
  moduleId: dto.moduleId,
  moduleCode: dto.moduleCode,
  moduleName: dto.moduleName,
  roleCount: dto.roleCount,
  exceptionCount: dto.exceptionCount,
  updatedAt: dto.updatedAt,
});
/** Respuesta de un alta o cambio: sin conteos, que se refrescan con la lista. */
const fromWrite = (dto: PermissionDto): PermissionItem => ({ ...toItem({ ...dto, roleCount: 0, exceptionCount: 0 }) });
const toMatrix = (dto: MatrixDto): RoleMatrix => ({ roles: dto.roles, grants: dto.grants });
const toAccess = (dto: AccessDto): UserAccess => dto;

const user = (userId: number) => `/permissions/users/${encodeURIComponent(userId)}`;
const exception = (userId: number, permissionId: number) =>
  `${user(userId)}/exceptions/${encodeURIComponent(permissionId)}`;
const permission = (id: number) => `/permissions/${encodeURIComponent(id)}`;

export const permissionsHttp: PermissionsRepository = {
  async list(signal) {
    const result = await httpClient.get<ListDto>('/permissions', { page: 0, pageSize: CATALOG_PAGE_SIZE }, { signal });
    return result.items.map(toItem);
  },
  async create(input) {
    const body: CreateDto = input;
    return fromWrite(await httpClient.post<PermissionDto>('/permissions', body));
  },
  async update(id, changes) {
    const body: UpdateDto = changes;
    return fromWrite(await httpClient.patch<PermissionDto>(permission(id), body));
  },
  remove: (id) => httpClient.delete(permission(id)),

  roleMatrix: async (signal) =>
    toMatrix(await httpClient.get<MatrixDto>('/permissions/role-matrix', undefined, { signal })),
  async setRolePermissions(roleId, permissionIds) {
    const body: RolePatchDto = { permissionIds };
    await httpClient.patch(`/roles/${encodeURIComponent(roleId)}`, body);
  },

  async grantablePermissionIds(signal) {
    const result = await httpClient.get<GrantableDto>('/roles/permission-catalog', undefined, { signal });
    return result.items.filter((item) => item.grantable).map((item) => item.id);
  },

  async searchUsers(search, signal) {
    const result = await httpClient.get<UsersDto>(
      '/users',
      { page: 0, pageSize: 10, search: search.trim() || undefined },
      { signal },
    );
    return result.items.map(
      (dto): UserOption => ({ id: dto.id, name: `${dto.firstName} ${dto.lastName}`.trim(), email: dto.email }),
    );
  },
  userAccess: async (userId, signal) => toAccess(await httpClient.get<AccessDto>(user(userId), undefined, { signal })),
  setUserRoles: async (userId, roleIds) => toAccess(await httpClient.put<AccessDto>(`${user(userId)}/roles`, { roleIds })),
  async setException(userId, permissionId, input) {
    const body: ExceptionDto = input;
    return toAccess(await httpClient.put<AccessDto>(exception(userId, permissionId), body));
  },
  removeException: async (userId, permissionId) =>
    toAccess(await httpClient.delete<AccessDto>(exception(userId, permissionId))),
};
