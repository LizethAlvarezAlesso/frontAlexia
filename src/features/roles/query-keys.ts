import type { RolesQuery } from './api/roles.repository';

export const rolesQueryKeys = {
  all: ['roles'] as const,
  lists: () => [...rolesQueryKeys.all, 'list'] as const,
  list: (query: RolesQuery) => [...rolesQueryKeys.lists(), query] as const,
  details: () => [...rolesQueryKeys.all, 'detail'] as const,
  detail: (id: number) => [...rolesQueryKeys.details(), id] as const,
  /** Depende de los permisos de quien pregunta: se limpia con la sesión. */
  permissionCatalog: (userId: number) => [...rolesQueryKeys.all, 'permission-catalog', userId] as const,
};
