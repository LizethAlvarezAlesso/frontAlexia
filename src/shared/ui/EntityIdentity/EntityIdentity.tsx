import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { getInitials } from '@shared/lib';

export interface EntityIdentityProps {
  title: string;
  subtitle?: string;
  /** Imagen del avatar. Sin ella se muestran las iniciales de `title`. */
  avatarSrc?: string;
  /** Reemplaza las iniciales calculadas. */
  initials?: string;
  /** Icono en lugar del avatar (p. ej. para entidades sin persona: equipos, módulos). */
  icon?: ReactNode;
  /** `small` para tablas compactas. Por defecto, `medium`. */
  size?: 'small' | 'medium';
  /** Oculta el avatar en móvil para dejar más espacio al texto. */
  hideAvatarOnMobile?: boolean;
  /** Oculta el subtítulo desde este punto de quiebre (p. ej. cuando otra columna ya lo muestra). */
  hideSubtitleFrom?: 'sm' | 'md' | 'lg';
}

const AVATAR_SIZE = { small: 24, medium: 32 } as const;

/**
 * Identidad de un registro: avatar o icono, título y subtítulo. El avatar es decorativo: el
 * nombre accesible es el título.
 */
export function EntityIdentity({
  title,
  subtitle,
  hideSubtitleFrom,
  avatarSrc,
  initials,
  icon,
  size = 'medium',
  hideAvatarOnMobile = false,
}: EntityIdentityProps) {
  const avatarSize = AVATAR_SIZE[size];

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: size === 'small' ? 1 : 1.5, minWidth: 0 }}>
      <Avatar
        aria-hidden
        src={avatarSrc}
        alt=""
        sx={(theme) => ({
          display: hideAvatarOnMobile ? { xs: 'none', sm: 'flex' } : 'flex',
          flexShrink: 0,
          width: avatarSize,
          height: avatarSize,
          fontSize: size === 'small' ? '0.6875rem' : '0.8125rem',
          fontWeight: 600,
          color: 'primary.main',
          bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.1),
          '& .MuiSvgIcon-root': { fontSize: avatarSize * 0.6 },
        })}
      >
        {icon ?? initials ?? getInitials(title)}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.35 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="caption"
            component="div"
            noWrap
            // En móvil se recorta al ancho del título en vez de ensanchar la columna.
            sx={{
              color: 'text.secondary',
              lineHeight: 1.3,
              width: { xs: 0, sm: 'auto' },
              minWidth: '100%',
              ...(hideSubtitleFrom && { display: { [hideSubtitleFrom]: 'none' } }),
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}
