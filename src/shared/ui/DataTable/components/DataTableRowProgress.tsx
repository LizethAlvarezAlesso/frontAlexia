import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import type { DataTableRowState } from '../types/dataTable.types';

interface DataTableRowProgressProps {
  state: DataTableRowState;
  /** Nombre de la fila, para el nombre accesible de la barra. */
  rowLabel: string;
}

const clamp = (value: number) => Math.min(100, Math.max(0, value));

/**
 * Barra fina en el borde inferior de una fila. Se posiciona respecto a la fila (`position:
 * relative` en el `tr`), así que no cambia su alto ni empuja las demás.
 */
export function DataTableRowProgress({ state, rowLabel }: DataTableRowProgressProps) {
  const determinate = typeof state.progress === 'number' && Number.isFinite(state.progress);
  const label = `${state.label ?? 'Procesando'}: ${rowLabel}`;

  return (
    <Box
      component="span"
      sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 2, pointerEvents: 'none' }}
    >
      <LinearProgress
        variant={determinate ? 'determinate' : 'indeterminate'}
        value={determinate ? clamp(state.progress ?? 0) : undefined}
        color={state.tone ?? 'primary'}
        aria-label={label}
        aria-valuetext={determinate ? `${Math.round(clamp(state.progress ?? 0))} %` : undefined}
        sx={{
          height: 3,
          bgcolor: 'transparent',
          // Sin animación: la barra indeterminada queda fija y parcial, sin movimiento.
          '@media (prefers-reduced-motion: reduce)': {
            '& .MuiLinearProgress-bar': { animation: 'none', transition: 'none' },
            '& .MuiLinearProgress-bar1Indeterminate': { left: 0, right: '50%' },
            '& .MuiLinearProgress-bar2Indeterminate': { display: 'none' },
          },
        }}
      />
    </Box>
  );
}
