import { useMutation, useQueryClient } from '@tanstack/react-query';
import { rolesApi } from '../api/roles.api';
import type { RoleChanges, RoleInput } from '../api/roles.repository';
import { rolesQueryKeys } from '../query-keys';

/**
 * Un cambio en un rol cambia permisos efectivos: se invalida todo lo del feature y la sesión,
 * por si la persona tiene ese rol (su menú y sus acciones dependen de ello).
 */
function useInvalidateRoles() {
  const queryClient = useQueryClient();
  // Sin filtro: roles, sesión (`/auth/me`), menú y cualquier lista que dependa de permisos.
  return () => queryClient.invalidateQueries();
}

export function useCreateRole() {
  const invalidate = useInvalidateRoles();
  return useMutation({ mutationFn: (input: RoleInput) => rolesApi.create(input), onSuccess: invalidate });
}

export function useUpdateRole() {
  const invalidate = useInvalidateRoles();
  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: RoleChanges }) => rolesApi.update(id, changes),
    onSuccess: invalidate,
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => rolesApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: rolesQueryKeys.all }),
  });
}
