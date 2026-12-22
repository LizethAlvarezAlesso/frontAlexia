import type { ReactElement } from 'react';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import RemoveCircleOutlineOutlined from '@mui/icons-material/RemoveCircleOutlineOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import type { Theme } from '@mui/material/styles';

export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONES: Record<StatusTone, { color: string; icon: ReactElement }> = {
  success: { color: 'statusText.success', icon: <CheckCircleOutlined /> },
  warning: { color: 'statusText.warning', icon: <ScheduleOutlined /> },
  error: { color: 'statusText.error', icon: <ErrorOutlineOutlined /> },
  info: { color: 'primary.main', icon: <InfoOutlined /> },
  neutral: { color: 'text.secondary', icon: <RemoveCircleOutlineOutlined /> },
};

/** Fondo suave de cada tono (variante `soft`), derivado de la paleta activa. */
const softBackground = (theme: Theme, tone: StatusTone) => {
  const { palette } = theme.vars ?? theme;
  const base = {
    success: palette.success.main,
    warning: palette.warning.main,
    error: palette.error.main,
    info: palette.primary.main,
    neutral: palette.text.primary,
  }[tone];
  return theme.alpha(base, tone === 'neutral' ? 0.08 : 0.14);
};

export interface StatusChipProps {
  label: string;
  tone: StatusTone;
  /** Reemplaza el icono del tono. `false` lo quita: el texto debe bastar por sí solo. */
  icon?: ReactElement | false;
  /** `outlined` (por defecto): delineado con icono. `soft`: píldora con fondo suave y punto. */
  variant?: 'outlined' | 'soft';
}

/**
 * Estado con texto, icono y color: nunca depende solo del color. Delineado, para distinguirse
 * de las etiquetas de categoría (`TagChip`), que van rellenas y sin icono.
 */
export function StatusChip({ label, tone, icon: customIcon, variant = 'outlined' }: StatusChipProps) {
  const { color, icon: toneIcon } = TONES[tone];
  if (variant === 'soft') {
    return (
      <Chip
        size="small"
        label={label}
        icon={
          customIcon === false ? undefined : (
            customIcon ?? (
              <Box component="span" aria-hidden sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'currentColor' }} />
            )
          )
        }
        sx={(theme) => ({
          color,
          fontWeight: 600,
          bgcolor: softBackground(theme, tone),
          '& .MuiChip-icon': { color: 'inherit', ml: 1, mr: -0.25 },
        })}
      />
    );
  }
  const icon = customIcon === false ? undefined : (customIcon ?? toneIcon);
  return (
    <Chip
      size="small"
      variant="outlined"
      label={label}
      icon={icon}
      sx={{ color, fontWeight: 500, borderColor: 'divider', '& .MuiChip-icon': { color: 'inherit' } }}
    />
  );
}
