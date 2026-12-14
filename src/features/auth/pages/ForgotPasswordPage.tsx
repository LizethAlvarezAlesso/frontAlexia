import MarkEmailReadOutlined from '@mui/icons-material/MarkEmailReadOutlined';
import Button from '@mui/material/Button';
import { Link as RouterLink } from 'react-router';
import { ResultState } from '@shared/ui';
import { isAuthMock } from '../api/auth.api';
import { AuthFeedback } from '../components/AuthFeedback';
import { AuthFooter } from '../components/AuthFooter';
import { AuthFormHeader } from '../components/AuthFormHeader';
import { DemoModeNotice } from '../components/DemoModeNotice';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';
import { AUTH_ROUTES } from '../constants';
import { useForgotPassword } from '../hooks/useForgotPassword';
import type { ForgotPasswordValues } from '../schemas/password.schema';

export function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();

  if (forgotPassword.isSuccess) {
    return (
      <>
        <title>Revisa tu correo | Alexia</title>
        <ResultState
          status="info"
          title="Revisa tu correo"
          icon={<MarkEmailReadOutlined />}
          description={
            <>
              Si existe una cuenta asociada a <strong>{forgotPassword.variables.email}</strong>, recibirás un enlace
              para crear una nueva contraseña. El enlace es válido por tiempo limitado.
            </>
          }
          actions={
            <>
              <Button component={RouterLink} to={AUTH_ROUTES.login} size="large" fullWidth>
                Volver a iniciar sesión
              </Button>
              <Button variant="text" size="large" fullWidth onClick={() => forgotPassword.reset()}>
                Usar otro correo
              </Button>
            </>
          }
        />
      </>
    );
  }

  const handleSubmit = (values: ForgotPasswordValues) => {
    if (forgotPassword.isPending) return;
    forgotPassword.mutate(values);
  };

  return (
    <>
      <AuthFormHeader
        title="Recupera tu contraseña"
        subtitle="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva."
      />
      <AuthFeedback error={forgotPassword.error} flow="forgot-password" />
      <ForgotPasswordForm
        onSubmit={handleSubmit}
        isSubmitting={forgotPassword.isPending}
        defaultEmail={forgotPassword.variables?.email}
      />
      <AuthFooter prompt="¿La recordaste?" linkLabel="Inicia sesión" to={AUTH_ROUTES.login} />
      {isAuthMock && <DemoModeNotice flow="forgot-password" />}
    </>
  );
}
