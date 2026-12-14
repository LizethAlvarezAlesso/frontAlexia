import { Navigate } from 'react-router';
import { isAuthMock } from '../api/auth.api';
import { AuthFeedback } from '../components/AuthFeedback';
import { AuthFooter } from '../components/AuthFooter';
import { AuthFormHeader } from '../components/AuthFormHeader';
import { DemoModeNotice } from '../components/DemoModeNotice';
import { EmailVerificationPending } from '../components/EmailVerificationPending';
import { RegisterForm } from '../components/RegisterForm';
import { AUTH_ROUTES, DEFAULT_AUTHENTICATED_ROUTE } from '../constants';
import { useRegister } from '../hooks/useRegister';
import { useSession } from '../hooks/useSession';
import type { RegisterValues } from '../schemas/register.schema';

export function RegisterPage() {
  const session = useSession();
  const register = useRegister();

  if (session.data) return <Navigate to={DEFAULT_AUTHENTICATED_ROUTE} replace />;

  if (register.isSuccess) {
    return register.data.requiresEmailVerification ? (
      <EmailVerificationPending email={register.data.email} title="Cuenta creada" status="success" />
    ) : (
      <Navigate to={AUTH_ROUTES.login} replace />
    );
  }

  const handleSubmit = (values: RegisterValues) => {
    if (register.isPending) return;
    register.mutate(values);
  };

  return (
    <>
      <AuthFormHeader title="Crear cuenta" subtitle="Únete a la comunidad de Alexia." />
      <AuthFeedback error={register.error} flow="register" />
      <RegisterForm onSubmit={handleSubmit} isSubmitting={register.isPending} />
      <AuthFooter prompt="¿Ya tienes una cuenta?" linkLabel="Inicia sesión" to={AUTH_ROUTES.login} />
      {isAuthMock && <DemoModeNotice flow="register" />}
    </>
  );
}
