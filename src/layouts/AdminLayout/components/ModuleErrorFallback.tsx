import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import { ErrorState } from '@shared/ui';

/**
 * `errorElement` de los módulos: si una página falla, el menú y el encabezado siguen disponibles.
 * Recargar también resuelve los archivos que cambiaron de nombre tras un despliegue.
 */
export function ModuleErrorFallback() {
  return (
    <Paper>
      <ErrorState
        kind="unexpected"
        action={
          <Button variant="outlined" color="inherit" onClick={() => window.location.reload()} sx={{ mt: 1 }}>
            Recargar página
          </Button>
        }
      />
    </Paper>
  );
}
