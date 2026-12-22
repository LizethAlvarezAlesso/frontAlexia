import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@features/auth';
import { permissionsApi } from '../api/permissions.api';
import type { ExceptionInput, PermissionChanges, PermissionInput } from '../api/permissions.repository';
import { permissionsQueryKeys } from '../query-keys';
import type { UserAccess } from '../types';

export const usePermissionCatalog = () =>
  useQuery({
    queryKey: permissionsQueryKeys.catalog(),
    queryFn: ({ signal }) => permissionsApi.list(signal),
  });

export const useRoleMatrix = (enabled: boolean) =>
  useQuery({
    queryKey: permissionsQueryKeys.roleMatrix(),
    queryFn: ({ signal }) => permissionsApi.roleMatrix(signal),
    enabled,
  });

export function useGrantablePermissions(enabled: boolean) {
  const { user } = useAuth();
  return useQuery({
    queryKey: permissionsQueryKeys.grantable(user?.id ?? 0),
    queryFn: ({ signal }) => permissionsApi.grantablePermissionIds(signal),
    enabled: enabled && user !== null,
  });
}

export const useUserSearch = (search: string) =>
  useQuery({
    queryKey: permissionsQueryKeys.userSearch(search),
    queryFn: ({ signal }) => permissionsApi.searchUsers(search, signal),
  });

export function useUserAccess(userId: number | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: permissionsQueryKeys.userAccess(user?.id ?? 0, userId ?? 0),
    queryFn: ({ signal }) => permissionsApi.userAccess(userId ?? 0, signal),
    enabled: userId !== null && user !== null,
  });
}

/**
 * Cambiar el catálogo o un rol puede cambiar los permisos de quien edita (si tiene ese rol):
 * se invalida todo, sesión y menú incluidos.
 */
function useInvalidateAll() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries();
}

export function useCreatePermission() {
  const invalidate = useInvalidateAll();
  return useMutation({ mutationFn: (input: PermissionInput) => permissionsApi.create(input), onSuccess: invalidate });
}

export function useUpdatePermission() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: ({ id, changes }: { id: number; changes: PermissionChanges }) => permissionsApi.update(id, changes),
    onSuccess: invalidate,
  });
}

export function useDeletePermission() {
  const invalidate = useInvalidateAll();
  return useMutation({ mutationFn: (id: number) => permissionsApi.remove(id), onSuccess: invalidate });
}

export function useSetRolePermissions() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: ({ roleId, permissionIds }: { roleId: number; permissionIds: number[] }) =>
      permissionsApi.setRolePermissions(roleId, permissionIds),
    // Si falla, la matriz vuelve a pedirse y muestra el estado real.
    onSettled: invalidate,
  });
}

/** Cambios al acceso de otra persona: la respuesta ya trae su acceso actualizado. */
export function useUserAccessMutations(userId: number | null) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const update = (access: UserAccess) => {
    queryClient.setQueryData(permissionsQueryKeys.userAccess(user?.id ?? 0, access.user.id), access);
    void queryClient.invalidateQueries({ queryKey: permissionsQueryKeys.catalog() });
  };
  const target = userId ?? 0;
  return {
    setRoles: useMutation({
      mutationFn: (roleIds: number[]) => permissionsApi.setUserRoles(target, roleIds),
      onSuccess: update,
    }),
    setException: useMutation({
      mutationFn: ({ permissionId, input }: { permissionId: number; input: ExceptionInput }) =>
        permissionsApi.setException(target, permissionId, input),
      onSuccess: update,
    }),
    removeException: useMutation({
      mutationFn: (permissionId: number) => permissionsApi.removeException(target, permissionId),
      onSuccess: update,
    }),
  };
}
