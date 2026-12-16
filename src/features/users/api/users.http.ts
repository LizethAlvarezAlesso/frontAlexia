import { httpClient, type ApiResponseBody, type Paginated } from '@shared/api';
import type { OrganizationUser, UserStatus } from '../types';
import type { UsersQuery, UsersRepository } from './users.repository';

/** `GET /api/v1/users` (contrato OpenAPI de backAlexia; requiere `admin.users.read`). */
type UserListDto = ApiResponseBody<'/api/v1/users', 'get'>;
type UserDto = UserListDto['items'][number];

const STATUS_FROM_API: Record<UserDto['status'], UserStatus> = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  INACTIVE: 'inactive',
};
const STATUS_TO_API = Object.fromEntries(
  Object.entries(STATUS_FROM_API).map(([api, ui]) => [ui, api]),
) as Record<UserStatus, UserDto['status']>;

/** Columnas de la tabla que el backend sabe ordenar. */
const SORT_FIELDS: Record<string, 'name' | 'lastLoginAt'> = { name: 'name', lastAccessAt: 'lastLoginAt' };

const toUser = (dto: UserDto): OrganizationUser => ({
  id: dto.id,
  name: `${dto.firstName} ${dto.lastName}`.trim(),
  email: dto.email,
  roles: dto.roles,
  status: STATUS_FROM_API[dto.status],
  lastAccessAt: dto.lastLoginAt,
});

function toParams({ page, pageSize, search, filters, sorting }: UsersQuery) {
  const status = filters.find((filter) => filter.columnId === 'status')?.value;
  const [sort] = sorting;
  const sortField = sort ? SORT_FIELDS[sort.columnId] : undefined;
  return {
    page,
    pageSize,
    search: search.trim() || undefined,
    status: typeof status === 'string' && status in STATUS_TO_API ? STATUS_TO_API[status as UserStatus] : undefined,
    sort: sortField,
    order: sortField ? sort?.direction : undefined,
  };
}

export const usersHttp: UsersRepository = {
  async list(query) {
    const result = await httpClient.get<UserListDto>('/users', toParams(query));
    return { items: result.items.map(toUser), total: result.total } satisfies Paginated<OrganizationUser>;
  },
};
