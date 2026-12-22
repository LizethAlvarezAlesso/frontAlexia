import { useEffect, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { configureAuthHandlers } from '@shared/api';
import { authApi } from './api/auth.api';
import { LOGIN_REASONS } from './constants';
import { authQueryKeys } from './query-keys';
import { buildLoginUrl, getSafeRedirect } from './utils/redirect.utils';

/**
 * Conecta la sesión con el cliente HTTP: renueva la sesión ante un 401 y,
 * si no se puede, limpia los datos y lleva al login con el aviso de sesión expirada.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      configureAuthHandlers({
        refreshSession: () => authApi.refresh(),
        onUnauthorized: () => {
          const hadSession = queryClient.getQueryData(authQueryKeys.session()) != null;
          if (!hadSession) return;
          queryClient.clear();
          const currentPath = `${window.location.pathname}${window.location.search}`;
          // Recarga completa: descarta cualquier estado en memoria de la sesión anterior.
          window.location.assign(
            buildLoginUrl({ redirect: getSafeRedirect(currentPath), reason: LOGIN_REASONS.sessionExpired }),
          );
        },
      }),
    [queryClient],
  );

  return <>{children}</>;
}
