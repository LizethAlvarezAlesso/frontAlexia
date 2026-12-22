import { useMutation, useQuery } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { authQueryKeys } from '../query-keys';

/**
 * Verifica el token del enlace una sola vez. Se usa useQuery (no useEffect + mutate)
 * para que la petición se deduplique y no se envíe dos veces en StrictMode.
 */
export function useEmailVerification(token: string | null) {
  return useQuery({
    queryKey: authQueryKeys.emailVerification(token ?? ''),
    queryFn: async () => {
      await authApi.verifyEmail({ token: token ?? '' });
      return true;
    },
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (email: string) => authApi.resendVerification({ email }),
    retry: false,
  });
}
