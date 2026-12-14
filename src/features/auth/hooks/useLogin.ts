import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import type { LoginValues } from '../schemas/login.schema';
import { authKeys } from './authKeys';

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: LoginValues) => authApi.login(values),
    // Nunca reintentar credenciales automáticamente.
    retry: false,
    onSuccess: ({ user }) => queryClient.setQueryData(authKeys.session(), user),
  });
}
