import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useRefreshSession } from '@features/auth';
import type { Paginated } from '@shared/api';
import { applyRowChange } from '@shared/ui';
import { securityGroupsApi } from '../api/securityGroups.api';
import type {
  CatalogInput,
  CustomRoleChanges,
  CustomRoleInput,
  ExceptionInput,
  GroupChanges,
  GroupInput,
  NewMemberAccountInput,
} from '../api/securityGroups.repository';
import { securityGroupsQueryKeys as keys } from '../query-keys';
import type { SecurityGroup } from '../types';

/**
 * Mutaciones del módulo. Sin actualizaciones optimistas: son cambios de seguridad y la pantalla
 * muestra lo que el backend confirmó. Cada una invalida solo lo que cambia. Si el cambio pudo
 * alterar los permisos de quien lo hace (p. ej., desactivar un grupo al que pertenece), se pide
 * de nuevo la sesión; la seguridad no depende de esto, el backend autoriza cada petición.
 */

function useInvalidate() {
  const queryClient = useQueryClient();
  return (...queryKeys: QueryKey[]) =>
    Promise.all(queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

export function useCreateGroup() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: GroupInput) => securityGroupsApi.create(input),
    onSuccess: () => invalidate(keys.lists()),
  });
}

/** Edita o (des)activa. La fila se reemplaza en las listas con la respuesta del backend. */
export function useUpdateGroup() {
  const queryClient = useQueryClient();
  const refreshSession = useRefreshSession();
  return useMutation({
    mutationFn: ({ groupId, changes }: { groupId: number; changes: GroupChanges }) =>
      securityGroupsApi.update(groupId, changes),
    onSuccess: async (updated, { changes }) => {
      queryClient.setQueryData(keys.detail(updated.id), updated);
      queryClient.setQueriesData<Paginated<SecurityGroup>>(
        { queryKey: keys.lists() },
        (page) => page && { ...page, items: applyRowChange(page.items, { type: 'replace', id: updated.id, row: updated }) },
      );
      if (changes.isActive !== undefined) {
        // El estado cambia accesos y delegaciones: se refrescan el grupo, sus listas y la sesión.
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: keys.group(updated.id) }),
          queryClient.invalidateQueries({ queryKey: keys.lists() }),
          refreshSession(),
        ]);
      }
    },
  });
}

export function useSetCatalog(groupId: number) {
  const invalidate = useInvalidate();
  const refreshSession = useRefreshSession();
  return useMutation({
    mutationFn: (input: CatalogInput) => securityGroupsApi.setCatalog(groupId, input),
    // Lo que sale del catálogo sale de roles personalizados, asignaciones y excepciones.
    onSuccess: () => Promise.all([invalidate(keys.group(groupId)), refreshSession()]),
  });
}

export function useAddMember(groupId: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (userId: number) => securityGroupsApi.addMember(groupId, userId),
    onSuccess: () => invalidate(keys.membersRoot(groupId), keys.detail(groupId), keys.auditRoot(groupId), keys.lists()),
  });
}

export function useCreateMemberAccount(groupId: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: NewMemberAccountInput) => securityGroupsApi.createMemberAccount(groupId, input),
    onSuccess: () => invalidate(keys.membersRoot(groupId), keys.detail(groupId), keys.auditRoot(groupId), keys.lists()),
  });
}

export function useRemoveMember(groupId: number) {
  const invalidate = useInvalidate();
  const refreshSession = useRefreshSession();
  return useMutation({
    mutationFn: (userId: number) => securityGroupsApi.removeMember(groupId, userId),
    onSuccess: () =>
      Promise.all([
        // Con el integrante se van su nombramiento y sus asignaciones del grupo.
        invalidate(keys.group(groupId), keys.lists()),
        refreshSession(),
      ]),
  });
}

export function useSetAdmin(groupId: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ userId, validUntil }: { userId: number; validUntil: string | null }) =>
      securityGroupsApi.setAdmin(groupId, userId, validUntil),
    onSuccess: () => invalidate(keys.adminsRoot(groupId), keys.detail(groupId), keys.auditRoot(groupId), keys.lists()),
  });
}

export function useRemoveAdmin(groupId: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (userId: number) => securityGroupsApi.removeAdmin(groupId, userId),
    onSuccess: () => invalidate(keys.adminsRoot(groupId), keys.detail(groupId), keys.auditRoot(groupId), keys.lists()),
  });
}

export function useCreateCustomRole(groupId: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: CustomRoleInput) => securityGroupsApi.createCustomRole(groupId, input),
    // El rol nuevo queda autorizado en el catálogo del grupo en la misma transacción.
    onSuccess: () => invalidate(keys.customRoles(groupId), keys.catalog(groupId), keys.auditRoot(groupId)),
  });
}

export function useUpdateCustomRole(groupId: number) {
  const invalidate = useInvalidate();
  const refreshSession = useRefreshSession();
  return useMutation({
    mutationFn: ({ roleId, changes }: { roleId: number; changes: CustomRoleChanges }) =>
      securityGroupsApi.updateCustomRole(groupId, roleId, changes),
    // Cambia los permisos de quienes lo tienen.
    onSuccess: () => Promise.all([invalidate(keys.group(groupId)), refreshSession()]),
  });
}

export function useSetMemberRoles(groupId: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ userId, roleIds }: { userId: number; roleIds: number[] }) =>
      securityGroupsApi.setMemberRoles(groupId, userId, roleIds),
    onSuccess: (_result, { userId }) =>
      invalidate(keys.memberRoot(groupId, userId), keys.membersRoot(groupId), keys.customRoles(groupId), keys.auditRoot(groupId)),
  });
}

export function useSetMemberException(groupId: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ userId, permissionId, input }: { userId: number; permissionId: number; input: ExceptionInput }) =>
      securityGroupsApi.setMemberException(groupId, userId, permissionId, input),
    onSuccess: (_result, { userId }) => invalidate(keys.memberRoot(groupId, userId), keys.auditRoot(groupId)),
  });
}

export function useRemoveMemberException(groupId: number) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ userId, permissionId }: { userId: number; permissionId: number }) =>
      securityGroupsApi.removeMemberException(groupId, userId, permissionId),
    onSuccess: (_result, { userId }) => invalidate(keys.memberRoot(groupId, userId), keys.auditRoot(groupId)),
  });
}
