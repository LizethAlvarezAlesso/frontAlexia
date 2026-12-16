import type { Paginated } from '@shared/api';
import type { TableQueryParams } from '@shared/ui';
import type { OrganizationUser } from '../types';

export interface UsersQuery extends TableQueryParams {
  search: string;
}

/** Solo lectura: el backend aún no publica cómo crear o editar usuarios. */
export interface UsersRepository {
  list(query: UsersQuery): Promise<Paginated<OrganizationUser>>;
}
