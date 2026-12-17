import { useEffect, useRef, type ReactNode } from 'react';
import type { Theme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { drawStroke, fadeInUp, popIn } from '@shared/theme';

export type ResultStatus = 'success' | 'info' | 'warning' | 'error';

export interface ResultStateProps {
  status: ResultStatus;
  title: string;
  description?: ReactNode;
  /** Icono para estados distintos de éxito (éxito usa la marca animada). */
  icon?: ReactNode;
  /** Botones o enlaces para continuar. */
  actions?: ReactNode;
  /** Mueve el foco al título al montar, para que el lector de pantalla lo anuncie. */
  autoFocus?: boolean;
  headingComponent?: 'h1' | 'h2';
}

const TONE: Record<ResultStatus, { bg: string | ((theme: Theme) => string); fg: string }> = {
  success: { bg: 'rgba(34, 197, 94, 0.12)', fg: 'statusText.success' },
  // Sigue la paleta del tema (antes era el violeta fijo).
  info: { bg: (theme) => theme.alpha((theme.vars ?? theme).palette.primary.main, 0.12), fg: 'primary.main' },
  warning: { bg: 'rgba(245, 158, 11, 0.14)', fg: 'statusText.warning' },
  error: { bg: 'rgba(239, 68, 68, 0.12)', fg: 'statusText.error' },
};

const CHECK_PATH_LENGTH = 30;

function AnimatedCheck() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <Box
        component="path"
        d="M8 16.5 13.5 22 24 11"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        sx={{
          strokeDasharray: CHECK_PATH_LENGTH,
          strokeDashoffset: CHECK_PATH_LENGTH,
          animation: `${drawStroke} 420ms 180ms ease-out forwards`,
        }}
      />
    </svg>
  );
}

/**
 * Pantalla de resultado (confirmaciones, enlaces expirados, verificación pendiente…)
 * con icono animado, mensaje y acciones para continuar.
 */
export function ResultState({
  status,
  title,
  description,
  icon,
  actions,
  autoFocus = true,
  headingComponent = 'h1',
}: ResultStateProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tone = TONE[status];

  useEffect(() => {
    if (autoFocus) headingRef.current?.focus();
  }, [autoFocus]);

  return (
    <Stack sx={{ alignItems: 'flex-start', gap: 3, animation: `${fadeInUp} 400ms ease-out` }}>
      <Box
        aria-hidden="true"
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 64,
          height: 64,
          borderRadius: '50%',
          bgcolor: tone.bg,
          color: tone.fg,
          animation: `${popIn} 360ms ease-out`,
          '& .MuiSvgIcon-root': { fontSize: 30 },
        }}
      >
        {status === 'success' && !icon ? <AnimatedCheck /> : icon}
      </Box>
      <Box>
        <Typography
          ref={headingRef}
          component={headingComponent}
          variant="h4"
          tabIndex={-1}
          sx={{ outline: 'none' }}
        >
          {title}
        </Typography>
        {description && (
          <Typography component="div" sx={{ mt: 1.5, color: 'text.secondary' }}>
            {description}
          </Typography>
        )}
      </Box>
      {actions && <Stack sx={{ width: '100%', gap: 1.5 }}>{actions}</Stack>}
    </Stack>
  );
}
