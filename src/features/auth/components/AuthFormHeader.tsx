import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface AuthFormHeaderProps {
  title: string;
  subtitle?: ReactNode;
}

/** Título de la pantalla (único h1) y subtítulo. También actualiza el título del documento. */
export function AuthFormHeader({ title, subtitle }: AuthFormHeaderProps) {
  return (
    <Box sx={{ mb: { xs: 3, sm: 4 } }}>
      <title>{`${title} | Alexia`}</title>
      <Typography component="h1" variant="h3" sx={{ fontSize: { xs: '1.625rem', sm: '1.875rem' } }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body1" sx={{ mt: 1, color: 'text.secondary' }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}
