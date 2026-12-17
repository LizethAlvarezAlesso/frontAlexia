import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '../api/users.api';
import { usersQueryKeys } from '../query-keys';
import type { ManageableUserStatus, NewUserInput, UserFields } from '../types';

/** Toda mutación refresca las listas de usuarios. */
function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.all });
}

export function useCreateUser() {
  const onSuccess = useInvalidateUsers();
  return useMutation({ mutationFn: (input: NewUserInput) => usersApi.create(input), onSuccess });
}

export function useUpdateUser() {
  const onSuccess = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, changes }: { id: number; changes: Partial<UserFields> }) => usersApi.update(id, changes),
    onSuccess,
  });
}

export function useSetUserStatus() {
  const onSuccess = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: ManageableUserStatus }) => usersApi.setStatus(id, status),
    onSuccess,
  });
}

export function useResetUserPassword() {
  const onSuccess = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, temporaryPassword }: { id: number; temporaryPassword: string }) =>
      usersApi.resetPassword(id, temporaryPassword),
    onSuccess,
  });
}

export function useRevokeUserSessions() {
  return useMutation({ mutationFn: (id: number) => usersApi.revokeSessions(id) });
}

export function useDeleteUser() {
  const onSuccess = useInvalidateUsers();
  return useMutation({ mutationFn: (id: number) => usersApi.remove(id), onSuccess });
}

/** Reemplaza los roles de la persona; cambia su acceso, así que se refresca todo lo de usuarios. */
export function useSetUserRoles() {
  const onSuccess = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, roleIds }: { id: number; roleIds: number[] }) => usersApi.setRoles(id, roleIds),
    onSuccess,
  });
}
