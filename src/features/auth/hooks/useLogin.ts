import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import type { LoginValues } from '../schemas/login.schema';
import { authQueryKeys } from '../query-keys';

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: LoginValues) => authApi.login(values),
    // Nunca reintentar credenciales automáticamente.
    retry: false,
    onSuccess: ({ user }) => {
      // Si la sesión anterior terminó sin pasar por el logout, sus datos no deben llegar a esta cuenta.
      const [authScope] = authQueryKeys.all;
      queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== authScope });
      queryClient.setQueryData(authQueryKeys.session(), user);
    },
  });
}
