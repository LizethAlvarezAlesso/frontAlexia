import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authQueryKeys } from '../query-keys';

/**
 * Vuelve a pedir `GET /auth/me` cuando un cambio pudo alterar los permisos de la persona con
 * sesión. El menú depende de esos permisos y se actualiza con ellos. La seguridad no depende de
 * esto: el backend autoriza cada petición.
 */
export function useRefreshSession() {
  const queryClient = useQueryClient();
  return useCallback(() => queryClient.invalidateQueries({ queryKey: authQueryKeys.session() }), [queryClient]);
}
