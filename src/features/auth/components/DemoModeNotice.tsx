import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { MOCK_DEMO_ACCOUNT, MOCK_EMAIL_SCENARIOS, MOCK_TOKENS } from '../api/auth.mock';
import { AUTH_ROUTES } from '../constants';
import type { AuthFlow } from '../types';

const SCENARIOS_HINT = `Agrega ${MOCK_EMAIL_SCENARIOS.network}, ${MOCK_EMAIL_SCENARIOS.server} o ${MOCK_EMAIL_SCENARIOS.rateLimit} antes de la @ para ver los errores de conexión, de servidor o de demasiados intentos.`;

function TokenLinks({ path }: { path: string }) {
  return (
    <>
      Prueba el <Link component={RouterLink} to={`${path}?token=${MOCK_TOKENS.valid}`}>enlace válido</Link>, el{' '}
      <Link component={RouterLink} to={`${path}?token=${MOCK_TOKENS.expired}`}>enlace expirado</Link> o un{' '}
      <Link component={RouterLink} to={`${path}?token=otro`}>enlace no válido</Link>.
    </>
  );
}

const CONTENT: Record<AuthFlow, ReactNode> = {
  login: (
    <>
      Entra con <strong>{MOCK_DEMO_ACCOUNT.email}</strong> y la contraseña{' '}
      <strong>{MOCK_DEMO_ACCOUNT.password}</strong>. {SCENARIOS_HINT}
    </>
  ),
  register: <>Las cuentas creadas se guardan solo en memoria y se pierden al recargar. {SCENARIOS_HINT}</>,
  'forgot-password': <>No se envía ningún correo. {SCENARIOS_HINT}</>,
  'reset-password': <TokenLinks path={AUTH_ROUTES.resetPassword} />,
  'verify-email': <TokenLinks path={AUTH_ROUTES.verifyEmail} />,
};

/** Aviso visible solo con VITE_USE_MOCKS=true: deja claro que no es autenticación real. */
export function DemoModeNotice({ flow }: { flow: AuthFlow }) {
  return (
    <Box
      component="aside"
      aria-label="Modo demo"
      sx={(theme) => ({
        mt: 4,
        p: 2,
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: `${theme.alexia.radius.md}px`,
        bgcolor: 'background.default',
      })}
    >
      <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
        <Box component="strong" sx={{ color: 'text.primary' }}>
          Modo demo, sin backend.
        </Box>{' '}
        {CONTENT[flow]}
      </Typography>
    </Box>
  );
}
