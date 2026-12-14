import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { AlexiaLogo } from '@shared/ui';
import { fadeInUp } from '@shared/theme';
import { BRAND_COPY, type BrandVariant } from '../constants';
import { AuthTechBackdrop } from './AuthTechBackdrop';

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
        gap: compact ? 3 : 0,
        color: theme.alexia.onDarkText.primary,
        background: theme.alexia.gradients.brandPanel,
        px: compact ? 4 : { md: 5, lg: 8 },
        py: compact ? 4 : { md: 5, lg: 6 },
      })}
    >
      <AuthTechBackdrop simplified={compact} />

      <AlexiaLogo tone="onDark" size={compact ? 'sm' : 'md'} />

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
