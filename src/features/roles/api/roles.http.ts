import { httpClient, type ApiRequestBody, type ApiResponseBody } from '@shared/api';
import type { PermissionOption, Role, RoleDetail } from '../types';
import type { RolesQuery, RolesRepository } from './roles.repository';

/** Contrato OpenAPI de backAlexia: `/api/v1/roles` (admin.roles.read / admin.roles.manage). */
type RoleListDto = ApiResponseBody<'/api/v1/roles', 'get'>;
type RoleDetailDto = ApiResponseBody<'/api/v1/roles/{id}', 'get'>;
type CatalogDto = ApiResponseBody<'/api/v1/roles/permission-catalog', 'get'>;
type CreateRoleDto = ApiRequestBody<'/api/v1/roles', 'post'>;
type UpdateRoleDto = ApiRequestBody<'/api/v1/roles/{id}', 'patch'>;

const toRole = (dto: RoleListDto['items'][number]): Role => ({ ...dto });
const toDetail = (dto: RoleDetailDto): RoleDetail => ({ ...dto });
const toOption = (dto: CatalogDto['items'][number]): PermissionOption => ({ ...dto });

function toParams({ page, pageSize, search, filters }: RolesQuery) {
  const status = filters.find((filter) => filter.columnId === 'status')?.value;
  return {
    page,
    pageSize,
    search: search.trim() || undefined,
    status: status === 'active' ? 'ACTIVE' : status === 'inactive' ? 'INACTIVE' : undefined,
  };
}

const path = (id: string) => `/roles/${encodeURIComponent(id)}`;

export const rolesHttp: RolesRepository = {
  async list(query, signal) {
    const result = await httpClient.get<RoleListDto>('/roles', toParams(query), { signal });
    return { items: result.items.map(toRole), total: result.total };
  },
  get: async (id, signal) => toDetail(await httpClient.get<RoleDetailDto>(path(id), undefined, { signal })),
  async permissionCatalog(signal) {
    const result = await httpClient.get<CatalogDto>('/roles/permission-catalog', undefined, { signal });
    return result.items.map(toOption);
  },
  async create(input) {
    const body: CreateRoleDto = input;
    return toDetail(await httpClient.post<RoleDetailDto>('/roles', body));
  },
  async update(id, changes) {
    const body: UpdateRoleDto = changes;
    return toDetail(await httpClient.patch<RoleDetailDto>(path(id), body));
  },
  remove: (id) => httpClient.delete(path(id)),
};
