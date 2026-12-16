import { useLocation } from 'react-router';
import { ErrorState, NotFoundPage, PageSkeleton } from '@shared/ui';
import { useNavigation } from '../hooks/useNavigation';
import { ModulePendingPage } from './ModulePendingPage';

const withoutTrailingSlash = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

/**
 * Rutas sin pantalla programada. Si la ruta es de un módulo del menú de la persona, avisa que
 * está en construcción; si no, es una página inexistente. Las pantallas programadas tienen su
 * propia ruta y nunca llegan aquí.
 */
export default function ModuleRouteFallback() {
  const { pathname } = useLocation();
  const { data, isLoading, error, refetch } = useNavigation();

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;

  const module = data?.find((entry) => entry.route === withoutTrailingSlash(pathname));
  return module ? <ModulePendingPage module={module} /> : <NotFoundPage />;
}
