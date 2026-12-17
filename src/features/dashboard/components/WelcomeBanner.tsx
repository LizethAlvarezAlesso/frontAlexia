import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { TechBackdrop } from '@shared/ui';

interface WelcomeBannerProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
}

/** Bienvenida con la misma identidad del panel de marca del login. */
export function WelcomeBanner({
  title = 'Bienvenido a Alexia.',
  description = 'Gestiona tus soluciones digitales desde un solo lugar.',
  actions,
}: WelcomeBannerProps) {
  return (
    <Box
      component="section"
      aria-label="Bienvenida"
      // Siempre sobre fondo oscuro: los controles usan el esquema oscuro en ambos modos.
      className="dark"
      sx={(theme) => ({
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        colorScheme: 'dark',
        borderRadius: `${theme.alexia.radius.md}px`,
        color: theme.alexia.onDarkText.primary,
        // Superficie de marca de la paleta activa (en Alexia, idéntica a la del login).
        background: (theme.vars ?? theme).palette.brandSurface.background,
        px: { xs: 2.5, sm: 4 },
        py: { xs: 3, sm: 4 },
      })}
    >
      <TechBackdrop waveArea={{ top: '56%', height: '44%' }} />
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2.5 }}
      >
        <div>
          <Typography variant="h4" component="p">
            {title}
          </Typography>
          <Typography sx={(theme) => ({ mt: 0.5, color: theme.alexia.onDarkText.secondary })}>{description}</Typography>
        </div>
        {actions && <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5 }}>{actions}</Stack>}
      </Stack>
    </Box>
  );
}
