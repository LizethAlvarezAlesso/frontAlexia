// API pública de la feature de autenticación.
export { AuthProvider } from './AuthProvider';
export { useAuth } from './hooks/useAuth';
export { usePermissions } from './hooks/usePermissions';
export { CanAccess } from './components/CanAccess';
export { authRoutes } from './routes';
export { AUTH_ROUTES, ROLE_LABELS } from './constants';
export { buildLoginUrl } from './utils/redirect.utils';
export type { User, Role } from './types';
