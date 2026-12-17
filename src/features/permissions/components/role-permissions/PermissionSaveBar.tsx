import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface PermissionSaveBarProps {
  changes: number;
  saving: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

/** Barra de acciones del borrador. Es sticky dentro del área de trabajo: no tapa el layout. */
export function PermissionSaveBar({ changes, saving, onDiscard, onSave }: PermissionSaveBarProps) {
  const idle = changes === 0;
  return (
    <Paper
      variant="outlined"
      sx={{
        position: 'sticky',
        bottom: 0,
        zIndex: 1,
        mt: 2,
        px: 2,
        py: 1.5,
        bgcolor: 'background.paper',
      }}
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, alignItems: { sm: 'center' } }}>
        <Typography variant="body2" sx={{ flex: 1, color: idle ? 'text.secondary' : 'text.primary' }} aria-live="polite">
          {idle ? 'Sin cambios' : `${changes} ${changes === 1 ? 'cambio sin guardar' : 'cambios sin guardar'}`}
        </Typography>
        <Stack direction="row" sx={{ gap: 1, justifyContent: 'flex-end' }}>
          <Button variant="text" onClick={onDiscard} disabled={idle || saving}>
            Descartar
          </Button>
          <Button onClick={onSave} disabled={idle} loading={saving}>
            Guardar cambios
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
