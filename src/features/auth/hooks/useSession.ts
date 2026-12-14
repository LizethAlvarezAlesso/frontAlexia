import { useQuery } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { SESSION_STALE_TIME_MS } from '../constants';
import { authKeys } from './authKeys';

/** Usuario autenticado según el backend (GET /auth/me). `null` si no hay sesión. */
export function useSession() {
  return useQuery({
    queryKey: authKeys.session(),
    queryFn: () => authApi.me(),
    staleTime: SESSION_STALE_TIME_MS,
    retry: false,
  });
}
