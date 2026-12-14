import { useEffect } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { isAuthMock } from '../api/auth.api';
import { AuthFeedback, AuthNotice } from '../components/AuthFeedback';
import { AuthFooter } from '../components/AuthFooter';
import { AuthFormHeader } from '../components/AuthFormHeader';
import { AuthSocialButtons } from '../components/AuthSocialButtons';
import { DemoModeNotice } from '../components/DemoModeNotice';
import { LoginForm } from '../components/LoginForm';
import { AUTH_ROUTES, AUTH_SEARCH_PARAMS, SUCCESS_FEEDBACK_MS } from '../constants';
import { useLogin } from '../hooks/useLogin';
import { useOAuthSignIn } from '../hooks/useOAuthSignIn';
import { useSession } from '../hooks/useSession';
import type { LoginValues } from '../schemas/login.schema';
import { getSafeRedirect } from '../utils/redirect.utils';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const session = useSession();
  const login = useLogin();
  const redirectTo = getSafeRedirect(searchParams.get(AUTH_SEARCH_PARAMS.redirect));
  const oauth = useOAuthSignIn(redirectTo);

  // Muestra la confirmación un instante y luego navega.
  useEffect(() => {
    if (!login.isSuccess) return;
    const timeoutId = window.setTimeout(() => navigate(redirectTo, { replace: true }), SUCCESS_FEEDBACK_MS);
    return () => window.clearTimeout(timeoutId);
  }, [login.isSuccess, navigate, redirectTo]);

  if (session.data && login.isIdle) return <Navigate to={redirectTo} replace />;

  const handleSubmit = (values: LoginValues) => {
    if (login.isPending || login.isSuccess) return;
    login.mutate(values);
  };

  return (
    <>
      <AuthFormHeader title="Iniciar sesión" subtitle="Bienvenido de nuevo a Alexia." />
      {login.isError ? (
        <AuthFeedback error={login.error} flow="login" />
      ) : (
        <AuthNotice reason={searchParams.get(AUTH_SEARCH_PARAMS.reason)} />
      )}
      <LoginForm onSubmit={handleSubmit} isSubmitting={login.isPending} isSuccess={login.isSuccess} />
      <AuthSocialButtons
        isAvailable={oauth.isAvailable}
        onSelect={oauth.start}
        disabled={login.isPending || login.isSuccess}
      />
      <AuthFooter prompt="¿Aún no tienes una cuenta?" linkLabel="Regístrate" to={AUTH_ROUTES.register} />
      {/* {isAuthMock && <DemoModeNotice flow="login" />} */}
    </>
  );
}
