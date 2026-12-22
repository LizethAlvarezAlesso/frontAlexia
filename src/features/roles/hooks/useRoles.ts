import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuth } from '@features/auth';
import { rolesApi } from '../api/roles.api';
import type { RolesQuery } from '../api/roles.repository';
import { rolesQueryKeys } from '../query-keys';

export const useRoles = (query: RolesQuery) =>
  useQuery({
    queryKey: rolesQueryKeys.list(query),
    queryFn: ({ signal }) => rolesApi.list(query, signal),
    placeholderData: keepPreviousData, // la tabla no parpadea al cambiar de página
  });

/** Todos los roles activos (el backend limita la página a 100). */
const ACTIVE_ROLES_QUERY: RolesQuery = {
  page: 0,
  pageSize: 100,
  search: '',
  filters: [{ columnId: 'status', type: 'select', operator: 'equals', value: 'active' }],
  sorting: [],
};

/**
 * Roles activos para asignarlos desde otra pantalla (p. ej., al crear un usuario). Requiere
 * `roles:read`; solo se pide mientras `enabled`. Comparte caché con la lista de roles.
 */
export const useActiveRoles = (enabled: boolean) =>
  useQuery({
    queryKey: rolesQueryKeys.list(ACTIVE_ROLES_QUERY),
    queryFn: ({ signal }) => rolesApi.list(ACTIVE_ROLES_QUERY, signal),
    select: (result) => result.items,
    enabled,
  });

/** Rol con sus permisos, para el formulario de edición. */
export const useRole = (id: number | undefined) =>
  useQuery({
    queryKey: rolesQueryKeys.detail(id ?? 0),
    queryFn: ({ signal }) => rolesApi.get(id ?? 0, signal),
    enabled: id !== undefined,
  });

/** Catálogo de permisos. Solo se pide mientras el formulario está abierto. */
export function usePermissionCatalog(enabled: boolean) {
  const { user } = useAuth();
  return useQuery({
    queryKey: rolesQueryKeys.permissionCatalog(user?.id ?? 0),
    queryFn: ({ signal }) => rolesApi.permissionCatalog(signal),
    enabled: enabled && user !== null,
  });
}
