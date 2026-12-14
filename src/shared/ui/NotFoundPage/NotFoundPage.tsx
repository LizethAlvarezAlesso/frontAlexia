import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <Stack sx={{ minHeight: '100vh', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      <Typography variant="h3">404</Typography>
      <Typography sx={{ color: 'text.secondary' }}>La página que buscas no existe.</Typography>
      <Button component={Link} to="/">
        Volver al inicio
      </Button>
    </Stack>
  );
}
