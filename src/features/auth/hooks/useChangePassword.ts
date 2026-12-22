import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { authQueryKeys } from '../query-keys';
import type { ChangePasswordValues } from '../schemas/password.schema';
import type { User } from '../types';

/** Cambia la contraseña propia. Al terminar, la sesión deja de pedir el cambio. */
export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ChangePasswordValues) =>
      authApi.changePassword({ currentPassword: values.currentPassword, newPassword: values.password }),
    retry: false,
    onSuccess: async () => {
      queryClient.setQueryData<User | null>(authQueryKeys.session(), (user) =>
        user ? { ...user, mustChangePassword: false } : user,
      );
      await queryClient.invalidateQueries({ queryKey: authQueryKeys.session() });
    },
  });
}
