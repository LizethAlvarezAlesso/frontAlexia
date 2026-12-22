import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@features/auth';
import { modulesApi } from '../api/modules.api';
import { modulesQueryKeys } from '../query-keys';

/**
 * Menú de la persona con sesión. El backend ya lo filtra por permisos y estado. La llave incluye
 * los permisos de la sesión: si `/auth/me` cambia (p. ej., tras cambiar un acceso), el menú se
 * vuelve a pedir.
 */
export function useNavigation() {
  const { user } = useAuth();
  return useQuery({
    queryKey: modulesQueryKeys.navigation(user?.id ?? 0, user?.permissions?.join(',') ?? ''),
    queryFn: ({ signal }) => modulesApi.navigation(signal),
    enabled: user !== null,
    staleTime: 5 * 60_000,
  });
}
