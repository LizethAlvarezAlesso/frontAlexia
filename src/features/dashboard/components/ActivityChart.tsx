import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { formatNumber, formatShortDate } from '@shared/lib';
import { visuallyHidden } from '@shared/theme';
import type { ActivityPoint } from '../types';

const PLOT_MIN_HEIGHT = 220;
const GRID_STEPS = 4;
const AXIS_WIDTH = 40;
const MAX_X_LABELS = 5;

/** `YYYY-MM-DD` como día local (sin hora, `new Date` lo tomaría en UTC). */
const formatDay = (date: string) => formatShortDate(`${date}T00:00:00`);

/** Tope del eje: el múltiplo "redondo" más cercano por encima del máximo. */
function getAxisMax(values: number[]): number {
  const max = Math.max(...values, 1);
  const magnitude = 10 ** Math.floor(Math.log10(max / GRID_STEPS));
  const step = [1, 2, 2.5, 4, 5, 10].map((n) => n * magnitude).find((n) => n * GRID_STEPS >= max) ?? max;
  return Math.max(GRID_STEPS, step * GRID_STEPS);
}

interface ActivityChartProps {
  points: ActivityPoint[];
  /** Nombre de la serie, p. ej. "Eventos por día". */
  label: string;
  /** Atenúa la gráfica mientras llegan los datos del nuevo periodo. */
  isUpdating?: boolean;
}

/**
 * Serie diaria en SVG, sin librerías. Para gráficas más complejas conviene una librería;
 * este componente puede sustituirse conservando sus props.
 */
export function ActivityChart({ points, label, isUpdating = false }: ActivityChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const axisMax = getAxisMax(points.map(({ value }) => value));
  const lastIndex = points.length - 1;
  const toX = (index: number) => (lastIndex === 0 ? 50 : (index / lastIndex) * 100);
  const toY = (value: number) => 100 - (value / axisMax) * 100;

  const line = points.map(({ value }, i) => `${i === 0 ? 'M' : 'L'}${toX(i)} ${toY(value)}`).join(' ');
  const ticks = Array.from({ length: GRID_STEPS + 1 }, (_, i) => (axisMax / GRID_STEPS) * i);
  const labelCount = Math.min(MAX_X_LABELS, points.length);
  const labelIndexes = Array.from({ length: labelCount }, (_, i) =>
    Math.round((i / Math.max(1, labelCount - 1)) * lastIndex),
  );

  const index = activeIndex === null ? null : Math.min(activeIndex, lastIndex);
  const active = index === null ? undefined : points[index];

  const handlePointer = (event: PointerEvent<HTMLElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - left) / width));
    setActiveIndex(Math.round(ratio * lastIndex));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const current = index ?? lastIndex;
    const targets: Record<string, number> = {
      ArrowLeft: Math.max(0, current - 1),
      ArrowRight: Math.min(lastIndex, current + 1),
      Home: 0,
      End: lastIndex,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActiveIndex(target);
  };

  return (
    <Box component="figure" sx={{
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        m: 0,
        opacity: isUpdating ? 0.5 : 1,
        transition: 'opacity 150ms',
      }}>
      <Typography component="figcaption" variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
        {label}
      </Typography>

      <Box sx={{ position: 'relative', flexGrow: 1, minHeight: PLOT_MIN_HEIGHT, ml: `${AXIS_WIDTH}px` }}>
        {ticks.map((tick) => (
          <Box
            key={tick}
            aria-hidden
            sx={{ position: 'absolute', insetInline: 0, top: `${toY(tick)}%`, borderTop: 1, borderColor: 'divider' }}
          >
            <Typography
              variant="caption"
              sx={{
                position: 'absolute',
                right: '100%',
                mr: 1,
                transform: 'translateY(-50%)',
                color: 'text.secondary',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatNumber(tick)}
            </Typography>
          </Box>
        ))}

        <Box
          component="svg"
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', color: 'primary.main' }}
        >
          <path d={`${line} L${toX(lastIndex)} 100 L${toX(0)} 100 Z`} fill="currentColor" fillOpacity={0.1} />
          <path
            d={line}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </Box>

        {active && index !== null && (
          <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <Box
              sx={{ position: 'absolute', insetBlock: 0, left: `${toX(index)}%`, borderLeft: 1, borderColor: 'text.secondary' }}
            />
            <Box
              sx={{
                position: 'absolute',
                left: `${toX(index)}%`,
                top: `${toY(active.value)}%`,
                width: 12,
                height: 12,
                borderRadius: '50%',
                border: 2,
                borderColor: 'background.paper',
                bgcolor: 'primary.main',
                transform: 'translate(-50%, -50%)',
              }}
            />
            <Box
              sx={(theme) => ({
                position: 'absolute',
                top: 0,
                // Cambia de lado a la mitad para no salirse de la tarjeta.
                ...(toX(index) > 50 ? { right: `${100 - toX(index)}%`, mr: 1.5 } : { left: `${toX(index)}%`, ml: 1.5 }),
                px: 1.5,
                py: 1,
                whiteSpace: 'nowrap',
                border: 1,
                borderColor: 'divider',
                borderRadius: `${theme.alexia.radius.sm}px`,
                bgcolor: 'background.paper',
                boxShadow: theme.alexia.elevation.md,
              })}
            >
              <Typography variant="subtitle2">{formatNumber(active.value)} eventos</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {formatDay(active.date)}
              </Typography>
            </Box>
          </Box>
        )}

        <Box
          role="group"
          tabIndex={0}
          aria-label={`${label}. Usa las flechas para recorrer los días.`}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setActiveIndex(null)}
          onFocus={() => setActiveIndex((current) => current ?? lastIndex)}
          onBlur={() => setActiveIndex(null)}
          onKeyDown={handleKeyDown}
          sx={{
            position: 'absolute',
            inset: 0,
            touchAction: 'pan-y',
            '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 4 },
          }}
        />
      </Box>

      <Box aria-hidden sx={{ position: 'relative', height: 20, mt: 1, ml: `${AXIS_WIDTH}px` }}>
        {labelIndexes.map((labelIndex, i) => (
          <Typography
            key={labelIndex}
            variant="caption"
            sx={{
              position: 'absolute',
              left: `${toX(labelIndex)}%`,
              whiteSpace: 'nowrap',
              color: 'text.secondary',
              // Las etiquetas extremas se alinean al borde para no cortarse.
              transform: `translateX(${i === 0 ? '0' : i === labelCount - 1 ? '-100%' : '-50%'})`,
              // En móvil solo caben la primera, la central y la última.
              display: { xs: i % 2 === 0 ? 'block' : 'none', sm: 'block' },
            }}
          >
            {formatDay(points[labelIndex].date)}
          </Typography>
        ))}
      </Box>

      <Box role="status" sx={visuallyHidden}>
        {active && `${formatDay(active.date)}: ${formatNumber(active.value)} eventos`}
      </Box>
      {/* Alternativa en tabla: todos los valores sin depender del puntero. */}
      <Box sx={visuallyHidden}>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">Día</th>
              <th scope="col">Eventos</th>
            </tr>
          </thead>
          <tbody>
            {points.map(({ date, value }) => (
              <tr key={date}>
                <th scope="row">{formatDay(date)}</th>
                <td>{formatNumber(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    </Box>
  );
}
