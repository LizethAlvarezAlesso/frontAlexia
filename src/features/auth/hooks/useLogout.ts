import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { authApi } from '../api/auth.api';
import { AUTH_ROUTES } from '../constants';
import { authQueryKeys } from '../query-keys';

/** Cierra la sesión y limpia TODA la caché (datos de la cuenta anterior incluidos). */
export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => authApi.logout(),
    retry: false,
    onSettled: () => {
      navigate(AUTH_ROUTES.login, { replace: true });
      queryClient.clear();
      queryClient.setQueryData(authQueryKeys.session(), null);
    },
  });
}
