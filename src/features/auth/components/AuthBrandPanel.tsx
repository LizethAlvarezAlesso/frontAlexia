import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { AlexiaLogo, TechBackdrop } from '@shared/ui';
import { fadeInUp } from '@shared/theme';
import { BRAND_COPY, type BrandVariant } from '../constants';

interface AuthBrandPanelProps {
  variant: BrandVariant;
  /** Versión reducida para tablet: logo y titular, sin descripción ni animaciones pesadas. */
  compact?: boolean;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Identidad visual de Alexia. Solo presentación: no contiene lógica de autenticación. */
export function AuthBrandPanel({ variant, compact = false }: AuthBrandPanelProps) {
  const copy = BRAND_COPY[variant];

  return (
    <Box
      sx={(theme) => ({
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        // Separación ≥ área de protección del logotipo (28 px a 120 px de ancho).
        gap: compact ? 3.5 : 0,
        color: theme.alexia.onDarkText.primary,
        background: (theme.vars ?? theme).palette.brandSurface.background,
        px: compact ? 4 : { md: 5, lg: 8 },
        py: compact ? 4 : { md: 5, lg: 6 },
      })}
    >
      <TechBackdrop simplified={compact} />

      {/* El relleno del panel ya es el área de protección: no se aplica dos veces. */}
      <AlexiaLogo tone="onDark" size={compact ? 'sm' : 'md'} withClearSpace={false} sx={{ alignSelf: 'flex-start' }} />

      <Box
        key={variant}
        sx={(theme) => ({
          mt: compact ? 0 : 'auto',
          maxWidth: 560,
          animation: `${fadeInUp} ${theme.alexia.motion.duration.enter}ms ${theme.alexia.motion.easing.out}`,
        })}
      >
        <Typography
          component="p"
          sx={{
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1.12,
            fontSize: compact ? '1.75rem' : { md: '2.25rem', lg: '2.875rem' },
            textWrap: 'balance',
          }}
        >
          {copy.headline}
        </Typography>
        {!compact && (
          <Typography
            sx={(theme) => ({
              mt: 2.5,
              maxWidth: '42ch',
              fontSize: '1.0625rem',
              color: theme.alexia.onDarkText.secondary,
            })}
          >
            {copy.description}
          </Typography>
        )}
      </Box>

      {!compact && (
        <Typography variant="caption" sx={(theme) => ({ mt: 6, color: theme.alexia.onDarkText.muted })}>
          © {CURRENT_YEAR} Alexia
        </Typography>
      )}
    </Box>
  );
}
