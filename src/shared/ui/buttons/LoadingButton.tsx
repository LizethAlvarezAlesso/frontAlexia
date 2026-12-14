import type { ReactNode } from 'react';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import Box from '@mui/material/Box';
import Button, { type ButtonProps } from '@mui/material/Button';
import { popIn } from '@shared/theme';

export interface LoadingButtonProps extends ButtonProps {
  /** Muestra la confirmación de éxito y bloquea nuevos clics. */
  success?: boolean;
  /** Texto que se muestra en el estado de éxito. */
  successLabel?: ReactNode;
}

/**
 * Botón con estados normal, carga, deshabilitado y éxito.
 * Usa el `loading` nativo de MUI: mientras carga queda deshabilitado,
 * lo que previene envíos duplicados.
 */
export function LoadingButton({
  loading = false,
  success = false,
  successLabel,
  children,
  disabled,
  startIcon,
  sx,
  ...rest
}: LoadingButtonProps) {
  return (
    <Button
      {...rest}
      loading={loading && !success}
      disabled={disabled || success}
      aria-busy={loading || undefined}
      startIcon={
        success ? (
          <CheckCircleRounded aria-hidden="true" sx={{ animation: `${popIn} 260ms ease-out` }} />
        ) : (
          startIcon
        )
      }
      sx={[
        success && {
          '&.Mui-disabled': { bgcolor: 'statusText.success', color: 'common.white' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {success ? (
        <Box component="span" role="status">
          {successLabel ?? children}
        </Box>
      ) : (
        children
      )}
    </Button>
  );
}
