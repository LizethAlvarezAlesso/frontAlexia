import LinearProgress from '@mui/material/LinearProgress';
import { Navigate, Outlet, useLocation } from 'react-router';
import { buildChangePasswordUrl, buildLoginUrl, useAuth } from '@features/auth';

/**
 * Protege las rutas internas: mientras se consulta la sesión muestra carga; sin sesión, manda al
 * login; con una contraseña temporal, a cambiarla (el backend rechaza todo lo demás hasta entonces).
 */
export function PrivateRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LinearProgress aria-label="Comprobando tu sesión" sx={{ position: 'fixed', top: 0, insetInline: 0 }} />;
  }

  if (!user) {
    return <Navigate to={buildLoginUrl({ redirect: `${location.pathname}${location.search}` })} replace />;
  }
  if (user.mustChangePassword) {
    return <Navigate to={buildChangePasswordUrl(`${location.pathname}${location.search}`)} replace />;
  }
  return <Outlet />;
}
