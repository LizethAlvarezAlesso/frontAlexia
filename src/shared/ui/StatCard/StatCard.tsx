import type { ReactNode } from 'react';
import ArrowForwardOutlined from '@mui/icons-material/ArrowForwardOutlined';
import TrendingDown from '@mui/icons-material/TrendingDown';
import TrendingFlat from '@mui/icons-material/TrendingFlat';
import TrendingUp from '@mui/icons-material/TrendingUp';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@shared/theme';

export type TrendDirection = 'up' | 'down' | 'neutral';
export type StatCardColor = 'primary' | 'success' | 'warning' | 'error';

const TRENDS = {
  up: { icon: TrendingUp, color: 'statusText.success', label: 'Sube' },
  down: { icon: TrendingDown, color: 'statusText.error', label: 'Baja' },
  neutral: { icon: TrendingFlat, color: 'text.secondary', label: 'Sin cambio' },
} as const;

export interface StatCardProps {
  title: string;
  /** Sin valor se muestra "—": un dato ausente no es un cero. */
  value?: ReactNode;
  description?: string;
  icon: ReactNode;
  /** Variación ya formateada, p. ej. "8 %". */
  trend?: string;
  trendDirection?: TrendDirection;
  loading?: boolean;
  color?: StatCardColor;
  /** Convierte la tarjeta en un botón. */
  onClick?: () => void;
  /** Con `onClick`: texto de la acción al pie (p. ej. «Consultar integrantes»). */
  actionLabel?: string;
  /** Con `onClick`: la tarjeta es la opción activa de una navegación (`aria-current`). */
  selected?: boolean;
}

export function StatCard({
  title,
  value,
  description,
  icon,
  trend,
  trendDirection = 'neutral',
  loading = false,
  color = 'primary',
  onClick,
  actionLabel,
  selected = false,
}: StatCardProps) {
  const { icon: TrendIcon, color: trendColor, label: trendLabel } = TRENDS[trendDirection];

  const content = (
    <Stack sx={{ p: 2.5, gap: 1.5, height: '100%' }} aria-busy={loading}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          {title}
        </Typography>
        <Box
          aria-hidden
          sx={(theme) => ({
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            width: 40,
            height: 40,
            borderRadius: `${theme.alexia.radius.sm + 2}px`,
            color: `${color}.main`,
            bgcolor: theme.alpha((theme.vars ?? theme).palette[color].main, 0.1),
          })}
        >
          {icon}
        </Box>
      </Stack>
      <Typography variant="h4" component="p">
        {loading ? <Skeleton width={72} /> : (value ?? '—')}
      </Typography>
      {(trend || description || loading) && (
        <Typography variant="caption" component="div" sx={{ color: 'text.secondary' }}>
          {loading ? (
            <Skeleton width="60%" />
          ) : (
            <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 0.75 }}>
              {trend && (
                <Box
                  component="span"
                  sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 600, color: trendColor }}
                >
                  <TrendIcon aria-hidden sx={{ fontSize: 16 }} />
                  <Box component="span" sx={visuallyHidden}>
                    {trendLabel}
                  </Box>
                  {trend}
                </Box>
              )}
              {description}
            </Stack>
          )}
        </Typography>
      )}
      {onClick && actionLabel && (
        <Stack
          direction="row"
          sx={{ mt: 'auto', alignItems: 'center', gap: 0.5, color: 'primary.main', typography: 'body2', fontWeight: 500 }}
        >
          {actionLabel}
          <ArrowForwardOutlined aria-hidden sx={{ fontSize: 16 }} />
        </Stack>
      )}
    </Stack>
  );

  return (
    <Card
      sx={[
        { height: '100%' },
        // Solo se anima si representa una acción.
        Boolean(onClick) &&
          ((theme) => ({
            transition: theme.transitions.create(['border-color', 'box-shadow'], {
              duration: theme.alexia.motion.duration.hover,
            }),
            '&:hover': { borderColor: 'primary.light', boxShadow: theme.alexia.elevation.md },
          })),
        selected &&
          ((theme) => ({
            borderColor: 'primary.main',
            bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.04),
            boxShadow: `inset 0 0 0 1px ${(theme.vars ?? theme).palette.primary.main}`,
          })),
      ]}
    >
      {onClick ? (
        <CardActionArea onClick={onClick} aria-current={selected ? 'true' : undefined} sx={{ height: '100%' }}>
          {content}
        </CardActionArea>
      ) : (
        content
      )}
    </Card>
  );
}
