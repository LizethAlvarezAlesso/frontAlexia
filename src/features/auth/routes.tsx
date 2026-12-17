import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import { AUTH_ROUTES } from './constants';
import { AuthLayout } from './layouts/AuthLayout';

const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
);
const ChangePasswordPage = lazy(() =>
  import('./pages/ChangePasswordPage').then((m) => ({ default: m.ChangePasswordPage })),
);
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })));

/** Rutas públicas de autenticación. Todas comparten AuthLayout (que permanece montado). */
export const authRoutes: RouteObject[] = [
  {
    path: 'auth',
    element: <AuthLayout />,
    children: [
      { index: true, element: <Navigate to={AUTH_ROUTES.login} replace /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: 'verify-email', element: <VerifyEmailPage /> },
      { path: 'change-password', element: <ChangePasswordPage /> },
    ],
  },
  // Compatibilidad con la ruta anterior.
  { path: 'login', element: <Navigate to={AUTH_ROUTES.login} replace /> },
];
