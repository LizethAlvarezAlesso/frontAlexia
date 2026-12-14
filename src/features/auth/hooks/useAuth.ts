import { useLogout } from './useLogout';
import { useSession } from './useSession';

/** API pública de la sesión para el resto de la app (rutas protegidas, topbar…). */
export function useAuth() {
  const session = useSession();
  const logoutMutation = useLogout();

  return {
    user: session.data ?? null,
    isLoading: session.isPending,
    isAuthenticated: !!session.data,
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  };
}
