import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export interface EntityDetailHeaderProps {
  title: string;
  description?: string | null;
  /** Código o identificador técnico. */
  identifier?: string;
  /** Ícono decorativo de la entidad. */
  icon: ReactNode;
  /** P. ej. un `StatusChip`. */
  status?: ReactNode;
  /** Acciones a la derecha (volver, editar…), ya autorizadas por la feature. */
  actions?: ReactNode;
}

/** Encabezado compacto de una página de detalle. No conoce ninguna entidad. */
export function EntityDetailHeader({ title, description, identifier, icon, status, actions }: EntityDetailHeaderProps) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ gap: 2, alignItems: { md: 'center' } }}>
        <Stack direction="row" sx={{ gap: 2, alignItems: 'center', minWidth: 0, flex: 1 }}>
          <Box
            aria-hidden
            sx={(theme) => ({
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              width: 48,
              height: 48,
              borderRadius: `${theme.alexia.radius.md}px`,
              color: 'primary.main',
              bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.12),
            })}
          >
            {icon}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="h5" component="h1" sx={{ overflowWrap: 'anywhere' }}>
                {title}
              </Typography>
              {status}
            </Stack>
            {description && (
              <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
                {description}
              </Typography>
            )}
            {identifier && (
              <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                {identifier}
              </Typography>
            )}
          </Box>
        </Stack>
        {actions && (
          <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', justifyContent: { md: 'flex-end' } }}>
            {actions}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
