import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';

interface AuthFooterProps {
  prompt: string;
  linkLabel: string;
  to: string;
}

/** Enlace para cambiar de pantalla, p. ej. "¿Aún no tienes una cuenta? Regístrate". */
export function AuthFooter({ prompt, linkLabel, to }: AuthFooterProps) {
  return (
    <Typography variant="body2" sx={{ mt: 4, textAlign: 'center', color: 'text.secondary' }}>
      {prompt}{' '}
      <Link component={RouterLink} to={to}>
        {linkLabel}
      </Link>
    </Typography>
  );
}
