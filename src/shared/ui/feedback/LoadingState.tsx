import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

/** Carga de una sección cuya forma final no se conoce. Si se conoce, usa un Skeleton. */
export function LoadingState({ label = 'Cargando…' }: { label?: string }) {
  return (
    <Stack role="status" sx={{ alignItems: 'center', gap: 2, py: 8, color: 'text.secondary' }}>
      <CircularProgress size={28} aria-hidden />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  );
}
