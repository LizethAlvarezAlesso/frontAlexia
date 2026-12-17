import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface PermissionSummaryProps {
  total: number;
  assigned: number;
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

/** Totales del rol según el borrador actual (cambian al marcar, sin pedir nada al servidor). */
export function PermissionSummary({ total, assigned }: PermissionSummaryProps) {
  return (
    <Box sx={{ minWidth: { sm: 260 } }} role="group" aria-label="Resumen de permisos del rol">
      <Stack direction="row" sx={{ gap: 3 }}>
        <Figure label="Total" value={total} />
        <Figure label="Asignados" value={assigned} />
        <Figure label="Sin asignar" value={total - assigned} />
      </Stack>
      <LinearProgress
        variant="determinate"
        value={total === 0 ? 0 : (assigned / total) * 100}
        aria-label={`${assigned} de ${total} permisos asignados`}
        sx={{ mt: 1, height: 4, borderRadius: 2 }}
      />
    </Box>
  );
}
