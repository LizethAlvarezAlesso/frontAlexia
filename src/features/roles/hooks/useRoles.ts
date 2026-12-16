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

/** Rol con sus permisos, para el formulario de edición. */
export const useRole = (id: string | undefined) =>
  useQuery({
    queryKey: rolesQueryKeys.detail(id ?? ''),
    queryFn: ({ signal }) => rolesApi.get(id ?? '', signal),
    enabled: id !== undefined,
  });

/** Catálogo de permisos. Solo se pide mientras el formulario está abierto. */
export function usePermissionCatalog(enabled: boolean) {
  const { user } = useAuth();
  return useQuery({
    queryKey: rolesQueryKeys.permissionCatalog(user?.id ?? ''),
    queryFn: ({ signal }) => rolesApi.permissionCatalog(signal),
    enabled: enabled && user !== null,
  });
}
