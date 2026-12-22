import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { usersApi } from '../api/users.api';
import type { UsersQuery } from '../api/users.repository';
import { usersQueryKeys } from '../query-keys';

export const useUsers = (query: UsersQuery) =>
  useQuery({
    queryKey: usersQueryKeys.list(query),
    queryFn: () => usersApi.list(query),
    placeholderData: keepPreviousData, // la tabla no parpadea al cambiar de página
  });

/** Roles de la persona que se edita; solo se piden con el diálogo abierto y el permiso. */
export const useUserRoleAccess = (id: number | undefined, enabled: boolean) =>
  useQuery({
    queryKey: usersQueryKeys.roleAccess(id ?? 0),
    queryFn: ({ signal }) => usersApi.roleAccess(id ?? 0, signal),
    enabled: enabled && id !== undefined,
    // Siempre lo vigente al abrir: otra persona pudo cambiar sus roles.
    staleTime: 0,
  });
