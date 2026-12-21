import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { SelectionTerminology } from './types';

export interface SelectionSummaryProps {
  total: number;
  selected: number;
  terminology: SelectionTerminology;
  /** Cifras adicionales que no forman parte del total (p. ej. excepciones). */
  extra?: readonly { label: string; value: number }[];
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="h6" component="p" sx={{ lineHeight: 1.2 }}>
        {value}
      </Typography>
    </Box>
  );
}

/** Total, seleccionados y sin seleccionar del borrador actual, con barra de avance. */
export function SelectionSummary({ total, selected, terminology, extra = [] }: SelectionSummaryProps) {
  return (
    <Box sx={{ minWidth: { sm: 260 } }} role="group" aria-label={`Resumen de ${terminology.itemPlural}`}>
      <Stack direction="row" sx={{ gap: 3 }}>
        <Figure label="Total" value={total} />
        <Figure label={terminology.selected} value={selected} />
        <Figure label={terminology.unselected} value={total - selected} />
        {extra.map((figure) => (
          <Figure key={figure.label} label={figure.label} value={figure.value} />
        ))}
      </Stack>
      <LinearProgress
        variant="determinate"
        value={total === 0 ? 0 : (selected / total) * 100}
        aria-label={`${selected} de ${total} ${terminology.itemPlural} ${terminology.selectedAdjective}`}
        sx={{ mt: 1, height: 4, borderRadius: 2 }}
      />
    </Box>
  );
}
